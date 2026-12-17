import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { AppNav } from '../app-shell/app-nav.tsx';
import { AppShell } from '../app-shell/app-shell.tsx';
import { Button } from '../button/button.tsx';
import type { Place } from '../places/places.ts';
import { type ToastOptions, ToastProvider, useToast } from './toast.tsx';

const undo = fn();
const retry = fn();

const saved: ToastOptions = { message: 'Note saved' };

const done: ToastOptions = {
  message: '+28 points: Clean the bathroom',
  tone: 'success',
  action: { label: 'Undo', icon: 'rotate-ccw', onClick: undo },
};

const places: Place[] = [
  { href: '/', label: 'Home', icon: 'house' },
  { href: '/notes', label: 'Notes', icon: 'notebook-pen' },
  { href: '/account', label: 'Account', icon: 'circle-user' },
];

interface ShowButtonProps {
  readonly options: ToastOptions;
  readonly children?: ReactNode;
}

function ShowButton({ options, children = 'Save' }: ShowButtonProps) {
  const toast = useToast();
  return <Button onClick={() => toast.show(options)}>{children}</Button>;
}

function GoalButton() {
  const toast = useToast();
  const [goals, setGoals] = useState(0);
  return (
    <Button
      onClick={() => {
        const next = goals + 1;
        setGoals(next);
        toast.show({ message: `Goal ${next} saved` });
      }}
    >
      Save a goal
    </Button>
  );
}

function NoTimeButton() {
  const toast = useToast();
  const [problem, setProblem] = useState('');
  return (
    <>
      <Button
        onClick={() => {
          try {
            toast.show({ message: 'Never shown', timeout: 0 });
          } catch (error) {
            setProblem(error instanceof RangeError ? error.message : 'Another error');
          }
        }}
      >
        Show
      </Button>
      <p>{problem}</p>
    </>
  );
}

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function tokenLength(token: string): number {
  const probe = document.createElement('div');
  probe.style.setProperty('inline-size', `var(${token})`);
  document.body.append(probe);
  const length = probe.getBoundingClientRect().width;
  probe.remove();
  return length;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function all(root: ParentNode, selector: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(selector));
}

function onATouchScreen(): boolean {
  return matchMedia('(pointer: coarse)').matches;
}

async function settled(): Promise<void> {
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function shown(message: string): Promise<HTMLElement> {
  const toast = await screen.findByRole('dialog', { name: message });
  await waitFor(() => expect(toast).not.toHaveAttribute('data-starting-style'));
  await settled();
  return toast;
}

async function gone(): Promise<void> {
  await waitFor(() => expect(document.querySelector('.ds-toast')).toBeNull(), { timeout: 4000 });
}

function pause(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

const meta = {
  title: 'Components/Toast',
  component: ToastProvider,
  args: { label: 'Notifications' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: { layout: 'padded' },
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton options={saved} />
    </ToastProvider>
  ),
  beforeEach: () => {
    undo.mockClear();
    retry.mockClear();
  },
} satisfies Meta<typeof ToastProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AMessage: Story = {
  play: async ({ canvas, userEvent }) => {
    const region = await screen.findByRole('region', { name: 'Notifications' });
    await expect(region).toHaveAttribute('aria-live', 'polite');
    await expect(region.querySelector('.ds-toast')).toBeNull();
    await expect(getComputedStyle(region).pointerEvents).toBe('none');

    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const toast = await shown('Note saved');
    await expect(region).toContainElement(toast);
    await expect(one(toast, '.ds-toast__message').tagName).toBe('P');
    await expect(toast.querySelector('.ds-toast__icon')).toBeNull();
    await expect(toast.querySelector('button')).toBeNull();

    const look = getComputedStyle(toast);
    await expect(look.backgroundColor).toBe(tokenValue('color', '--ds-color-bg-inverse'));
    await expect(look.color).toBe(tokenValue('color', '--ds-color-fg-inverse'));
    await expect(look.borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-lg')
    );
    await expect(look.pointerEvents).toBe('auto');
    await expect(getComputedStyle(one(toast, '.ds-toast__message')).fontWeight).toBe(
      tokenValue('font-weight', '--ds-font-weight-semibold')
    );

    const space = tokenLength('--ds-space-4');
    await expect(box(toast).left).toBeCloseTo(space, 0);
    await expect(box(toast).right).toBeCloseTo(window.innerWidth - space, 0);
    await expect(box(toast).bottom).toBeCloseTo(window.innerHeight - space, 0);
    await expect(box(toast).height).toBeGreaterThanOrEqual(tokenLength('--ds-size-control-lg'));
  },
};

export const WithUndo: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton options={done}>Done</ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
    const toast = await shown('+28 points: Clean the bathroom');
    await expect(toast).toHaveAttribute('data-type', 'success');
    const icon = one(toast, '.ds-toast__icon');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    const message = one(toast, '.ds-toast__message');
    await expect(box(icon).right).toBeLessThan(box(message).left);

    const action = within(toast).getByRole('button', { name: 'Undo' });
    await expect(action.querySelector('.ds-toast__action-icon')).not.toBeNull();
    await expect(box(message).right).toBeLessThan(box(action).left);
    await expect(box(action).height).toBeCloseTo(
      tokenLength(onATouchScreen() ? '--ds-size-control-md' : '--ds-size-control-sm'),
      0
    );
    await expect(getComputedStyle(action).color).toBe(tokenValue('color', '--ds-color-fg-inverse'));
    await expect(getComputedStyle(action).backgroundColor).toBe('rgba(0, 0, 0, 0)');

    await userEvent.click(action);
    await expect(undo).toHaveBeenCalledTimes(1);
    await gone();
  },
};

