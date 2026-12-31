import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Avatar } from '../avatar/avatar.tsx';
import { Card } from '../card/card.tsx';
import { List, ListRow } from '../list/list.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../table/table.tsx';
import { Movement } from './movement.tsx';

const members = [
  { place: 1, name: 'Ane L.', shown: 'Ane L.', points: 86, by: 1 },
  { place: 2, name: 'Iker M.', shown: 'Iker M.', points: 83, by: -1 },
  { place: 3, name: 'Alex M.', shown: 'Alex M. (you)', points: 79, by: 12, you: true },
  { place: 4, name: 'Maite G.', shown: 'Maite G.', points: 77, by: 0 },
  { place: 5, name: 'Jon A.', shown: 'Jon A.', points: 74, by: -2 },
];

function wordsOf(by: number): string {
  if (by === 0) return 'No change';
  return by > 0 ? `Up ${by}` : `Down ${-by}`;
}

function tokenColour(token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty('color', `var(${token})`);
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function luminance(colour: string): number {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('The canvas has no context');
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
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
  return [...root.querySelectorAll<HTMLElement>(selector)];
}

const looks = {
  up: { arrow: '.lucide-arrow-up', colour: '--ds-color-success-text' },
  down: { arrow: '.lucide-arrow-down', colour: '--ds-color-danger-text' },
  none: { arrow: '.lucide-minus', colour: '--ds-color-fg-muted' },
} as const;

async function expectMark(mark: HTMLElement, by: number) {
  const direction = by > 0 ? 'up' : by < 0 ? 'down' : 'none';
  const { arrow, colour } = looks[direction];
  const drawn = one(mark, '.ds-movement__mark');
  const words = one(mark, '.ds-visually-hidden');
  await expect(mark).toHaveAttribute('data-direction', direction);
  await expect(drawn).toHaveAttribute('aria-hidden', 'true');
  await expect(drawn.textContent).toBe(by === 0 ? '' : String(Math.abs(by)));
  await expect(all(drawn, '.ds-icon')).toHaveLength(1);
  await expect(drawn.querySelector(arrow)).not.toBeNull();
  await expect(words).toHaveTextContent(wordsOf(by));
  await expect(getComputedStyle(drawn).color).toBe(tokenColour(colour));
  await expect(getComputedStyle(drawn).fontVariantNumeric).toBe('tabular-nums');
}

const meta = {
  title: 'Components/Movement',
  component: Movement,
  args: { by: 2, label: 'Up 2' },
} satisfies Meta<typeof Movement>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Up: Story = {
  args: { className: 'story-movement' },
  play: async ({ canvas, canvasElement }) => {
    const mark = one(canvasElement, '.ds-movement');
    await expect(mark).toHaveClass('ds-movement', 'story-movement');
    await expectMark(mark, 2);
    await expect(canvas.getByText('Up 2')).toBeVisible();
    await expect(box(mark).width).toBeCloseTo(36, 0);
    await expect(getComputedStyle(mark).fontSize).toBe('12px');
    await expect(getComputedStyle(mark).fontWeight).toBe('600');
  },
};

export const Down: Story = {
  args: { by: -1, label: 'Baja 1' },
  render: (args) => (
    <span lang="es">
      <Movement {...args} />
    </span>
  ),
  play: async ({ canvas, canvasElement }) => {
    const mark = one(canvasElement, '.ds-movement');
    await expect(mark).toHaveAttribute('data-direction', 'down');
    await expect(one(mark, '.ds-movement__mark')).toHaveTextContent(/^1$/);
    await expect(canvas.getByText('Baja 1')).toBeVisible();
  },
};

export const NoChange: Story = {
  args: { by: 0, label: 'No change' },
  play: async ({ canvasElement }) => {
    const mark = one(canvasElement, '.ds-movement');
    await expectMark(mark, 0);
    await expect(box(mark).width).toBeCloseTo(36, 0);
  },
};

export const InAList: Story = {
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Card>
      <List aria-label="Standings">
        {members.map(({ place, name, shown, points, by, you }) => (
          <ListRow
            key={name}
            href={`#member-${place}`}
            current={you}
            position={place}
            lead={
              <>
                <Movement by={by} label={wordsOf(by)} />
                <Avatar name={name} />
              </>
            }
            title={shown}
            value={points}
          />
        ))}
      </List>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    const rows = canvas.getAllByRole('link');
    await expect(rows).toHaveLength(members.length);
    const marks = all(canvasElement, '.ds-movement');
    const avatars = all(canvasElement, '.ds-avatar');
    const [first] = avatars;
    if (!first) throw new Error('An avatar is missing');
    for (const [index, { place, shown, points, by }] of members.entries()) {
      const row = rows[index];
      const mark = marks[index];
      const avatar = avatars[index];
      if (!row || !mark || !avatar) throw new Error('A row is missing');
      await expect(row).toHaveAccessibleName(`${place} ${wordsOf(by)} ${shown} ${points}`);
      await expectMark(mark, by);
      await expect(box(mark).top + box(mark).height / 2).toBeCloseTo(
        box(row).top + box(row).height / 2,
        0
      );
      await expect(box(avatar).left).toBeCloseTo(box(mark).right + 12, 0);
      await expect(box(avatar).left).toBeCloseTo(box(first).left, 0);
      const colour = getComputedStyle(one(mark, '.ds-movement__mark')).color;
      const ground = getComputedStyle(row).backgroundColor;
      const grounds = [
        ground === 'rgba(0, 0, 0, 0)' ? tokenColour('--ds-color-bg-raised') : ground,
        tokenColour('--ds-color-bg-hover'),
        tokenColour('--ds-color-accent-soft-hover'),
      ];
      for (const under of grounds) {
        await expect(contrast(colour, under)).toBeGreaterThanOrEqual(by === 0 ? 3 : 4.5);
      }
    }
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

function Standings() {
  return (
    <Table caption="Standings">
      <TableHead>
        <TableRow>
          <TableHeaderCell numeric>Place</TableHeaderCell>
          <TableHeaderCell>
            <span className="ds-visually-hidden">Movement</span>
          </TableHeaderCell>
          <TableHeaderCell>Member</TableHeaderCell>
          <TableHeaderCell numeric>Points</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {members.map(({ place, name, shown, points, by, you }) => (
          <TableRow key={name} current={you}>
            <TableCell numeric>{place}</TableCell>
            <TableCell>
              <Movement by={by} label={wordsOf(by)} />
            </TableCell>
            <TableCell rowHeader>{shown}</TableCell>
            <TableCell numeric>{points}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export const InATable: Story = {
  parameters: { layout: 'padded' },
  render: () => <Standings />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('columnheader', { name: 'Movement' })).toBeVisible();
    const marks = all(canvasElement, '.ds-movement');
    await expect(marks).toHaveLength(members.length);
    const [first] = marks;
    if (!first) throw new Error('A mark is missing');
    for (const [index, { by }] of members.entries()) {
      const mark = marks[index];
      const cell = mark?.closest('td');
      const place = cell?.previousElementSibling?.querySelector('.ds-table__value');
      if (!mark || !cell || !place) throw new Error('A mark is missing');
      await expect(cell).toHaveAccessibleName(wordsOf(by));
      await expectMark(mark, by);
      await expect(box(mark).left).toBeCloseTo(box(first).left, 0);
      const middle = box(mark).top + box(mark).height / 2;
      await expect(Math.abs(middle - (box(place).top + box(place).height / 2))).toBeLessThan(2);
    }
    const heights = all(canvasElement, 'tbody tr').map((row) => Math.round(box(row).height));
    await expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    const html = renderToString(<Movement by={-3} label="Down 3" />);
    await expect(html).toMatch(/^<span class="ds-movement" data-direction="down">/);
    await expect(html).toContain('<span class="ds-visually-hidden">Down 3</span></span>');
    await expect(html).not.toContain('style=');
  },
};
