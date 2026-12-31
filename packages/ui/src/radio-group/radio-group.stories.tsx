import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, fn, waitFor } from 'storybook/test';
import { contrast, seenWhen } from '../../.storybook/looks.ts';
import { Avatar } from '../avatar/avatar.tsx';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Icon, type IconName } from '../icon/icon.tsx';
import { List } from '../list/list.tsx';
import { RadioCard } from './radio-card.tsx';
import { RadioGroup, RadioRow } from './radio-group.tsx';

const submitted = fn();
const handedOver = fn();

const kinds: { value: string; label: string; icon: IconName }[] = [
  { value: 'couple', label: 'Couple', icon: 'heart' },
  { value: 'share', label: 'Flat share', icon: 'building' },
  { value: 'family', label: 'Family', icon: 'users' },
  { value: 'coliving', label: 'Co-living', icon: 'hotel' },
  { value: 'other', label: 'Other', icon: 'house-plus' },
];

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
};

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  args: { label: 'What kind of home?', columns: 2, children: null },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <form
      aria-label="Make a home"
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        submitted(new FormData(event.currentTarget).get('kind'));
      }}
    >
      <RadioGroup {...args}>
        {kinds.map((kind) => (
          <RadioCard
            key={kind.value}
            name="kind"
            value={kind.value}
            defaultChecked={kind.value === 'share'}
            lead={<Icon name={kind.icon} />}
          >
            {kind.label}
          </RadioCard>
        ))}
      </RadioGroup>
      <Button type="submit">Continue</Button>
    </form>
  ),
} satisfies Meta<typeof RadioGroup>;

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

