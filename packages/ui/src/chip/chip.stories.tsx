import type { Meta, StoryObj } from '@storybook/react-vite';
import { type CSSProperties, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, fn, waitFor } from 'storybook/test';
import { Avatar, AvatarGroup } from '../avatar/avatar.tsx';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Icon } from '../icon/icon.tsx';
import { NumberStepper } from '../number-stepper/number-stepper.tsx';
import { Chip, ChipGroup, ToggleChip } from './chip.tsx';

const addRoom = fn();
const submitted = fn();
const playAgain = fn();

const rooms = [
  { value: 'kitchen', label: 'Kitchen', chosen: true },
  { value: 'bath', label: 'Bathroom', chosen: true },
  { value: 'living', label: 'Living room', chosen: true },
  { value: 'balcony', label: 'Balcony', chosen: false },
  { value: 'errands', label: 'Errands', chosen: true },
  { value: 'flat', label: 'Whole flat', chosen: true },
];

const quickValues = [0, 5, 10, 15, 20, 25, 30, 35];

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
  justifyItems: 'start',
};

const meta = {
  title: 'Components/Chips',
  component: ChipGroup,
  args: { label: 'Which rooms does it have?', children: null },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <form
      aria-label="New home"
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        submitted(new FormData(event.currentTarget).getAll('rooms'));
      }}
    >
      <ChipGroup {...args}>
        {rooms.map((room) => (
          <ToggleChip
            key={room.value}
            name="rooms"
            value={room.value}
            defaultChecked={room.chosen}
            lead={<Icon name="house" />}
          >
            {room.label}
          </ToggleChip>
        ))}
        <Chip lead={<Icon name="plus" />} onClick={addRoom}>
          Add a room
        </Chip>
      </ChipGroup>
      <Button type="submit">Next</Button>
    </form>
  ),
} satisfies Meta<typeof ChipGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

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

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function chipOf(control: HTMLElement): HTMLElement {
  const chip = control.closest<HTMLElement>('.ds-chip');
  if (!chip) throw new Error('The control is not in a chip');
  return chip;
}

function shown(element: HTMLElement): boolean {
  return getComputedStyle(element).display !== 'none' && box(element).width > 0;
}

