import { Activity, useState } from 'react';
import { useForm } from 'react-hook-form';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { cleanup, render } from '../../test/render.tsx';
import { useEarlyPress } from './early-press.client.ts';

const send = vi.fn();

interface LetterProps {
  readonly text?: string;
  readonly urgent?: boolean;
}

function Letter({ text = '', urgent = false }: LetterProps) {
  const form = useForm({ defaultValues: { to: '', text, urgent, by: 'post', language: 'en' } });
  const early = useEarlyPress(
    form,
    form.handleSubmit(async (values) => send(values))
  );
  return (
    <form action={early}>
      <input aria-label="To" {...form.register('to')} />
      <textarea aria-label="Text" {...form.register('text')} />
      <input type="checkbox" aria-label="Urgent" {...form.register('urgent')} />
      <input type="radio" aria-label="By post" value="post" {...form.register('by')} />
      <input type="radio" aria-label="By bike" value="bike" {...form.register('by')} />
      <button type="submit">Send</button>
    </form>
  );
}

function Place() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setShown(!shown)}>
        Turn the page
      </button>
      <Activity mode={shown ? 'visible' : 'hidden'}>
        <Letter />
      </Activity>
    </>
  );
}

function field(label: string): HTMLInputElement {
  return page.getByLabelText(label).element() as HTMLInputElement;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('a press that React hands over, as it does with an early one', () => {
  it('sends what the fields held at the press, which the form has not seen, and leaves it in them, beside a value that has no field', async () => {
    await render(<Letter />);
    field('To').value = 'Ada';
    field('Text').value = 'Hello';
    field('Urgent').checked = true;
    field('By bike').checked = true;

    await userEvent.click(page.getByRole('button', { name: 'Send' }));

    const letter = { to: 'Ada', text: 'Hello', urgent: true, by: 'bike', language: 'en' };
    await vi.waitFor(() => expect(send).toHaveBeenCalledExactlyOnceWith(letter));
    expect(field('To').value).toBe('Ada');
    expect(field('Text').value).toBe('Hello');
    expect(field('Urgent').checked).toBe(true);
    expect(field('By bike').checked).toBe(true);
  });

  it('keeps a saved text that the person emptied empty, and a saved tick that they took away off', async () => {
    await render(<Letter text="Dear reader" urgent />);
    expect(field('Text').value).toBe('Dear reader');
    field('Text').value = '';
    field('Urgent').checked = false;

    await userEvent.click(page.getByRole('button', { name: 'Send' }));

    const letter = { to: '', text: '', urgent: false, by: 'post', language: 'en' };
    await vi.waitFor(() => expect(send).toHaveBeenCalledExactlyOnceWith(letter));
    expect(field('Text').value).toBe('');
    expect(field('Urgent').checked).toBe(false);
  });

  it('goes once, also when the page is left and shown again', async () => {
    await render(<Place />);
    field('To').value = 'Ada';
    await userEvent.click(page.getByRole('button', { name: 'Send' }));
    await vi.waitFor(() => expect(send).toHaveBeenCalledOnce());

    const turn = page.getByRole('button', { name: 'Turn the page' });
    await userEvent.click(turn);
    await expect.element(page.getByRole('button', { name: 'Send' })).not.toBeInTheDocument();
    await userEvent.click(turn);
    await expect.element(page.getByRole('button', { name: 'Send' })).toBeVisible();

    expect(send).toHaveBeenCalledOnce();
  });
});
