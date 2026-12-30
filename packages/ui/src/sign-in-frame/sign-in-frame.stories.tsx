import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { Button } from '../button/button.tsx';
import { CodeInput } from '../code-input/code-input.tsx';
import { Divider } from '../divider/divider.tsx';
import { GoogleButton } from '../google-button/google-button.tsx';
import { Icon } from '../icon/icon.tsx';
import { LanguageSelector } from '../language-selector/language-selector.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { SignInFrame } from './sign-in-frame.tsx';

function group(gap: string): CSSProperties {
  return { display: 'flex', flexDirection: 'column', gap: `var(${gap})` };
}

const ways = group('--ds-space-3');
const form = group('--ds-space-4');

const logo = (
  <a href="#home" aria-label="Gpool, the start page">
    <span
      style={{
        display: 'block',
        inlineSize: '56px',
        blockSize: '56px',
        borderRadius: 'var(--ds-radius-xl)',
        backgroundColor: 'var(--ds-color-accent-solid)',
      }}
    />
  </a>
);

const signIn = (
  <>
    <div style={ways}>
      <GoogleButton>Continue with Google</GoogleButton>
      <Button variant="outline" tone="neutral" startIcon={<Icon name="key-round" />}>
        Sign in with a passkey
      </Button>
    </div>
    <Divider>or</Divider>
    <form style={form}>
      <TextField label="Email" name="email" type="email" autoComplete="off" />
      <TextField
        label="Password"
        labelEnd={<a href="#forgot">Forgot your password?</a>}
        name="password"
        type="password"
        autoComplete="off"
      />
      <Button type="submit">Sign in</Button>
    </form>
  </>
);

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function length(token: string): number {
  return Number.parseFloat(tokenValue('margin-left', token));
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): Element {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function centre(element: Element): number {
  return (box(element).left + box(element).right) / 2;
}

const meta = {
  title: 'Components/SignInFrame',
  component: SignInFrame,
  args: {
    logo,
    title: 'Sign in to Gpool',
    children: signIn,
    foot: (
      <>
        No account yet? <a href="#sign-up">Create one</a>
      </>
    ),
  },
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 800 } },
  },
  render: (args) => (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          line={false}
          end={
            <LanguageSelector
              label="Language"
              value="en"
              languages={[
                { value: 'en', label: 'English', href: '#en' },
                { value: 'es', label: 'Español', href: '#es' },
              ]}
            />
          }
        />
      }
    >
      <SignInFrame {...args} />
    </AppShell>
  ),
} satisfies Meta<typeof SignInFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const main = canvas.getByRole('main');
    const frame = one(canvasElement, '.ds-sign-in-frame');
    const card = one(frame, '.ds-sign-in-frame__card');
    const foot = one(frame, '.ds-sign-in-frame__foot');
    const title = canvas.getByRole('heading', { level: 1, name: 'Sign in to Gpool' });
    const home = canvas.getByRole('link', { name: 'Gpool, the start page' });
    const google = canvas.getByRole('button', { name: 'Continue with Google' });
    const passkey = canvas.getByRole('button', { name: 'Sign in with a passkey' });

    await expect(box(frame).height).toBeCloseTo(box(main).height, 0);
    await expect(box(card).width).toBe(length('--ds-size-container-xs'));
    for (const part of [home, title, card, foot]) {
      await expect(centre(part)).toBeCloseTo(window.innerWidth / 2, 0);
    }
    await expect(box(title).top - box(home).bottom).toBeCloseTo(length('--ds-space-4'), 0);
    await expect(box(card).top - box(title).bottom).toBeCloseTo(length('--ds-space-6'), 0);
    await expect(box(foot).top - box(card).bottom).toBeCloseTo(length('--ds-space-6'), 0);
    await expect(getComputedStyle(title).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-2xl')
    );
    await expect(box(google).width).toBeCloseTo(
      box(card).width - 2 * length('--ds-space-6') - 2,
      0
    );
    await expect(box(one(passkey, 'svg')).width).toBe(box(one(google, 'svg')).width);

    const order = [
      home,
      google,
      passkey,
      canvas.getByRole('textbox', { name: 'Email' }),
      canvas.getByLabelText('Password'),
      canvas.getByRole('link', { name: 'Forgot your password?' }),
      canvas.getByRole('button', { name: 'Sign in' }),
      canvas.getByRole('link', { name: 'Create one' }),
    ];
    canvas.getByRole('button', { name: /^Language/ }).focus();
    for (const stop of order) {
      await userEvent.tab();
      await expect(stop).toHaveFocus();
    }
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    const card = one(canvasElement, '.ds-sign-in-frame__card');
    const link = canvas.getByRole('link', { name: 'Create one' });
    await expect(box(card).left).toBe(length('--ds-space-4'));
    await expect(window.innerWidth - box(card).right).toBe(length('--ds-space-4'));
    await expect(box(link).bottom).toBeLessThan(window.innerHeight);
    await expect(getComputedStyle(link).color).toBe(tokenValue('color', '--ds-color-accent-text'));
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const TheCodeStep: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    title: 'Two-factor sign-in',
    description: 'Type the six digits that your authenticator app shows.',
    children: (
      <form style={form}>
        <CodeInput label="Code" name="code" required />
        <Button type="submit">Sign in</Button>
      </form>
    ),
    foot: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole('heading', { level: 1, name: 'Two-factor sign-in' });
    const description = one(canvasElement, '.ds-sign-in-frame__description');
    await expect(box(description).top - box(title).bottom).toBeCloseTo(length('--ds-space-2'), 0);
    await expect(getComputedStyle(description).color).toBe(
      tokenValue('color', '--ds-color-fg-muted')
    );
    await expect(canvasElement.querySelector('.ds-sign-in-frame__foot')).toBeNull();
  },
};