export const ClosesByItself: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton options={{ message: 'Link copied', timeout: 500 }}>Copy the link</ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Copy the link' }));
    await shown('Link copied');
    await gone();
  },
};

export const WaitsUnderThePointer: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton options={{ message: 'Picks saved', timeout: 600 }}>Save the picks</ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save the picks' }));
    const toast = await shown('Picks saved');
    await userEvent.hover(toast);
    await pause(1500);
    await expect(toast).toBeInTheDocument();
    await userEvent.unhover(toast);
    await gone();
  },
};

export const WithTheKeyboard: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton options={done}>Done</ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Done' });
    button.focus();
    await userEvent.keyboard('{Enter}');
    const toast = await shown('+28 points: Clean the bathroom');
    await expect(button).toHaveFocus();

    await userEvent.keyboard('{F6}');
    await waitFor(() => expect(one(document.body, '.ds-toast-viewport')).toHaveFocus());
    await userEvent.tab();
    await expect(toast).toHaveFocus();
    await userEvent.tab();
    const action = within(toast).getByRole('button', { name: 'Undo' });
    await expect(action).toHaveFocus();
    await expect(getComputedStyle(action).outlineColor).toBe(
      tokenValue('color', '--ds-color-fg-inverse')
    );

    await userEvent.keyboard('{Escape}');
    await gone();
    await expect(undo).not.toHaveBeenCalled();
  },
};

export const AFailure: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton
        options={{
          message: 'The picks were not saved',
          description: 'Check your connection and try again.',
          tone: 'danger',
          action: { label: 'Try again', onClick: retry },
        }}
      >
        Save the picks
      </ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save the picks' }));
    const toast = await shown('The picks were not saved');
    await expect(toast).toHaveAccessibleDescription('Check your connection and try again.');
    await expect(toast).not.toHaveAttribute('aria-hidden');
    await expect(screen.queryByRole('alert')).toBeNull();
    await expect(toast).toHaveAttribute('data-type', 'danger');
    await expect(toast.querySelector('.ds-toast__icon')).not.toBeNull();
    const description = one(toast, '.ds-toast__description');
    await expect(description).toHaveTextContent('Check your connection and try again.');
    await expect(getComputedStyle(description).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-sm')
    );
    await expect(box(one(toast, '.ds-toast__message')).bottom).toBeLessThanOrEqual(
      box(description).top
    );

    const action = within(toast).getByRole('button', { name: 'Try again' });
    await expect(action.querySelector('svg')).toBeNull();
    await expect(retry).not.toHaveBeenCalled();
  },
};