async function settled() {
  await document.fonts.ready;
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function expectChipSize(chip: HTMLElement) {
  await expect(box(chip).height).toBe(40);
  await expect(getComputedStyle(chip).borderTopLeftRadius).toBe('9999px');
}

async function expectOn(control: HTMLElement) {
  await settled();
  await expect(control).toBeChecked();
  const chip = chipOf(control);
  await expectChipSize(chip);
  const style = getComputedStyle(control);
  await expect(style.backgroundColor).toBe(tokenColour('--ds-color-accent-soft'));
  await expect(style.borderTopColor).toBe(tokenColour('--ds-color-accent-border-strong'));
  const check = one(chip, '.ds-toggle-chip__check');
  await expect(shown(check)).toBe(true);
  await expect(box(check).width).toBe(16);
  await expect(getComputedStyle(check).color).toBe(tokenColour('--ds-color-accent-text'));
  await expect(getComputedStyle(one(chip, '.ds-chip__label')).color).toBe(
    tokenColour('--ds-color-accent-text')
  );
  const lead = chip.querySelector<HTMLElement>('.ds-chip__lead');
  if (lead) await expect(shown(lead)).toBe(false);
}

async function expectOff(control: HTMLElement) {
  await settled();
  await expect(control).not.toBeChecked();
  const chip = chipOf(control);
  await expectChipSize(chip);
  const style = getComputedStyle(control);
  await expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  await expect(style.borderTopColor).toBe(tokenColour('--ds-color-border-default'));
  await expect(shown(one(chip, '.ds-toggle-chip__check'))).toBe(false);
  await expect(getComputedStyle(one(chip, '.ds-chip__label')).color).toBe(
    tokenColour('--ds-color-fg-default')
  );
  const lead = chip.querySelector<HTMLElement>('.ds-chip__lead');
  if (lead) await expect(shown(lead)).toBe(true);
}

async function expectFocusRing(control: HTMLElement) {
  await expect(control).toHaveFocus();
  const style = getComputedStyle(control);
  await expect(style.outlineStyle).toBe('solid');
  await expect(style.outlineColor).toBe(tokenColour('--ds-color-focus-ring'));
  await expect(box(control).width).toBeCloseTo(box(chipOf(control)).width, 0);
  await expect(box(control).height).toBeCloseTo(box(chipOf(control)).height, 0);
}

export const Rooms: Story = {
  play: async ({ canvas, userEvent }) => {
    submitted.mockClear();
    addRoom.mockClear();
    const group = canvas.getByRole('group', { name: 'Which rooms does it have?' });
    const kitchen = canvas.getByRole('checkbox', { name: 'Kitchen' });
    const bathroom = canvas.getByRole('checkbox', { name: 'Bathroom' });
    const balcony = canvas.getByRole('checkbox', { name: 'Balcony' });
    const add = canvas.getByRole('button', { name: 'Add a room' });
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(6);
    await expect(kitchen).toHaveAttribute('name', 'rooms');
    await expect(kitchen).toHaveAttribute('value', 'kitchen');
    await expect(chipOf(kitchen).tagName).toBe('LABEL');
    await expect(add).toHaveAttribute('type', 'button');
    await expect(add).not.toHaveAttribute('aria-pressed');

    await userEvent.tab();
    await expectFocusRing(kitchen);
    await userEvent.keyboard(' ');
    await expectOff(kitchen);
    await userEvent.tab();
    await expectFocusRing(bathroom);

    const legend = one(group, '.ds-chip-group__label');
    await expect(getComputedStyle(group).display).toBe('flow-root');
    await expect(getComputedStyle(legend).cssFloat).toBe('inline-start');
    await expect(box(legend).width).toBe(box(group).width);
    await expect(box(chipOf(kitchen)).top).toBeCloseTo(box(legend).bottom + 4, 0);
    await expect(box(chipOf(bathroom)).left).toBeCloseTo(box(chipOf(kitchen)).right + 8, 0);
    for (const chip of group.querySelectorAll<HTMLElement>('.ds-chip')) {
      await expectChipSize(chip);
      await expect(box(chip).right).toBeLessThanOrEqual(box(group).right + 0.5);
    }
    await expectOn(bathroom);
    await expectOff(balcony);

    await expectChipSize(add);
    await expect(getComputedStyle(add).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(add).borderTopColor).toBe(
      tokenColour('--ds-color-border-default')
    );
    await expect(shown(one(add, '.ds-chip__lead'))).toBe(true);
    await expect(add.querySelector('.ds-toggle-chip__check')).toBeNull();

    const balconyChip = chipOf(balcony);
    await settled();
    const before = box(balconyChip).width;
    const edge = document.elementFromPoint(box(balconyChip).left + 3, box(balconyChip).top + 20);
    await expect(edge).toBe(balcony);
    await userEvent.click(canvas.getByText('Balcony'));
    await expectOn(balcony);
    await expect(box(balconyChip).width).toBeCloseTo(before, 0);
    await userEvent.click(balcony);
    await expectOff(balcony);
    await userEvent.click(balconyChip);
    await expectOn(balcony);

    await userEvent.click(add);
    await expect(addRoom).toHaveBeenCalledTimes(1);
    await expect(canvas.getAllByRole('checkbox', { checked: true })).toHaveLength(5);

    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(submitted).toHaveBeenCalledWith(['bath', 'living', 'balcony', 'errands', 'flat']);
  },
};

function TheirPoints() {
  const [points, setPoints] = useState<number | null>(25);
  return (
    <div style={stack}>
      <NumberStepper
        label="Their points"
        decrementLabel="One point fewer"
        incrementLabel="One point more"
        value={points}
        onValueChange={setPoints}
        min={0}
        max={40}
      />
      <ChipGroup aria-label="Quick values">
        {quickValues.map((value) => (
          <ToggleChip
            key={value}
            type="radio"
            name="quick"
            value={value}
            checked={points === value}
            onChange={() => setPoints(value)}
          >
            {value}
          </ToggleChip>
        ))}
      </ChipGroup>
    </div>
  );
}

export const QuickValues: Story = {
  render: () => <TheirPoints />,
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('group', { name: 'Quick values' });
    await expect(group.querySelector('legend')).toBeNull();
    const choices = canvas.getAllByRole('radio');
    await expect(choices).toHaveLength(8);
    const points = canvas.getByRole('textbox', { name: 'Their points' });
    const radio = (name: string) => canvas.getByRole('radio', { name });
    await expect(radio('25')).toHaveAttribute('type', 'radio');
    await expectOn(radio('25'));
    await expectOff(radio('20'));
    await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1);

    const twenty = chipOf(radio('20'));
    await userEvent.click(canvas.getByText('15'));
    await expectOn(radio('15'));
    await expectOff(radio('25'));
    await expect(points).toHaveValue('15');

    radio('15').focus();
    await userEvent.keyboard('{ArrowRight}');
    await expectOn(radio('20'));
    await expect(radio('20')).toHaveFocus();
    await expect(points).toHaveValue('20');
    const check = one(twenty, '.ds-toggle-chip__check');
    const label = one(twenty, '.ds-chip__label');
    await expect(box(check).left).toBeCloseTo(box(twenty).left + 13, 0);
    await expect(box(label).left).toBeCloseTo(box(check).right + 8, 0);
    await expect(box(twenty).right).toBeCloseTo(box(label).right + 13, 0);
    await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);

    await userEvent.click(canvas.getByRole('button', { name: 'One point more' }));
    await expect(points).toHaveValue('21');
    await settled();
    await expect(canvas.queryAllByRole('radio', { checked: true })).toHaveLength(0);
    await expectOff(radio('20'));
  },
};