export const OnTheNarrowestPhone: Story = {
  args: {
    title: 'Entra en Gpool',
    children: (
      <>
        <p>Elige cómo quieres entrar.</p>
        <Button variant="outline" tone="neutral" startIcon={<Icon name="key-round" />}>
          Entrar con una llave de acceso guardada
        </Button>
        <Button type="submit">Entrar</Button>
      </>
    ),
  },
  render: (args) => (
    <div style={{ inlineSize: '320px' }}>
      <SignInFrame {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const long = canvas.getByRole('button', { name: 'Entrar con una llave de acceso guardada' });
    const short = canvas.getByRole('button', { name: 'Entrar' });
    const paragraph = one(canvasElement, '.ds-sign-in-frame__card > p');
    await expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth);
    await expect(box(long).height).toBeGreaterThan(box(short).height);
    await expect(box(short).height).toBe(length('--ds-size-control-md'));
    await expect(box(long).top - box(paragraph).bottom).toBeCloseTo(length('--ds-space-5'), 0);
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <SignInFrame title="Sign in to Gpool" className="access">
          Fields
        </SignInFrame>
      )
    ).toBe(
      '<div class="ds-sign-in-frame access"><div class="ds-sign-in-frame__head"><h1 class="ds-sign-in-frame__title">Sign in to Gpool</h1></div><div class="ds-sign-in-frame__card">Fields</div></div>'
    );
    await expect(
      renderToString(
        <SignInFrame
          logo={<i>G</i>}
          title="Sign in"
          description="With your account."
          foot={<a href="/sign-up">Create one</a>}
        >
          Fields
        </SignInFrame>
      )
    ).toBe(
      '<div class="ds-sign-in-frame"><div class="ds-sign-in-frame__head"><div class="ds-sign-in-frame__logo"><i>G</i></div><h1 class="ds-sign-in-frame__title">Sign in</h1><p class="ds-sign-in-frame__description">With your account.</p></div><div class="ds-sign-in-frame__card">Fields</div><p class="ds-sign-in-frame__foot"><a href="/sign-up">Create one</a></p></div>'
    );
  },
};
