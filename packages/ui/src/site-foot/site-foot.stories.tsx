import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { LinkButton } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { SiteFoot } from './site-foot.tsx';

const brand = (
  <>
    <Icon name="trophy" />
    Gpool
  </>
);

const maker = (
  <span>
    Made by <a href="#zigordev">zigordev</a>
  </span>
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

const meta = {
  title: 'Components/SiteFoot',
  component: SiteFoot,
  args: { start: brand, end: maker },
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 320 } },
  },
  render: (args) => (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          line={false}
          width="page"
          start={
            <LinkButton href="#home" variant="ghost" tone="neutral">
              Gpool
            </LinkButton>
          }
        />
      }
      foot={<SiteFoot {...args} />}
    >
      <h1 style={{ margin: 'var(--ds-space-4)' }}>Your football pool, counted for you.</h1>
    </AppShell>
  ),
} satisfies Meta<typeof SiteFoot>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas }) => {
    const foot = canvas.getByRole('contentinfo');
    const link = canvas.getByRole('link', { name: 'zigordev' });
    await expect(foot).toHaveTextContent('Gpool');
    await expect(foot).toHaveTextContent('Made by zigordev');
    await expect(canvas.getByRole('main')).not.toContainElement(foot);
    await expect(box(foot).width).toBe(length('--ds-size-container-lg'));
    await expect(box(foot).left).toBeCloseTo(window.innerWidth - box(foot).right, 0);
    await expect(box(foot).bottom).toBeCloseTo(window.innerHeight, 0);
    await expect(box(link).right).toBeCloseTo(box(foot).right, 0);
    await expect(getComputedStyle(foot).color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(getComputedStyle(link).color).toBe(tokenValue('color', '--ds-color-fg-default'));
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas }) => {
    const foot = canvas.getByRole('contentinfo');
    await expect(box(foot).left).toBe(length('--ds-space-4'));
    await expect(window.innerWidth - box(foot).right).toBe(length('--ds-space-4'));
    await expect(box(foot).bottom).toBeCloseTo(window.innerHeight, 0);
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(renderToString(<SiteFoot start="Gpool" className="foot" />)).toBe(
      '<footer class="ds-site-foot foot"><div class="ds-site-foot__start">Gpool</div></footer>'
    );
  },
};