export const PlayTheSameFourAgain: Story = {
  render: () => (
    <Card label={<span id="again">Play the same four again</span>}>
      <ChipGroup aria-labelledby="again">
        <Chip
          onClick={playAgain}
          lead={
            <AvatarGroup label="Marta and Ana">
              <Avatar name="Marta" size="sm" />
              <Avatar name="Ana" size="sm" />
            </AvatarGroup>
          }
        >
          Marta and Ana v Iker and Javi
        </Chip>
        <Chip
          lead={
            <AvatarGroup label="Bartolomé and Maximiliano">
              <Avatar name="Bartolomé" size="sm" />
              <Avatar name="Maximiliano" size="sm" />
            </AvatarGroup>
          }
        >
          Bartolomé and Maximiliano v Guillermina and Fernando
        </Chip>
      </ChipGroup>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    playAgain.mockClear();
    const group = canvas.getByRole('group', { name: 'Play the same four again' });
    const first = canvas.getByRole('button', { name: 'Marta and Ana v Iker and Javi' });
    const long = canvas.getByRole('button', {
      name: 'Bartolomé and Maximiliano v Guillermina and Fernando',
    });
    await expect(canvas.queryByRole('img')).toBeNull();
    await expectChipSize(first);
    await expectChipSize(long);

    const pair = one(first, '.ds-avatar-group');
    await expect(box(pair).left).toBeCloseTo(box(first).left + 8, 0);
    await expect(box(pair).top).toBeCloseTo(box(first).top + 8, 0);
    const label = one(long, '.ds-chip__label');
    await settled();
    await expect(box(long).right).toBeLessThanOrEqual(box(group).right + 0.5);
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    await expect(getComputedStyle(label).textOverflow).toBe('ellipsis');

    await userEvent.tab();
    await expect(first).toHaveFocus();
    await expect(getComputedStyle(first).outlineStyle).toBe('solid');
    await expect(getComputedStyle(first).outlineColor).toBe(tokenColour('--ds-color-focus-ring'));
    await userEvent.keyboard('{Enter}');
    await userEvent.click(first);
    await expect(playAgain).toHaveBeenCalledTimes(2);
  },
};

