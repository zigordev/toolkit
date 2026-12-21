import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Prose } from './prose.tsx';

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

function px(value: string): number {
  return Number.parseFloat(value);
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const story = (
  <>
    <h2>The problem</h2>
    <p>
      Every new product started from an empty folder, so each team set up its pipeline, its sign-in
      and its alerts again, a little differently each time.
    </p>
    <ul>
      <li>A release took most of a day.</li>
      <li>Nobody knew which alerts mattered.</li>
    </ul>
    <h2>What changed</h2>
    <h3>One template</h3>
    <p>
      A product now starts as a copy of one template, with the pipeline, the sign-in and the alerts
      in place. Read <a href="#handbook">the handbook</a> for the whole story.
    </p>
    <ol>
      <li>Copy the template.</li>
      <li>Rename the product.</li>
    </ol>
  </>
);

const meta = {
  title: 'Components/Prose',
  component: Prose,
  args: { children: story },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof Prose>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    const prose = one(canvasElement, '.ds-prose');
    const [first, second] = canvas.getAllByRole('heading', { level: 2 });
    const third = canvas.getByRole('heading', { level: 3, name: 'One template' });
    const paragraph = one(prose, 'p');
    const list = one(prose, 'ul');
    const items = [...list.querySelectorAll('li')];
    const link = canvas.getByRole('link', { name: 'the handbook' });
    if (!first || !second) throw new Error('The story has two section titles');

    await expect(box(prose).width).toBeCloseTo(length('--ds-size-measure'), 0);
    await expect(getComputedStyle(prose).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-lg')
    );

    const title = getComputedStyle(second);
    await expect(title.fontSize).toBe(tokenValue('font-size', '--ds-font-size-xl'));
    await expect(title.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-bold'));
    await expect(getComputedStyle(first).marginTop).toBe('0px');
    await expect(px(title.marginTop)).toBeCloseTo(length('--ds-space-10'), 1);
    await expect(px(title.marginBottom)).toBeCloseTo(length('--ds-space-3'), 1);
    await expect(getComputedStyle(third).fontWeight).toBe(
      tokenValue('font-weight', '--ds-font-weight-semibold')
    );
    await expect(px(getComputedStyle(third).marginTop)).toBeCloseTo(length('--ds-space-8'), 1);

    await expect(px(getComputedStyle(paragraph).marginBottom)).toBeCloseTo(
      length('--ds-space-4'),
      1
    );
    await expect(px(getComputedStyle(list).paddingInlineStart)).toBeCloseTo(
      length('--ds-space-6'),
      1
    );
    const [firstItem, secondItem] = items;
    if (!firstItem || !secondItem) throw new Error('The list has two points');
    await expect(px(getComputedStyle(secondItem).marginTop)).toBeCloseTo(length('--ds-space-2'), 1);
    await expect(getComputedStyle(firstItem, '::marker').color).toBe(
      tokenValue('color', '--ds-color-fg-muted')
    );

    const linkStyle = getComputedStyle(link);
    await expect(linkStyle.color).toBe(getComputedStyle(paragraph).color);
    await expect(linkStyle.textDecorationLine).toBe('underline');
    await expect(px(linkStyle.textDecorationThickness)).toBeCloseTo(
      px(tokenValue('text-decoration-thickness', '--ds-font-underline-thickness')),
      1
    );
    await expect(getComputedStyle(one(prose, ':scope > :last-child')).marginBottom).toBe('0px');
  },
};

export const OnAPhone: Story = {
  play: async ({ canvasElement }) => {
    const prose = one(canvasElement, '.ds-prose');
    await expect(box(prose).width).toBeLessThan(length('--ds-size-measure'));
    await expect(box(prose).right).toBeLessThanOrEqual(window.innerWidth);
    await expectNoSidewaysScroll();
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <Prose className="story">
          <p>Done.</p>
        </Prose>
      )
    ).toBe('<div class="ds-prose story"><p>Done.</p></div>');
  },
};
