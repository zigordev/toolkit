import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Icon } from '../icon/icon.tsx';
import { List, ListRow } from '../list/list.tsx';
import { Switch } from './switch.tsx';
import { SwitchRow } from './switch-row.tsx';

const password = fn();
const saved = fn();

const meta = {
  title: 'Components/Switch',
  component: SwitchRow,
  args: { title: 'Push notifications', name: 'push', defaultChecked: true },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <Card>
      <List>
        <ListRow
          render={<button type="button" onClick={password} />}
          title="Password"
          end={<Icon name="chevron-right" />}
        />
        <SwitchRow {...args} />
      </List>
    </Card>
  ),
} satisfies Meta<typeof SwitchRow>;

export default meta;

type Story = StoryObj<typeof meta>;

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function rowOf(control: HTMLElement): HTMLElement {
  const row = control.closest<HTMLElement>('.ds-list-row');
  if (!row) throw new Error('The switch is not in a row');
  return row;
}

function thumbOf(control: HTMLElement): HTMLElement {
  const root = control.closest('.ds-switch');
  if (!root) throw new Error('The switch has no root');
  return one(root, '.ds-switch__thumb');
}

async function settled() {
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function expectTrack(control: HTMLElement, token: string, border = token) {
  const style = getComputedStyle(control);
  await expect(style.backgroundColor).toBe(tokenValue('background-color', token));
  await expect(style.borderTopColor).toBe(tokenValue('border-top-color', border));
}

async function expectOn(control: HTMLElement) {
  await settled();
  await expect(control).toBeChecked();
  await expectTrack(control, '--ds-color-accent-solid');
  const thumb = thumbOf(control);
  await expect(getComputedStyle(thumb).backgroundColor).toBe(
    tokenValue('background-color', '--ds-color-accent-on')
  );
  await expect(box(thumb).right).toBeCloseTo(box(control).right - 4, 0);
  await expect(box(thumb).top).toBeCloseTo(box(control).top + 4, 0);
}

async function expectOff(control: HTMLElement) {
  await settled();
  await expect(control).not.toBeChecked();
  await expectTrack(control, '--ds-color-bg-sunken', '--ds-color-border-field');
  const thumb = thumbOf(control);
  await expect(getComputedStyle(thumb).backgroundColor).toBe(
    tokenValue('background-color', '--ds-color-fg-muted')
  );
  await expect(box(thumb).left).toBeCloseTo(box(control).left + 4, 0);
  await expect(box(thumb).top).toBeCloseTo(box(control).top + 4, 0);
}

async function expectAtTheEnd(control: HTMLElement) {
  const row = box(rowOf(control));
  await expect(box(control).right).toBeCloseTo(row.right - 16, 0);
  await expect(box(control).top + box(control).height / 2).toBeCloseTo(row.top + row.height / 2, 0);
}

export const InARow: Story = {
  args: { onChange: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Push notifications' });
    await expect(control).toHaveAttribute('type', 'checkbox');
    await expect(control).toHaveAttribute('name', 'push');
    await expect(control).not.toHaveAttribute('aria-describedby');
    const row = rowOf(control);
    await expect(row.tagName).toBe('LABEL');
    await expect(row).toHaveAttribute('for', control.id);
    await expect(row.parentElement).toHaveClass('ds-list__item');
    await expect(getComputedStyle(row).cursor).toBe('pointer');
    await expect(box(row).height).toBeGreaterThanOrEqual(48);

    await expect(box(control).width).toBe(52);
    await expect(box(control).height).toBe(32);
    await expect(box(thumbOf(control)).width).toBe(24);
    await expect(box(thumbOf(control)).height).toBe(24);
    await expectAtTheEnd(control);
    await expectOn(control);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Password' })).toHaveFocus();
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await expect(getComputedStyle(control).outlineStyle).toBe('solid');
    await expect(getComputedStyle(control).outlineColor).toBe(
      tokenValue('outline-color', '--ds-color-focus-ring')
    );
    await userEvent.keyboard(' ');
    await expectOff(control);

    await userEvent.click(canvas.getByText('Push notifications'));
    await expectOn(control);
    await userEvent.click(row);
    await expectOff(control);
    await userEvent.click(control);
    await expectOn(control);
    await expect(args.onChange).toHaveBeenCalledTimes(4);
    await expect(password).not.toHaveBeenCalled();
  },
};

export const WithADetail: Story = {
  render: () => (
    <Card title="Rules">
      <List>
        <ListRow
          title="Doubles and triples"
          detail="Up to 4 doubles and 1 triple: 48 bets, €36.00"
          end={
            <Button variant="ghost" tone="neutral" size="sm">
              Change
            </Button>
          }
        />
        <SwitchRow
          title="Elige 8"
          detail="Kini adds the 8 surest matches"
          name="eligeOcho"
          defaultChecked
        />
        <SwitchRow
          title="Reminder"
          detail="Friday 20:00, to anyone who has not picked"
          name="reminder"
        />
      </List>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    const elige = canvas.getByRole('switch', { name: 'Elige 8' });
    await expect(elige).toHaveAccessibleDescription('Kini adds the 8 surest matches');
    const reminder = canvas.getByRole('switch', { name: 'Reminder' });
    await expect(reminder).toHaveAccessibleDescription(
      'Friday 20:00, to anyone who has not picked'
    );
    await expectOn(elige);
    await expectOff(reminder);

    const change = canvas.getByRole('button', { name: 'Change' });
    await expect(change.closest('label')).toBeNull();
    for (const control of [elige, reminder]) {
      await expect(box(control).width).toBe(52);
      await expect(box(control).height).toBe(32);
      await expect(box(control).right).toBeCloseTo(box(change).right, 0);
      await expectAtTheEnd(control);
      const text = one(rowOf(control), '.ds-list-row__text');
      await expect(box(text).right).toBeLessThanOrEqual(box(control).left - 12 + 0.5);
    }

    await userEvent.click(canvas.getByText('Friday 20:00, to anyone who has not picked'));
    await expectOn(reminder);
    await userEvent.click(canvas.getByText('Elige 8'));
    await expectOff(elige);
  },
};

export const Disabled: Story = {
  render: () => (
    <Card title="Rules">
      <List>
        <SwitchRow
          title="Elige 8"
          detail="Kini adds the 8 surest matches"
          name="eligeOcho"
          defaultChecked
          disabled
          aria-describedby="admins-only"
        />
      </List>
      <p id="admins-only">Only an admin can change the rules.</p>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Elige 8' });
    await expect(control).toHaveAccessibleDescription(
      'Only an admin can change the rules. Kini adds the 8 surest matches'
    );
    await expect(control).toBeDisabled();
    await expect(control).toBeChecked();
    const row = rowOf(control);
    await userEvent.click(row);
    await userEvent.click(control);
    await settled();
    await expect(control).toBeChecked();

    await expectTrack(control, '--ds-color-bg-disabled', '--ds-color-border-subtle');
    const thumb = thumbOf(control);
    await expect(getComputedStyle(thumb).backgroundColor).toBe(
      tokenValue('background-color', '--ds-color-fg-disabled')
    );
    await expect(box(thumb).right).toBeCloseTo(box(control).right - 4, 0);
    await expect(getComputedStyle(control).cursor).toBe('not-allowed');
    await expect(getComputedStyle(row).cursor).toBe('not-allowed');
    const disabled = tokenValue('color', '--ds-color-fg-disabled');
    await expect(getComputedStyle(one(row, '.ds-list-row__title')).color).toBe(disabled);
    await expect(getComputedStyle(one(row, '.ds-list-row__detail')).color).toBe(disabled);
  },
};

export const SavesAtOnce: Story = {
  render: () => (
    <form
      aria-label="Notifications"
      onSubmit={(event) => {
        event.preventDefault();
        saved(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Card title="Notifications">
        <List>
          <SwitchRow
            title="Push notifications"
            name="push"
            defaultChecked
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          />
          <SwitchRow
            title="Weekly email"
            name="email"
            value="weekly"
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          />
        </List>
      </Card>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    saved.mockClear();
    await userEvent.click(canvas.getByText('Weekly email'));
    await expect(saved).toHaveBeenLastCalledWith({ push: 'on', email: 'weekly' });
    await userEvent.click(canvas.getByText('Push notifications'));
    await expect(saved).toHaveBeenLastCalledWith({ email: 'weekly' });
    await expect(saved).toHaveBeenCalledTimes(2);
  },
};

export const NamedByItsCard: Story = {
  render: () => (
    <Card
      title={<span id="bonus-title">Waiting bonus</span>}
      end={
        <Switch
          name="bonus"
          defaultChecked
          aria-labelledby="bonus-title"
          aria-describedby="bonus-hint"
        />
      }
    >
      <p id="bonus-hint">
        After its day, its points grow by a fifth each day, up to double. The extra goes to whoever
        helps.
      </p>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Waiting bonus' });
    await expect(control).toHaveAccessibleDescription(
      'After its day, its points grow by a fifth each day, up to double. The extra goes to whoever helps.'
    );
    await expectOn(control);
    const title = canvas.getByText('Waiting bonus');
    await expect(box(control).top + box(control).height / 2).toBeCloseTo(
      box(title).top + box(title).height / 2,
      0
    );
    await expect(box(control).left).toBeGreaterThan(box(title).right);
    await userEvent.click(control);
    await expectOff(control);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders a switch row and a switch on the server.</p>,
  play: async () => {
    await expect(
      renderToStaticMarkup(
        <List>
          <SwitchRow
            id="push"
            title="Push notifications"
            detail="On this phone"
            name="push"
            defaultChecked
            className="mine"
          />
        </List>
      )
    ).toBe(
      '<ul class="ds-list"><li class="ds-list__item"><label class="ds-list-row mine" for="push"><span class="ds-list-row__text"><span class="ds-list-row__title" id="push-title">Push notifications</span><span class="ds-list-row__detail" id="push-detail">On this phone</span></span><span class="ds-list-row__end"><span class="ds-switch"><input id="push" aria-labelledby="push-title" aria-describedby="push-detail" type="checkbox" role="switch" class="ds-switch__input" name="push" checked=""/><span class="ds-switch__thumb"></span></span></span></label></li></ul>'
    );
    await expect(
      renderToStaticMarkup(<Switch name="bonus" aria-label="Waiting bonus" className="mine" />)
    ).toBe(
      '<span class="ds-switch mine"><input aria-label="Waiting bonus" type="checkbox" role="switch" class="ds-switch__input" name="bonus"/><span class="ds-switch__thumb"></span></span>'
    );
  },
};