export const AtMostThree: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <GoalButton />
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save a goal' });
    for (let goal = 1; goal <= 4; goal += 1) {
      await userEvent.click(button);
    }
    await shown('Goal 4 saved');
    const toasts = all(document.body, '.ds-toast');
    await expect(toasts).toHaveLength(4);
    const limited = toasts.filter((toast) => toast.hasAttribute('data-limited'));
    await expect(limited).toHaveLength(1);
    const [oldest] = limited;
    if (!oldest) throw new Error('No toast was limited');
    await expect(oldest).toHaveTextContent('Goal 1 saved');
    await expect(getComputedStyle(oldest).display).toBe('none');

    const third = await screen.findByRole('dialog', { name: 'Goal 3 saved' });
    const fourth = await screen.findByRole('dialog', { name: 'Goal 4 saved' });
    await expect(box(fourth).top - box(third).bottom).toBeCloseTo(tokenLength('--ds-space-2'), 0);
    await expect(box(fourth).bottom).toBeCloseTo(
      window.innerHeight - tokenLength('--ds-space-4'),
      0
    );
  },
};

export const AboveTheBottomBar: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <ToastProvider {...args}>
      <AppShell
        skipLinkLabel="Skip to content"
        nav={<AppNav label="Sections" places={places} pathname="/notes" />}
      >
        <ShowButton options={saved} />
      </AppShell>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const toast = await shown('Note saved');
    const bar = canvas.getByRole('navigation', { name: 'Sections' });
    await expect(box(bar).bottom).toBeCloseTo(window.innerHeight, 0);
    const gap = box(bar).top - box(toast).bottom;
    await expect(gap).toBeGreaterThanOrEqual(tokenLength('--ds-space-3'));
    await expect(gap).toBeLessThanOrEqual(tokenLength('--ds-space-4'));
  },
};

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton options={done}>Done</ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }));
    const toast = await shown('+28 points: Clean the bathroom');
    const space = tokenLength('--ds-space-6');
    await expect(box(toast).right).toBeCloseTo(window.innerWidth - space, 0);
    await expect(box(toast).bottom).toBeCloseTo(window.innerHeight - space, 0);
    await expect(box(toast).width).toBeCloseTo(tokenLength('--ds-size-overlay-dialog-sm'), 0);
  },
};

export const InSpanish: Story = {
  args: { label: 'Notificaciones' },
  render: (args) => (
    <ToastProvider {...args}>
      <ShowButton
        options={{
          message: '+28 puntos: Limpiar el baño',
          tone: 'success',
          action: { label: 'Deshacer', icon: 'rotate-ccw', onClick: undo },
        }}
      >
        Hecho
      </ShowButton>
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(await screen.findByRole('region', { name: 'Notificaciones' })).toBeVisible();
    await expect(screen.queryByRole('region', { name: 'Notifications' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Hecho' }));
    const toast = await shown('+28 puntos: Limpiar el baño');
    await userEvent.click(within(toast).getByRole('button', { name: 'Deshacer' }));
    await expect(undo).toHaveBeenCalledTimes(1);
    await gone();
  },
};

export const ATimeoutAboveZero: Story = {
  render: (args) => (
    <ToastProvider {...args}>
      <NoTimeButton />
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show' }));
    await expect(
      canvas.getByText(
        'A toast closes by itself, so its timeout is a number of milliseconds above 0, not 0'
      )
    ).toBeVisible();
    await expect(document.querySelector('.ds-toast')).toBeNull();
    await expect(() =>
      renderToString(<ToastProvider label="Notifications" timeout={-1} />)
    ).toThrow(RangeError);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The page the server sends</p>,
  play: async ({ canvasElement, userEvent }) => {
    const element = (
      <ToastProvider label="Notifications">
        <ShowButton options={saved} />
      </ToastProvider>
    );
    const html = renderToString(element);
    await expect(html).not.toContain('style=');
    await expect(html).not.toContain('Notifications');
    await expect(html).toContain('Save');

    const host = document.createElement('div');
    host.innerHTML = html;
    canvasElement.append(host);
    const errors: unknown[] = [];
    const root = hydrateRoot(host, element, {
      onRecoverableError: (error) => errors.push(error),
    });
    const region = await screen.findByRole('region', { name: 'Notifications' });
    await expect(host).not.toContainElement(region);
    await expect(errors).toEqual([]);

    await userEvent.click(within(host).getByRole('button', { name: 'Save' }));
    const toast = await shown('Note saved');
    await expect(region).toContainElement(toast);
    root.unmount();
    host.remove();
    await expect(document.querySelector('.ds-toast-viewport')).toBeNull();
  },
};
