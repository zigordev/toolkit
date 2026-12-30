import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, fn } from 'storybook/test';
import { GoogleButton } from './google-button.tsx';

const googleColours = ['#EA4335', '#4285F4', '#FBBC05', '#34A853'];

function tokenColour(token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty('color', `var(${token})`);
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): Element {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

const meta = {
  title: 'Components/GoogleButton',
  component: GoogleButton,
  args: { children: 'Continue with Google', onClick: fn() },
} satisfies Meta<typeof GoogleButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Continue with Google' });
    const mark = one(button, 'svg');
    const words = document.createRange();
    words.selectNodeContents(button.lastChild as Node);
    const look = getComputedStyle(button);
    await expect(look.backgroundColor).toBe(tokenColour('--ds-color-google-bg'));
    await expect(look.borderTopColor).toBe(tokenColour('--ds-color-google-border'));
    await expect(look.color).toBe(tokenColour('--ds-color-google-fg'));
    await expect(box(button).height).toBe(40);
    await expect(box(mark).width).toBe(20);
    await expect(box(mark).height).toBe(20);
    await expect(words.getBoundingClientRect().left - box(mark).right).toBeCloseTo(10, 0);
    await expect([...mark.children].map((path) => path.getAttribute('fill'))).toEqual(
      googleColours
    );
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Continue with Google' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button.querySelector('svg')).toBeNull();
    await expect(getComputedStyle(one(button, '.ds-button__spinner')).width).toBe('20px');
    await expect(getComputedStyle(button).backgroundColor).toBe(
      tokenColour('--ds-color-bg-disabled')
    );
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    const markup = renderToString(
      <GoogleButton className="way">Continuar con Google</GoogleButton>
    );
    await expect(markup).toContain('class="ds-button ds-google-button way"');
    await expect(markup).toContain('aria-hidden="true"><svg viewBox="0 0 48 48"');
    await expect(markup).toContain('Continuar con Google</button>');
    await expect(markup).not.toContain('style=');
  },
};