function tokenColour(token: string): string {
  return tokenValue('color', token);
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function cardOf(control: HTMLElement): HTMLElement {
  const card = control.closest<HTMLElement>('.ds-radio-card');
  if (!card) throw new Error('The control is not in a card');
  return card;
}

function rowOf(control: HTMLElement): HTMLElement {
  const row = control.closest<HTMLElement>('.ds-radio-row');
  if (!row) throw new Error('The control is not in a row');
  return row;
}

async function settled() {
  await document.fonts.ready;
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function expectCard(control: HTMLElement) {
  const card = cardOf(control);
  const frame = one(card, '.ds-radio-card__box');
  await expect(box(card).height).toBe(48);
  await expect(box(frame).width).toBe(box(card).width);
  await expect(box(frame).height).toBe(box(card).height);
  await expect(getComputedStyle(frame).borderTopLeftRadius).toBe(
    tokenValue('border-top-left-radius', '--ds-radius-card')
  );
  await expect(box(control).width).toBe(20);
  await expect(box(control).right).toBeCloseTo(box(card).right - 12, 0);
  await expect(box(control).top + 10).toBeCloseTo(box(card).top + 24, 0);
  const title = one(card, '.ds-radio-card__title');
  await expect(box(title).right).toBeCloseTo(box(control).left - 8, 0);
  const lead = card.querySelector<HTMLElement>('.ds-radio-card__lead');
  if (lead) {
    await expect(box(lead).left).toBeCloseTo(box(card).left + 12, 0);
    await expect(box(title).left).toBeCloseTo(box(lead).right + 8, 0);
  }
}

async function expectChosen(control: HTMLElement) {
  await settled();
  await expect(control).toBeChecked();
  await expectCard(control);
  const card = cardOf(control);
  const frame = getComputedStyle(one(card, '.ds-radio-card__box'));
  await expect(frame.backgroundColor).toBe(tokenColour('--ds-color-accent-soft'));
  await expect(frame.borderTopColor).toBe(tokenColour('--ds-color-accent-border-strong'));
  const text = tokenColour('--ds-color-accent-text');
  await expect(getComputedStyle(one(card, '.ds-radio-card__title')).color).toBe(text);
  await expect(getComputedStyle(one(card, '.ds-radio-card__lead')).color).toBe(text);
}

async function expectNotChosen(control: HTMLElement) {
  await settled();
  await expect(control).not.toBeChecked();
  await expectCard(control);
  const card = cardOf(control);
  const frame = getComputedStyle(one(card, '.ds-radio-card__box'));
  await expect(frame.backgroundColor).toBe(tokenColour('--ds-color-bg-raised'));
  await expect(frame.borderTopColor).toBe(tokenColour('--ds-color-border-subtle'));
  const text = tokenColour('--ds-color-fg-default');
  await expect(getComputedStyle(one(card, '.ds-radio-card__title')).color).toBe(text);
  await expect(getComputedStyle(one(card, '.ds-radio-card__lead')).color).toBe(text);
}

async function expectRingOnCard(control: HTMLElement) {
  await expect(control).toHaveFocus();
  await expect(getComputedStyle(control).outlineStyle).toBe('none');
  const frame = getComputedStyle(one(cardOf(control), '.ds-radio-card__box'));
  await expect(frame.outlineStyle).toBe('solid');
  await expect(frame.outlineWidth).toBe('2px');
  await expect(frame.outlineOffset).toBe('2px');
  await expect(frame.outlineColor).toBe(tokenColour('--ds-color-focus-ring'));
}

export const KindOfHome: Story = {
  play: async ({ canvas, userEvent }) => {
    submitted.mockClear();
    const group = canvas.getByRole('group', { name: 'What kind of home?' });
    const radio = (name: string) => canvas.getByRole('radio', { name });
    await expect(canvas.getAllByRole('radio')).toHaveLength(5);
    await expect(radio('Flat share')).toHaveAttribute('name', 'kind');
    await expect(radio('Flat share')).toHaveAttribute('value', 'share');
    await expect(cardOf(radio('Flat share')).tagName).toBe('LABEL');
    await expect(getComputedStyle(radio('Flat share')).accentColor).toBe(
      tokenColour('--ds-color-accent-solid')
    );

    await userEvent.tab();
    await expectRingOnCard(radio('Flat share'));
    await userEvent.keyboard('{ArrowRight}');
    await expect(radio('Family')).toBeChecked();
    await expectRingOnCard(radio('Family'));
    await expectChosen(radio('Family'));
    await expectNotChosen(radio('Flat share'));

    const legend = one(group, '.ds-radio-group__label');
    await expect(getComputedStyle(group).display).toBe('flow-root');
    await expect(getComputedStyle(legend).cssFloat).toBe('inline-start');
    await expect(box(legend).width).toBe(box(group).width);
    const couple = cardOf(radio('Couple'));
    const share = cardOf(radio('Flat share'));
    const family = cardOf(radio('Family'));
    await expect(box(couple).top).toBeCloseTo(box(legend).bottom + 4, 0);
    await expect(box(share).top).toBeCloseTo(box(couple).top, 0);
    await expect(box(share).left).toBeCloseTo(box(couple).right + 8, 0);
    await expect(box(share).width).toBeCloseTo(box(couple).width, 0);
    await expect(box(share).right).toBeCloseTo(box(group).right, 0);
    await expect(box(family).top).toBeCloseTo(box(couple).bottom + 8, 0);
    await expect(box(family).left).toBeCloseTo(box(couple).left, 0);
    for (const name of ['Couple', 'Co-living', 'Other']) await expectNotChosen(radio(name));

    const edge = document.elementFromPoint(box(couple).left + 3, box(couple).top + 3);
    await expect(edge).toBe(couple);
    await userEvent.click(canvas.getByText('Couple'));
    await expectChosen(radio('Couple'));
    await expectNotChosen(radio('Family'));
    await userEvent.click(cardOf(radio('Other')));
    await expectChosen(radio('Other'));
    await userEvent.click(radio('Co-living'));
    await expectChosen(radio('Co-living'));
    await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1);

    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    await expect(submitted).toHaveBeenCalledWith('coliving');
  },
};

const rules: { value: string; title: string; detail: string }[] = [
  { value: 'exact', title: 'Exact score', detail: '3 points for the score, 1 for the winner' },
  { value: 'winner', title: 'Winner only', detail: '1 point for the winner or the draw' },
  {
    value: 'own',
    title: 'Our own points',
    detail:
      'You say what each guess is worth: the winner, the score, the goals of each team and the winner on penalties',
  },
];

export const WithADetail: Story = {
  render: () => (
    <RadioGroup label="How are points given?">
      {rules.map(({ value, title, detail }) => (
        <RadioCard
          key={value}
          name="rules"
          value={value}
          defaultChecked={value === 'exact'}
          lead={value === 'own' ? <Icon name="settings" /> : null}
          detail={detail}
        >
          {title}
        </RadioCard>
      ))}
    </RadioGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    await settled();
    const muted = tokenColour('--ds-color-fg-muted');
    const parts = (control: HTMLElement) => {
      const card = cardOf(control);
      return {
        card,
        title: one(card, '.ds-radio-card__title'),
        detail: one(card, '.ds-radio-card__detail'),
      };
    };
    for (const { title: name, detail: line } of rules) {
      const control = canvas.getByRole('radio', { name });
      await expect(control).toHaveAccessibleDescription(line);
      const { card, title, detail } = parts(control);
      await expect(detail).toHaveTextContent(line);
      await expect(box(detail).left).toBe(box(title).left);
      await expect(box(detail).right).toBeLessThanOrEqual(box(control).left - 8);
      await expect(box(detail).top).toBeCloseTo(box(title).bottom, 0);
      await expect(box(card).bottom - box(detail).bottom).toBeCloseTo(
        box(title).top - box(card).top,
        0
      );
      await expect(box(control).top + 10).toBeCloseTo(box(card).top + box(card).height / 2, 0);
      const style = getComputedStyle(detail);
      await expect(style.color).toBe(muted);
      await expect(style.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
      await expect(style.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-regular'));
    }
    const exact = canvas.getByRole('radio', { name: 'Exact score' });
    const winner = canvas.getByRole('radio', { name: 'Winner only' });
    const own = parts(canvas.getByRole('radio', { name: 'Our own points' }));
    await expect(box(own.detail).height).toBeGreaterThan(box(parts(exact).detail).height * 1.5);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);

    await userEvent.click(parts(winner).detail);
    await settled();
    await expect(winner).toBeChecked();
    await expect(exact).not.toBeChecked();
    await expect(getComputedStyle(parts(winner).title).color).toBe(
      tokenColour('--ds-color-accent-text')
    );
    await expect(getComputedStyle(parts(exact).title).color).toBe(
      tokenColour('--ds-color-fg-default')
    );
    for (const control of [winner, exact]) {
      const { card, detail } = parts(control);
      const plate = one(card, '.ds-radio-card__box');
      const readable = () =>
        contrast(getComputedStyle(detail).color, getComputedStyle(plate).backgroundColor);
      await expect(getComputedStyle(detail).color).toBe(muted);
      await expect(readable()).toBeGreaterThanOrEqual(4.5);
      await expect(seenWhen('under a mouse', card, readable)).toBeGreaterThanOrEqual(4.5);
    }
  },
};

export const HandOver: Story = {
  render: () => (
    <form
      aria-label="Hand over"
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        handedOver(new FormData(event.currentTarget).get('to'));
      }}
    >
      <RadioGroup aria-label="To">
        <Card>
          <List>
            <RadioRow
              name="to"
              value="ben"
              title="Ben"
              lead={<Avatar name="Ben" />}
              defaultChecked
            />
            <RadioRow name="to" value="lucia" title="Lucía" lead={<Avatar name="Lucía" />} />
          </List>
        </Card>
      </RadioGroup>
      <Button type="submit">Ask them</Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    handedOver.mockClear();
    const group = canvas.getByRole('group', { name: 'To' });
    await expect(group.querySelector('legend')).toBeNull();
    const ben = canvas.getByRole('radio', { name: 'Ben' });
    const lucia = canvas.getByRole('radio', { name: 'Lucía' });
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(ben).toBeChecked();
    await expect(lucia).not.toBeChecked();
    await expect(rowOf(ben).tagName).toBe('LABEL');

    await userEvent.tab();
    await expect(ben).toHaveFocus();
    const ring = getComputedStyle(ben);
    await expect(ring.outlineStyle).toBe('solid');
    await expect(ring.outlineOffset).toBe('2px');
    await expect(ring.outlineColor).toBe(tokenColour('--ds-color-focus-ring'));
    await userEvent.keyboard('{ArrowDown}');
    await expect(lucia).toBeChecked();
    await expect(lucia).toHaveFocus();
    await expect(ben).not.toBeChecked();

    const card = one(group, '.ds-card');
    await settled();
    for (const control of [ben, lucia]) {
      const row = rowOf(control);
      await expect(box(row).height).toBe(48);
      await expect(box(row).width).toBeCloseTo(box(card).width - 2, 0);
      await expect(box(control).width).toBe(20);
      await expect(box(control).left).toBeCloseTo(box(row).left + 16, 0);
      await expect(getComputedStyle(control).accentColor).toBe(
        tokenColour('--ds-color-accent-solid')
      );
      const avatar = one(row, '.ds-avatar');
      await expect(box(avatar).left).toBeCloseTo(box(control).right + 12, 0);
      await expect(box(one(row, '.ds-list-row__title')).left).toBeCloseTo(
        box(avatar).right + 12,
        0
      );
      await expect(getComputedStyle(row).cursor).toBe('pointer');
    }
    await expect(box(rowOf(lucia)).top).toBeCloseTo(box(rowOf(ben)).bottom + 1, 0);

    await userEvent.click(canvas.getByText('Ben'));
    await expect(ben).toBeChecked();
    await userEvent.click(rowOf(lucia));
    await expect(lucia).toBeChecked();
    await expect(ben).not.toBeChecked();

    await userEvent.click(canvas.getByRole('button', { name: 'Ask them' }));
    await expect(handedOver).toHaveBeenCalledWith('lucia');
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={stack}>
      <RadioGroup label="What kind of home?" columns={2} disabled>
        <RadioCard name="kind" value="couple" lead={<Icon name="heart" />}>
          Couple
        </RadioCard>
        <RadioCard
          name="kind"
          value="share"
          defaultChecked
          lead={<Icon name="building" />}
          detail="Friends or strangers"
        >
          Flat share
        </RadioCard>
      </RadioGroup>
      <RadioGroup aria-label="To">
        <Card>
          <List>
            <RadioRow
              name="to"
              value="ben"
              title="Ben"
              lead={<Avatar name="Ben" />}
              defaultChecked
            />
            <RadioRow
              name="to"
              value="lucia"
              title="Lucía"
              lead={<Avatar name="Lucía" />}
              disabled
            />
          </List>
        </Card>
      </RadioGroup>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const couple = canvas.getByRole('radio', { name: 'Couple' });
    const share = canvas.getByRole('radio', { name: 'Flat share' });
    const ben = canvas.getByRole('radio', { name: 'Ben' });
    const lucia = canvas.getByRole('radio', { name: 'Lucía' });
    await expect(couple).toBeDisabled();
    await expect(share).toBeDisabled();
    await expect(ben).toBeEnabled();
    await expect(lucia).toBeDisabled();
    await userEvent.click(cardOf(couple));
    await userEvent.click(canvas.getByText('Lucía'));
    await settled();
    await expect(share).toBeChecked();
    await expect(couple).not.toBeChecked();
    await expect(ben).toBeChecked();
    await expect(lucia).not.toBeChecked();

    const disabled = tokenColour('--ds-color-fg-disabled');
    for (const control of [couple, share]) {
      const card = cardOf(control);
      const frame = getComputedStyle(one(card, '.ds-radio-card__box'));
      await expect(frame.backgroundColor).toBe(tokenColour('--ds-color-bg-disabled'));
      await expect(frame.borderTopColor).toBe(tokenColour('--ds-color-border-subtle'));
      await expect(getComputedStyle(control).cursor).toBe('not-allowed');
      const title = getComputedStyle(one(card, '.ds-radio-card__title'));
      await expect(title.color).toBe(disabled);
      const detail = card.querySelector('.ds-radio-card__detail');
      if (detail) await expect(getComputedStyle(detail).color).toBe(disabled);
      await expect(title.cursor).toBe('not-allowed');
      await expect(getComputedStyle(one(card, '.ds-radio-card__lead')).color).toBe(disabled);
    }
    await expect(getComputedStyle(lucia).cursor).toBe('not-allowed');
    await expect(getComputedStyle(rowOf(lucia)).color).toBe(disabled);
    await expect(getComputedStyle(rowOf(lucia)).cursor).toBe('not-allowed');
    await expect(getComputedStyle(rowOf(ben)).color).toBe(tokenColour('--ds-color-fg-default'));
  },
};