export const Disabled: Story = {
  render: () => (
    <ChipGroup label="Rooms" disabled>
      <ToggleChip name="rooms" value="kitchen" defaultChecked lead={<Icon name="house" />}>
        Kitchen
      </ToggleChip>
      <ToggleChip name="rooms" value="balcony" lead={<Icon name="house" />}>
        Balcony
      </ToggleChip>
      <Chip lead={<Icon name="plus" />} onClick={addRoom}>
        Add a room
      </Chip>
    </ChipGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    addRoom.mockClear();
    const kitchen = canvas.getByRole('checkbox', { name: 'Kitchen' });
    const balcony = canvas.getByRole('checkbox', { name: 'Balcony' });
    const add = canvas.getByRole('button', { name: 'Add a room' });
    await expect(kitchen).toBeDisabled();
    await expect(balcony).toBeDisabled();
    await expect(add).toBeDisabled();
    await userEvent.click(chipOf(kitchen));
    await userEvent.click(chipOf(balcony));
    await userEvent.click(add);
    await settled();
    await expect(kitchen).toBeChecked();
    await expect(balcony).not.toBeChecked();
    await expect(addRoom).not.toHaveBeenCalled();

    const disabled = tokenColour('--ds-color-fg-disabled');
    const subtle = tokenColour('--ds-color-border-subtle');
    await expect(getComputedStyle(kitchen).backgroundColor).toBe(
      tokenColour('--ds-color-bg-disabled')
    );
    await expect(shown(one(chipOf(kitchen), '.ds-toggle-chip__check'))).toBe(true);
    for (const control of [kitchen, balcony]) {
      await expect(getComputedStyle(control).borderTopColor).toBe(subtle);
      await expect(getComputedStyle(control).cursor).toBe('not-allowed');
      const label = one(chipOf(control), '.ds-chip__label');
      await expect(getComputedStyle(label).color).toBe(disabled);
      await expect(getComputedStyle(label).cursor).toBe('not-allowed');
    }
    await expect(getComputedStyle(add).borderTopColor).toBe(subtle);
    await expect(getComputedStyle(add).color).toBe(disabled);
    await expect(getComputedStyle(add).cursor).toBe('not-allowed');
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders chips on the server.</p>,
  play: async () => {
    const markup = renderToStaticMarkup(
      <ChipGroup label="Rooms" className="mine">
        <ToggleChip name="rooms" value="kitchen" defaultChecked lead={<Icon name="house" />}>
          Kitchen
        </ToggleChip>
        <ToggleChip type="radio" name="quick" value="25" className="mine">
          25
        </ToggleChip>
        <Chip className="mine" lead={false}>
          Add a room
        </Chip>
      </ChipGroup>
    );
    await expect(markup).not.toContain('style=');
    await expect(markup).toBe(
      `<fieldset class="ds-chip-group mine"><legend class="ds-chip-group__label">Rooms</legend><div class="ds-chip-group__chips"><label class="ds-chip ds-toggle-chip"><input type="checkbox" class="ds-toggle-chip__input" name="rooms" checked="" value="kitchen"/><span class="ds-toggle-chip__check" aria-hidden="true">${renderToStaticMarkup(<Icon name="check" />)}</span><span class="ds-chip__lead" aria-hidden="true">${renderToStaticMarkup(<Icon name="house" />)}</span><span class="ds-chip__label">Kitchen</span></label><label class="ds-chip ds-toggle-chip mine"><input type="radio" class="ds-toggle-chip__input" name="quick" value="25"/><span class="ds-toggle-chip__check" aria-hidden="true">${renderToStaticMarkup(<Icon name="check" />)}</span><span class="ds-chip__label">25</span></label><button type="button" class="ds-chip mine"><span class="ds-chip__label">Add a room</span></button></div></fieldset>`
    );
    await expect(
      renderToStaticMarkup(
        <ChipGroup aria-label="Quick values">
          <Chip type="submit" name="again" value="1">
            Marta and Ana v Iker and Javi
          </Chip>
        </ChipGroup>
      )
    ).toBe(
      '<fieldset aria-label="Quick values" class="ds-chip-group"><div class="ds-chip-group__chips"><button value="1" type="submit" class="ds-chip" name="again"><span class="ds-chip__label">Marta and Ana v Iker and Javi</span></button></div></fieldset>'
    );
  },
};
