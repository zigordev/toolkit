import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { Sheet } from './sheet.tsx';

const change = fn();
const join = fn();

const lines = Array.from({ length: 40 }, (_, index) => `Line ${index + 1} of a long list.`);

function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Join a team</Button>
      <Sheet
        title="Join a team"
        closeLabel="Close"
        description="Type the code that the team's admin sent you."
        open={open}
        onOpenChange={(next) => {
          change(next);
          setOpen(next);
        }}
        footer={
          <>
            <Button variant="ghost" tone="neutral" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                join();
                setOpen(false);
              }}
            >
              Join
            </Button>
          </>
        }
      >
        <TextField label="Invite code" name="code" autoComplete="off" />
      </Sheet>
    </>
  );
}

const meta = {
  title: 'Components/Sheet',
  component: Sheet,
  args: {
    title: 'Choose a team',
    closeLabel: 'Close',
    trigger: <Button>Open the sheet</Button>,
    children: <p style={{ margin: 0 }}>Three teams play on Mondays.</p>,
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
  beforeEach: () => {
    change.mockClear();
    join.mockClear();
  },
} satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

async function opened(name: string) {
  const sheet = await screen.findByRole('dialog', { name });
  await waitFor(() => expect(sheet).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  await waitFor(() => expect(sheet).toBeVisible());
  return sheet;
}

async function closed() {
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
}

export const OpenAndClose: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Open the sheet' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    const sheet = await opened('Choose a team');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(within(sheet).getByText('Three teams play on Mondays.')).toBeVisible();
    await expect(sheet.querySelector('.ds-sheet__handle')).toHaveAttribute('aria-hidden', 'true');
    await expect(sheet.querySelector('.ds-sheet__body')).not.toHaveAttribute('tabindex');
    const box = sheet.getBoundingClientRect();
    await expect(box.bottom).toBeCloseTo(window.innerHeight, 0);
    await expect(box.width).toBeCloseTo(window.innerWidth, 0);
    await expect(box.top).toBeGreaterThan(window.innerHeight / 2);
    const close = within(sheet).getByRole('button', { name: 'Close' });
    await expect(close.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true));

    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const CloseWithTheButtonOrOutside: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Open the sheet' });
    await userEvent.click(trigger);
    const sheet = await opened('Choose a team');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await closed();
    await expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    await opened('Choose a team');
    const viewport = document.querySelector<HTMLElement>('.ds-sheet__viewport');
    if (!viewport) throw new Error('The sheet has no viewport');
    await userEvent.click(viewport);
    await closed();
  },
};

export const LongContentScrollsInside: Story = {
  args: {
    title: 'Every line',
    children: (
      <ul style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    ),
    footer: <Button>Done</Button>,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open the sheet' }));
    const sheet = await opened('Every line');
    const box = sheet.getBoundingClientRect();
    await expect(box.top).toBeGreaterThanOrEqual(48);
    await expect(box.bottom).toBeCloseTo(window.innerHeight, 0);
    const body = sheet.querySelector<HTMLElement>('.ds-sheet__body');
    if (!body) throw new Error('The sheet has no body');
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    await waitFor(() => expect(body).toHaveAttribute('tabindex', '0'));
    const done = within(sheet).getByRole('button', { name: 'Done' });
    await expect(done.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(within(sheet).getByRole('heading', { name: 'Every line' })).toBeVisible();
  },
};

export const ControlledWithAField: Story = {
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Join a team' }));
    const sheet = await opened('Join a team');
    await expect(sheet).toHaveAccessibleDescription(
      "Type the code that the team's admin sent you."
    );
    const code = within(sheet).getByRole('textbox', { name: 'Invite code' });
    await userEvent.click(code);
    await userEvent.type(code, 'K7Q2');
    await expect(code).toHaveValue('K7Q2');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Join' }));
    await closed();
    await expect(join).toHaveBeenCalledOnce();

    await userEvent.click(canvas.getByRole('button', { name: 'Join a team' }));
    await opened('Join a team');
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(change).toHaveBeenLastCalledWith(false);
  },
};

export const WithALabel: Story = {
  args: { title: 'Clean the bathroom', label: 'Bathroom · every week' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open the sheet' }));
    const sheet = await opened('Clean the bathroom');
    const label = within(sheet).getByText('Bathroom · every week');
    const title = within(sheet).getByRole('heading', { name: 'Clean the bathroom' });
    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      title.getBoundingClientRect().top
    );
  },
};

export const WithoutAHandlerOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: { defaultOpen: true, trigger: undefined, className: 'story-sheet' },
  play: async ({ userEvent }) => {
    const sheet = await opened('Choose a team');
    await expect(sheet).toHaveClass('ds-sheet', 'story-sheet');
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await closed();
  },
};

export const ADialogOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: {
    title: 'Every line',
    description: 'All of them, in order.',
    children: (
      <ul style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    ),
    footer: <Button>Done</Button>,
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Open the sheet' });
    await userEvent.click(trigger);
    const sheet = await opened('Every line');
    await expect(sheet).toHaveAccessibleDescription('All of them, in order.');
    await expect(sheet.querySelector('.ds-sheet__handle')).toBeNull();
    const box = sheet.getBoundingClientRect();
    await expect(box.width).toBeCloseTo(512, 0);
    await expect(box.left).toBeCloseTo((window.innerWidth - box.width) / 2, 0);
    await expect(box.top).toBeCloseTo(48, 0);
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight - 48);
    const body = sheet.querySelector<HTMLElement>('.ds-sheet__body');
    if (!body) throw new Error('The sheet has no body');
    await waitFor(() => expect(body).toHaveAttribute('tabindex', '0'));
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(trigger).toHaveFocus();
  },
};

export const SmallOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: { size: 'sm' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open the sheet' }));
    const sheet = await opened('Choose a team');
    await expect(sheet.getBoundingClientRect().width).toBeCloseTo(384, 0);
    await expect(sheet.querySelector('.ds-sheet__body')).not.toHaveAttribute('tabindex');
  },
};

export const SmallFillsAPhone: Story = {
  args: { size: 'sm' },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open the sheet' }));
    const sheet = await opened('Choose a team');
    await expect(sheet.getBoundingClientRect().width).toBeCloseTo(window.innerWidth, 0);
  },
};