const tipos: { value: string; label: string; icon: IconName }[] = [
  { value: 'couple', label: 'Pareja', icon: 'heart' },
  { value: 'share', label: 'Piso compartido', icon: 'building' },
  { value: 'family', label: 'Familia', icon: 'users' },
  { value: 'coliving', label: 'Co-living', icon: 'hotel' },
  { value: 'other', label: 'Otra', icon: 'house-plus' },
];

export const InSpanish: Story = {
  render: () => (
    <div style={stack}>
      <RadioGroup label="¿Qué tipo de hogar?" columns={2}>
        {tipos.map((tipo) => (
          <RadioCard
            key={tipo.value}
            name="tipo"
            value={tipo.value}
            lead={<Icon name={tipo.icon} />}
          >
            {tipo.label}
          </RadioCard>
        ))}
      </RadioGroup>
      <RadioGroup aria-label="A quién">
        <Card>
          <List>
            <RadioRow
              name="a"
              value="bartolome"
              title="Bartolomé Fernández-Castellanos de la Vega"
              lead={<Avatar name="Bartolomé Fernández" />}
            />
          </List>
        </Card>
      </RadioGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    await settled();
    const cards = Array.from(
      canvas.getByRole('group', { name: '¿Qué tipo de hogar?' }).querySelectorAll('label')
    );
    await expect(cards).toHaveLength(5);
    for (const card of cards) {
      const title = one(card, '.ds-radio-card__title');
      await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
      const control = one(card, 'input');
      await expect(box(control).top + 10).toBeCloseTo(box(card).top + box(card).height / 2, 0);
      await expect(box(control).right).toBeCloseTo(box(card).right - 12, 0);
    }
    const pareja = cardOf(canvas.getByRole('radio', { name: 'Pareja' }));
    const piso = cardOf(canvas.getByRole('radio', { name: 'Piso compartido' }));
    await expect(box(piso).height).toBeGreaterThan(48);
    await expect(box(pareja).height).toBeCloseTo(box(piso).height, 0);
    await expect(box(one(pareja, '.ds-radio-card__box')).height).toBeCloseTo(box(piso).height, 0);

    const bartolome = canvas.getByRole('radio', {
      name: 'Bartolomé Fernández-Castellanos de la Vega',
    });
    const row = rowOf(bartolome);
    const title = one(row, '.ds-list-row__title');
    await expect(box(row).height).toBeGreaterThan(48);
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    await expect(box(bartolome).top + 10).toBeCloseTo(box(row).top + box(row).height / 2, 0);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders radio groups on the server.</p>,
  play: async () => {
    const building = renderToStaticMarkup(<Icon name="building" />);
    const user = renderToStaticMarkup(<Icon name="circle-user" />);
    const cards = renderToStaticMarkup(
      <RadioGroup label="What kind of home?" columns={2} className="mine">
        <RadioCard name="kind" value="share" defaultChecked lead={<Icon name="building" />}>
          Flat share
        </RadioCard>
        <RadioCard name="kind" value="other" className="mine" lead={false}>
          Other
        </RadioCard>
        <RadioCard name="kind" value="family" detail="Everyone under one roof">
          Family
        </RadioCard>
      </RadioGroup>
    );
    await expect(cards).not.toContain('style=');
    await expect(cards.replaceAll(/_R_\w+_/g, 'id')).toBe(
      `<fieldset class="ds-radio-group mine"><legend class="ds-radio-group__label">What kind of home?</legend><div class="ds-radio-group__options" data-columns="2"><label class="ds-radio-card"><input type="radio" class="ds-radio-card__input" name="kind" checked="" value="share"/><span class="ds-radio-card__box"></span><span class="ds-radio-card__lead" aria-hidden="true">${building}</span><span class="ds-radio-card__text"><span class="ds-radio-card__title">Flat share</span></span></label><label class="ds-radio-card mine"><input type="radio" class="ds-radio-card__input" name="kind" value="other"/><span class="ds-radio-card__box"></span><span class="ds-radio-card__text"><span class="ds-radio-card__title">Other</span></span></label><label class="ds-radio-card"><input type="radio" class="ds-radio-card__input" aria-labelledby="id-title" aria-describedby="id-detail" name="kind" value="family"/><span class="ds-radio-card__box"></span><span class="ds-radio-card__text"><span class="ds-radio-card__title" id="id-title">Family</span><span class="ds-radio-card__detail" id="id-detail">Everyone under one roof</span></span></label></div></fieldset>`
    );
    const ownWords = renderToStaticMarkup(
      <RadioCard
        name="kind"
        value="share"
        aria-label="Flat share, for friends"
        aria-describedby="hint"
        detail="Friends or strangers"
      >
        Flat share
      </RadioCard>
    );
    await expect(ownWords).toContain('aria-label="Flat share, for friends"');
    await expect(ownWords).not.toContain('aria-labelledby');
    await expect(ownWords).toMatch(/aria-describedby="hint _R_\w+_-detail"/);
    const rows = renderToStaticMarkup(
      <RadioGroup aria-label="To">
        <List>
          <RadioRow name="to" value="ben" title="Ben" lead={<Icon name="circle-user" />} />
          <RadioRow name="to" value="lucia" title="Lucía" className="mine" />
        </List>
      </RadioGroup>
    );
    await expect(rows).not.toContain('style=');
    await expect(rows).toBe(
      `<fieldset aria-label="To" class="ds-radio-group"><div class="ds-radio-group__options" data-columns="1"><ul class="ds-list"><li class="ds-list__item"><label class="ds-list-row ds-radio-row"><input type="radio" class="ds-radio-row__input" name="to" value="ben"/><span class="ds-list-row__lead" aria-hidden="true">${user}</span><span class="ds-list-row__text"><span class="ds-list-row__title">Ben</span></span></label></li><li class="ds-list__item"><label class="ds-list-row ds-radio-row mine"><input type="radio" class="ds-radio-row__input" name="to" value="lucia"/><span class="ds-list-row__text"><span class="ds-list-row__title">Lucía</span></span></label></li></ul></div></fieldset>`
    );
  },
};
