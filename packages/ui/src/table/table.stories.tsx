import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, userEvent } from 'storybook/test';
import { Card } from '../card/card.tsx';
import { PageSection } from '../page/page-section.tsx';
import { Pill } from '../pill/pill.tsx';
import {
  Table,
  TableBody,
  TableCell,
  TableFoot,
  TableHead,
  TableHeaderCell,
  type TableLayout,
  TableRow,
} from './table.tsx';

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function hairline(): number {
  const probe = document.createElement('span');
  probe.style.setProperty('border-block-start', 'var(--ds-border-width-hairline) solid');
  document.body.append(probe);
  const width = Number.parseFloat(getComputedStyle(probe).borderTopWidth);
  probe.remove();
  return width;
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

function contentStart(element: HTMLElement): number {
  return box(element).left + Number.parseFloat(getComputedStyle(element).paddingLeft);
}

function contentEnd(element: HTMLElement): number {
  return box(element).right - Number.parseFloat(getComputedStyle(element).paddingRight);
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const orders = [
  { time: '14:02', side: 'Buy', price: '61,840.20', fee: '0.06' },
  { time: '13:47', side: 'Sell', price: '61,912.75', fee: '0.06' },
  { time: '11:05', side: 'Buy', price: '61,203.10', fee: '0.05' },
];

function Orders({ caption, layout }: { caption: string; layout?: TableLayout }) {
  return (
    <Card title="Latest orders">
      <Table caption={caption} layout={layout}>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Time</TableHeaderCell>
            <TableHeaderCell>Side</TableHeaderCell>
            <TableHeaderCell numeric>Price</TableHeaderCell>
            <TableHeaderCell numeric>Fee</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.time}>
              <TableCell rowHeader label="Time">
                {order.time}
              </TableCell>
              <TableCell label="Side">{order.side}</TableCell>
              <TableCell numeric label="Price">
                {order.price}
              </TableCell>
              <TableCell numeric label="Fee">
                {order.fee}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

const runs = [
  {
    id: 12,
    strategy: 'Mean reversion',
    pair: 'BTC/USDT',
    state: <Pill tone="success">Paper, running</Pill>,
    profit: '+128.40 USDT',
    note: 'Trades on paper only.',
  },
  {
    id: 11,
    strategy: 'Breakout with a slow exit after two closes under the band',
    pair: 'ETH/USDT',
    state: <Pill tone="neutral">Stopped</Pill>,
    profit: '−42.10 USDT',
    note: 'It lost more in one day than its limit allows, so it stopped by itself.',
  },
  {
    id: 9,
    strategy: 'Breakout',
    pair: 'SOL/USDT',
    state: <Pill tone="warning">Paused</Pill>,
    profit: '+3.05 USDT',
    note: 'Paused by hand.',
  },
];

function Runs() {
  return (
    <Card title="Runs">
      <Table caption="Runs" layout="stack">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Run</TableHeaderCell>
            <TableHeaderCell>Strategy</TableHeaderCell>
            <TableHeaderCell>Pair</TableHeaderCell>
            <TableHeaderCell>State</TableHeaderCell>
            <TableHeaderCell numeric>Profit or loss</TableHeaderCell>
            <TableHeaderCell>Note</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {runs.map((run) => (
            <TableRow key={run.id}>
              <TableCell rowHeader label="Run">
                <a href={`#run-${run.id}`}>Run {run.id}</a>
              </TableCell>
              <TableCell label="Strategy">{run.strategy}</TableCell>
              <TableCell label="Pair">{run.pair}</TableCell>
              <TableCell label="State">{run.state}</TableCell>
              <TableCell numeric label="Profit or loss">
                {run.profit}
              </TableCell>
              <TableCell prose label="Note">
                {run.note}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

const members = [
  { name: 'Ane L.', exact: 9, winners: 14, players: 12, bonus: 4, total: 54 },
  { name: 'Mikel A.', exact: 8, winners: 13, players: 14, bonus: 2, total: 51 },
  { name: 'Jon (you)', exact: 8, winners: 12, players: 11, bonus: 6, total: 50, me: true },
  { name: 'Itziar M.', exact: 6, winners: 11, players: 9, bonus: 0, total: 39 },
];

function Standings() {
  return (
    <Table caption="Standings">
      <TableHead>
        <TableRow>
          <TableHeaderCell numeric>Place</TableHeaderCell>
          <TableHeaderCell>Member</TableHeaderCell>
          <TableHeaderCell numeric>Exact scores</TableHeaderCell>
          <TableHeaderCell numeric>Right winners</TableHeaderCell>
          <TableHeaderCell numeric>Players</TableHeaderCell>
          <TableHeaderCell numeric>Bonus</TableHeaderCell>
          <TableHeaderCell numeric>Total</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {members.map((member, index) => (
          <TableRow key={member.name} current={member.me}>
            <TableCell numeric>{index + 1}</TableCell>
            <TableCell rowHeader>
              <a href="#member">{member.name}</a>
            </TableCell>
            <TableCell numeric>{member.exact}</TableCell>
            <TableCell numeric>{member.winners}</TableCell>
            <TableCell numeric>{member.players}</TableCell>
            <TableCell numeric>{member.bonus}</TableCell>
            <TableCell numeric>{member.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const meta = {
  title: 'Components/Table',
  component: Table,
  args: { caption: 'Latest orders of run 12', layout: 'scroll', children: null },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: ({ caption, layout }) => <Orders caption={caption} layout={layout} />,
} satisfies Meta<typeof Table>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InACard: Story = {
  play: async ({ canvas, canvasElement }) => {
    const table = canvas.getByRole('table', { name: 'Latest orders of run 12' });
    await expect(canvas.getByRole('figure', { name: 'Latest orders of run 12' })).toContainElement(
      table
    );
    await expect(canvas.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Time',
      'Side',
      'Price',
      'Fee',
    ]);
    await expect(canvas.getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual([
      '14:02',
      '13:47',
      '11:05',
    ]);
    await expect(canvas.getAllByRole('cell')).toHaveLength(9);
    await expect(box(one(table, 'caption')).width).toBeLessThanOrEqual(hairline());

    const wrapper = one(canvasElement, '.ds-table');
    const card = one(canvasElement, '.ds-card');
    await expect(box(wrapper).left).toBeCloseTo(box(card).left + hairline(), 0);
    await expect(box(wrapper).right).toBeCloseTo(box(card).right - hairline(), 0);
    await expect(wrapper.scrollWidth).toBeLessThanOrEqual(wrapper.clientWidth);
    await expect(getComputedStyle(wrapper).borderTopWidth).toBe(`${hairline()}px`);
    await expect(getComputedStyle(wrapper).borderTopColor).toBe(
      tokenValue('color', '--ds-color-border-subtle')
    );
    await expect(getComputedStyle(wrapper).borderLeftWidth).toBe('0px');
    await expect(getComputedStyle(wrapper).backgroundColor).toBe('rgba(0, 0, 0, 0)');

    const headers = all(table, 'th[scope="col"]');
    const [time, , price] = headers;
    if (!time || !price) throw new Error('The headers are missing');
    await expect(contentStart(time)).toBeCloseTo(box(one(card, '.ds-card__title')).left, 0);
    const header = getComputedStyle(time);
    await expect(header.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(header.fontSize).toBe(tokenValue('font-size', '--ds-font-size-xs'));
    await expect(header.fontWeight).toBe('600');
    await expect(header.borderBottomColor).toBe(tokenValue('color', '--ds-color-border-default'));

    const rows = all(table, 'tbody tr');
    const first = rows[0];
    const last = rows.at(-1);
    if (!first || !last) throw new Error('The rows are missing');
    const side = one(first, 'td');
    await expect(getComputedStyle(side).fontWeight).toBe('400');
    await expect(getComputedStyle(side).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-sm')
    );
    await expect(getComputedStyle(side).borderBottomColor).toBe(
      tokenValue('color', '--ds-color-border-subtle')
    );
    await expect(getComputedStyle(one(first, 'th')).fontWeight).toBe('600');
    for (const cell of all(last, 'th, td')) {
      await expect(getComputedStyle(cell).borderBottomWidth).toBe('0px');
    }

    for (const row of rows) {
      const [, cost] = all(row, 'td');
      if (!cost) throw new Error('A price is missing');
      await expect(getComputedStyle(cost).textAlign).toBe('end');
      await expect(getComputedStyle(cost).fontVariantNumeric).toBe('tabular-nums');
      await expect(box(one(cost, '.ds-table__value')).right).toBeCloseTo(contentEnd(price), 0);
    }
    await expectNoSidewaysScroll();
  },
};

export const Stacked: Story = {
  render: () => <Runs />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('table', { name: 'Runs' })).toBeVisible();
    await expect(canvas.getAllByRole('columnheader')).toHaveLength(6);
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(3);
    await expect(canvas.getAllByRole('cell')).toHaveLength(15);
    await expect(box(one(canvasElement, 'thead')).height).toBeLessThanOrEqual(hairline());

    const card = one(canvasElement, '.ds-card');
    const titleStart = box(one(card, '.ds-card__title')).left;
    const rows = all(canvasElement, 'tbody tr');
    for (const [index, row] of rows.entries()) {
      await expect(getComputedStyle(row).display).toBe('flex');
      await expect(contentStart(row)).toBeCloseTo(titleStart, 0);
      const title = one(row, 'th');
      const cells = all(row, 'td');
      await expect(getComputedStyle(title).fontSize).toBe(
        tokenValue('font-size', '--ds-font-size-md')
      );
      await expect(getComputedStyle(title, '::before').content).toBe('none');
      for (const cell of cells) {
        await expect(box(title).bottom).toBeLessThanOrEqual(box(cell).top + 0.5);
        await expect(getComputedStyle(cell, '::before').content).not.toBe('none');
        await expect(box(one(cell, '.ds-table__value')).right).toBeLessThanOrEqual(
          contentEnd(row) + 0.5
        );
      }
      const [, pair, , profit, note] = cells;
      if (!pair || !profit || !note) throw new Error('A cell is missing');
      await expect(box(one(pair, '.ds-table__value')).right).toBeCloseTo(contentEnd(row), 0);
      await expect(box(one(profit, '.ds-table__value')).right).toBeCloseTo(contentEnd(row), 0);
      await expect(box(one(pair, '.ds-table__value')).left).toBeGreaterThan(contentStart(row) + 8);
      await expect(box(one(note, '.ds-table__value')).left).toBeCloseTo(contentStart(row), 0);
      await expect(box(one(note, '.ds-table__value')).top).toBeGreaterThan(box(note).top + 8);
      if (index > 0) {
        await expect(getComputedStyle(row).borderTopWidth).toBe(`${hairline()}px`);
        await expect(getComputedStyle(row).borderTopColor).toBe(
          tokenValue('color', '--ds-color-border-subtle')
        );
      } else {
        await expect(getComputedStyle(row).borderTopWidth).toBe('0px');
      }
    }

    const long = one(all(canvasElement, 'tbody tr')[1] ?? canvasElement, 'td');
    const value = one(long, '.ds-table__value');
    await expect(box(value).left).toBeCloseTo(contentStart(long), 0);
    await expect(box(value).top).toBeGreaterThan(box(long).top + 8);

    const wrapper = one(canvasElement, '.ds-table');
    await expect(wrapper.scrollWidth).toBeLessThanOrEqual(wrapper.clientWidth);
    await expectNoSidewaysScroll();
  },
};

export const NamedLikeItsSection: Story = {
  render: () => (
    <PageSection title="Standings">
      <Standings />
    </PageSection>
  ),
  play: async ({ canvas, canvasElement }) => {
    const table = canvas.getByRole('table', { name: 'Standings' });
    await expect(canvas.getByRole('region', { name: 'Standings' })).toBe(
      one(canvasElement, '.ds-page-section')
    );
    await expect(canvas.getByRole('figure', { name: 'Standings' })).toContainElement(table);
    await expectNoSidewaysScroll();
  },
};

export const StackedOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Runs />,
  play: async ({ canvasElement }) => {
    await expect(box(one(canvasElement, 'thead')).height).toBeGreaterThan(16);
    for (const row of all(canvasElement, 'tbody tr')) {
      await expect(getComputedStyle(row).display).toBe('table-row');
      for (const cell of all(row, 'td')) {
        await expect(getComputedStyle(cell, '::before').content).toBe('none');
      }
    }
    const headers = all(canvasElement, 'th[scope="col"]');
    const firstRow = all(canvasElement, 'tbody tr')[0];
    if (!firstRow) throw new Error('The first row is missing');
    const cells = all(firstRow, 'th, td');
    for (const [index, header] of headers.entries()) {
      const cell = cells[index];
      if (!cell) throw new Error(`Cell ${index} is missing`);
      await expect(box(cell).left).toBeCloseTo(box(header).left, 0);
    }
    await expectNoSidewaysScroll();
  },
};

export const WideOnAPhone: Story = {
  render: () => <Standings />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('table', { name: 'Standings' })).toBeVisible();
    const wrapper = canvas.getByRole('figure', { name: 'Standings' });
    await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
    await expectNoSidewaysScroll();
    await expect(wrapper).toHaveAttribute('tabindex', '0');
    await userEvent.tab();
    await expect(wrapper).toHaveFocus();
    for (const name of canvas.getAllByRole('link')) {
      await expect(name.getClientRects()).toHaveLength(1);
    }

    const frame = getComputedStyle(wrapper);
    await expect(frame.borderTopWidth).toBe(`${hairline()}px`);
    await expect(frame.borderLeftColor).toBe(tokenValue('color', '--ds-color-border-subtle'));
    await expect(frame.borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-card')
    );
    await expect(frame.backgroundColor).toBe(
      tokenValue('background-color', '--ds-color-bg-raised')
    );

    const rows = all(canvasElement, 'tbody tr');
    const mine = rows.find((row) => row.getAttribute('aria-current') === 'true');
    if (!mine) throw new Error('No row is current');
    await expect(one(mine, 'th').textContent).toBe('Jon (you)');
    await expect(getComputedStyle(mine).backgroundColor).toBe(
      tokenValue('background-color', '--ds-color-accent-soft')
    );
    for (const row of rows.filter((candidate) => candidate !== mine)) {
      await expect(row).not.toHaveAttribute('aria-current');
      await expect(getComputedStyle(row).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    }

    const link = canvas.getByRole('link', { name: 'Ane L.' });
    const cell = link.closest('th');
    if (!cell) throw new Error('The link is not in a row header');
    await expect(getComputedStyle(link).color).toBe(getComputedStyle(cell).color);
    await expect(getComputedStyle(link).fontWeight).toBe('600');
    await expect(getComputedStyle(link).textDecorationLine).toBe('none');
    await expect(getComputedStyle(one(rows[0] ?? canvasElement, 'td')).textAlign).toBe('end');
  },
};

export const NumbersOnlyOnAPhone: Story = {
  render: () => (
    <Table caption="Points for each action, by position">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Action</TableHeaderCell>
          <TableHeaderCell numeric>Goalkeeper</TableHeaderCell>
          <TableHeaderCell numeric>Defender</TableHeaderCell>
          <TableHeaderCell numeric>Midfielder</TableHeaderCell>
          <TableHeaderCell numeric>Forward</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell rowHeader>Goal</TableCell>
          <TableCell numeric>10</TableCell>
          <TableCell numeric>6</TableCell>
          <TableCell numeric>5</TableCell>
          <TableCell numeric>4</TableCell>
        </TableRow>
        <TableRow>
          <TableCell rowHeader>Clean sheet</TableCell>
          <TableCell numeric>4</TableCell>
          <TableCell numeric>4</TableCell>
          <TableCell numeric>1</TableCell>
          <TableCell numeric>0</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('table', { name: 'Points for each action, by position' })
    ).toBeVisible();
    const wrapper = one(canvasElement, '.ds-table');
    await expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
    await expect(canvas.queryAllByRole('link')).toHaveLength(0);
    await expectNoSidewaysScroll();
  },
};

export const WithATotal: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <Table caption="Points by game">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Game</TableHeaderCell>
          <TableHeaderCell numeric>You</TableHeaderCell>
          <TableHeaderCell numeric>Ane L.</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell rowHeader>Match scores</TableCell>
          <TableCell numeric>38</TableCell>
          <TableCell numeric>41</TableCell>
        </TableRow>
        <TableRow>
          <TableCell rowHeader>Players</TableCell>
          <TableCell numeric>31</TableCell>
          <TableCell numeric>28</TableCell>
        </TableRow>
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableCell rowHeader>Total</TableCell>
          <TableCell numeric>69</TableCell>
          <TableCell numeric>69</TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  ),
  play: async ({ canvasElement }) => {
    const total = all(canvasElement, 'tfoot th, tfoot td');
    await expect(total).toHaveLength(3);
    for (const cell of total) {
      const style = getComputedStyle(cell);
      await expect(style.fontWeight).toBe('600');
      await expect(style.borderTopWidth).toBe(`${hairline()}px`);
      await expect(style.borderTopColor).toBe(tokenValue('color', '--ds-color-border-default'));
      await expect(style.borderBottomWidth).toBe('0px');
    }
    const players = all(canvasElement, 'tbody tr').at(-1);
    if (!players) throw new Error('The last body row is missing');
    await expect(getComputedStyle(one(players, 'td')).fontWeight).toBe('400');
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <Table caption="Runs" layout="stack" className="records">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Run</TableHeaderCell>
              <TableHeaderCell numeric>Profit</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow current>
              <TableCell rowHeader label="Run">
                Run 12
              </TableCell>
              <TableCell numeric label="Profit">
                +128.40
              </TableCell>
            </TableRow>
          </TableBody>
          <TableFoot className="sum">
            <TableRow>
              <TableCell>Total</TableCell>
            </TableRow>
          </TableFoot>
        </Table>
      )
    ).toBe(
      '<figure class="ds-table records" data-layout="stack" aria-label="Runs" tabindex="0"><table class="ds-table__table"><caption class="ds-table__caption">Runs</caption><thead class="ds-table__head"><tr class="ds-table__row"><th scope="col" class="ds-table__header">Run</th><th scope="col" class="ds-table__header" data-numeric="">Profit</th></tr></thead><tbody class="ds-table__body"><tr class="ds-table__row" aria-current="true"><th class="ds-table__cell" data-label="Run" scope="row"><span class="ds-table__value">Run 12</span></th><td class="ds-table__cell" data-label="Profit" data-numeric=""><span class="ds-table__value">+128.40</span></td></tr></tbody><tfoot class="ds-table__foot sum"><tr class="ds-table__row"><td class="ds-table__cell"><span class="ds-table__value">Total</span></td></tr></tfoot></table></figure>'
    );
  },
};
