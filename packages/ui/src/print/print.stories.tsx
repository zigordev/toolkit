import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { LinkButton } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { DescriptionItem, DescriptionList } from '../description-list/description-list.tsx';
import { EntryItem, EntryList } from '../entry-list/entry-list.tsx';
import { FlowMap, type FlowMapProps } from '../flow-map/flow-map.tsx';
import { LayerStack } from '../layer-stack/layer-stack.tsx';
import { OpenLayer } from '../open-layer/open-layer.tsx';
import { PageHeader } from '../page/page.tsx';
import { PageSection } from '../page/page-section.tsx';
import { Pager } from '../pager/pager.tsx';
import { Tile, Tiles } from '../tile/tile.tsx';
import { Timeline, TimelineItem } from '../timeline/timeline.tsx';

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function rootValue(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function printRules(): CSSMediaRule[] {
  const found: CSSMediaRule[] = [];
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText === 'print') found.push(rule);
      else if (rule instanceof CSSGroupingRule) walk(rule.cssRules);
    }
  };
  for (const sheet of document.styleSheets) walk(sheet.cssRules);
  return found;
}

async function whilePrinting(check: () => Promise<void>) {
  const rules = printRules();
  await expect(rules.length).toBeGreaterThanOrEqual(2);
  for (const rule of rules) rule.media.mediaText = 'all';
  try {
    await check();
  } finally {
    for (const rule of rules) rule.media.mediaText = 'print';
  }
}

const transparent = 'rgba(0, 0, 0, 0)';

function Page() {
  return (
    <AppShell
      skipLinkLabel="Skip to the content"
      topBar={<TopBar start={<strong>Ada Lovelace</strong>} />}
      nav={
        <nav aria-label="Parts">
          <a href="#work">Work</a>
        </nav>
      }
    >
      <PageHeader title="Ada Lovelace" />
      <Card label="Project" title="Notes on the engine">
        <Tiles>
          <Tile label="Notes" value="7" />
          <Tile label="Pages" value="65" />
        </Tiles>
      </Card>
      <DescriptionList>
        <DescriptionItem label="Role" value="Product engineer" />
        <DescriptionItem label="Place" value="London" />
      </DescriptionList>
      <PageSection title="Work">
        <Timeline>
          <TimelineItem
            dates="1842 to 1843"
            title="Translator"
            place="Taylor's Scientific Memoirs"
          />
        </Timeline>
        <EntryList>
          <EntryItem title="The Analytical Engine" />
        </EntryList>
      </PageSection>
      <LinkButton href="#contact">Get in touch</LinkButton>
    </AppShell>
  );
}

const engine = {
  label: 'Show me',
  pieces: [
    { id: 'cards', icon: 'scroll-text', name: 'Cards' },
    { id: 'mill', icon: 'workflow', name: 'Mill' },
    { id: 'printer', icon: 'notebook-pen', name: 'Printer' },
  ],
  places: [{ id: 'engine', name: 'Engine', pieces: ['cards', 'mill', 'printer'] }],
  flows: [
    {
      id: 'sum',
      label: 'A sum',
      title: 'How a sum is made',
      text: 'The cards say what to do.',
      steps: [
        { piece: 'cards', text: 'Name the numbers.' },
        { piece: 'mill', text: 'Adds them.' },
      ],
    },
    {
      id: 'result',
      label: 'A result',
      title: 'How a result comes back',
      text: 'Nobody copies it by hand.',
      steps: [
        { piece: 'mill', text: 'Hands it over.' },
        { piece: 'printer', text: 'Puts it on paper.' },
      ],
    },
  ],
} satisfies Omit<FlowMapProps, 'wide' | 'narrow'>;

function Engine() {
  return (
    <FlowMap {...engine} wide={['cards mill printer . . .']} narrow={['cards mill printer']} />
  );
}

function EngineInLayers({ width }: { readonly width: string }) {
  return (
    <div style={{ inlineSize: width }}>
      <LayerStack
        label="Parts"
        layers={[
          { id: 'engine', name: 'Engine', note: 'Brass and steel', href: '#engine' },
          { id: 'notes', name: 'Notes', note: 'Paper', href: '#notes' },
        ]}
        chosen="engine"
        onChoose={() => undefined}
      />
      <OpenLayer {...engine} rows={['cards mill printer . . .']}>
        <h1>Engine</h1>
      </OpenLayer>
    </div>
  );
}

const meta = {
  title: 'Utilities/Print',
  render: () => <Page />,
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'computer', isRotated: false } },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Printed: Story = {
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(one(canvasElement, '.ds-button')).display).not.toBe('none');

    await whilePrinting(async () => {
      for (const selector of [
        '.ds-skip-link',
        '.ds-app-shell__top',
        '.ds-app-shell__nav',
        '.ds-button',
      ]) {
        await expect(getComputedStyle(one(canvasElement, selector)).display).toBe('none');
      }
      await expect(getComputedStyle(one(canvasElement, '.ds-app-shell')).display).toBe('block');

      for (const selector of ['.ds-card', '.ds-tile']) {
        const surface = getComputedStyle(one(canvasElement, selector));
        await expect(surface.backgroundColor).toBe(transparent);
        await expect(surface.borderTopColor).toBe(transparent);
        await expect(surface.breakInside).toBe('avoid');
      }
      for (const selector of ['.ds-description-list__item', '.ds-timeline__item', '.ds-entry']) {
        await expect(getComputedStyle(one(canvasElement, selector)).breakInside).toBe('avoid');
      }
      await expect(getComputedStyle(one(canvasElement, 'h1')).breakAfter).toBe('avoid');

      await expect(getComputedStyle(document.documentElement).colorScheme).toBe('light');
      await expect(rootValue('--ds-color-scale-neutral-1')).toBe(
        rootValue('--ds-color-palette-neutral-light-1')
      );
      await expect(rootValue('--ds-color-scale-accent-9')).toBe(
        rootValue('--ds-color-palette-accent-light-9')
      );
    });

    await expect(getComputedStyle(one(canvasElement, '.ds-button')).display).not.toBe('none');
  },
};

export const PrintedPager: Story = {
  render: () => (
    <Pager
      label="Volumes"
      title={<h2>Volume 3</h2>}
      detail="8 notes, 1842 to 1843"
      previous={{ label: 'Volume 2', href: '#volume-2' }}
      next={{ label: 'Volume 4', href: '#volume-4' }}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const middle = (element: Element) => {
      const { left, width } = element.getBoundingClientRect();
      return left + width / 2;
    };
    const pager = one(canvasElement, '.ds-pager');
    const text = one(canvasElement, '.ds-pager__text');
    await whilePrinting(async () => {
      for (const side of pager.querySelectorAll('.ds-pager__side')) {
        await expect(getComputedStyle(side).display).toBe('none');
      }
      await expect(canvas.getByRole('heading', { name: 'Volume 3' })).toBeVisible();
      await expect(text.clientWidth).toBeGreaterThan(pager.clientWidth / 2);
      await expect(middle(text)).toBeCloseTo(middle(pager), 0);
    });
    await expect(canvas.getByRole('link', { name: 'Volume 2' })).toBeVisible();
    await expect(middle(text)).toBeCloseTo(middle(pager), 0);
  },
};

export const PrintedFlowMap: Story = {
  render: () => <Engine />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const style = (selector: string) => getComputedStyle(one(canvasElement, selector));
    const bounds = (text: string) => canvas.getByText(text).getBoundingClientRect();
    await userEvent.click(canvas.getByRole('button', { name: 'A result' }));
    await expect(canvas.getByText('How a sum is made')).not.toBeVisible();
    await expect(style('.ds-flow-map__line').animationName).toBe('ds-flow-map-draw');

    await whilePrinting(async () => {
      await expect(style('.ds-flow-map__choice').display).toBe('none');
      await expect(style('.ds-flow-map__flow[hidden]').display).toBe('block');
      const map = one(canvasElement, '.ds-flow-map__board[data-layout="wide"]');
      await expect(bounds('How a result comes back').top).toBeGreaterThan(
        map.getBoundingClientRect().bottom
      );
      await expect(bounds('How a sum is made').top).toBeGreaterThan(
        bounds('Puts it on paper.').bottom
      );

      for (const drawn of ['.ds-flow-map__line', '.ds-flow-map__head']) {
        await expect(style(drawn).animationName).toBe('none');
      }
      for (const whole of ['.ds-flow-map__board', '.ds-flow-map__step']) {
        await expect(style(whole).breakInside).toBe('avoid');
      }
      await expect(
        style('.ds-flow-map__step .ds-flow-map__number').getPropertyValue('print-color-adjust')
      ).toBe('exact');
    });

    await expect(style('.ds-flow-map__choice').display).toBe('flex');
  },
};

async function expectLayersOnPaper(canvasElement: HTMLElement) {
  const style = (selector: string) => getComputedStyle(one(canvasElement, selector));
  await expect(style('.ds-open-layer__choice').display).toBe('none');
  await expect(style('.ds-open-layer__drawing').display).toBe('none');
  const flows = [...canvasElement.querySelectorAll<HTMLElement>('.ds-open-layer__flow')];
  await expect(flows).toHaveLength(2);
  const [first, second] = flows.map((flow) => flow.getBoundingClientRect());
  if (!first || !second) throw new Error('The layer lacks a flow');
  await expect(first.height).toBeGreaterThan(0);
  await expect(second.top).toBeGreaterThan(first.bottom);
  const heading = one(canvasElement, '.ds-open-layer__heading').getBoundingClientRect();
  await expect(first.top - heading.bottom).toBeLessThan(40);
  await expect(
    one(canvasElement, '.ds-open-layer').getBoundingClientRect().bottom - second.bottom
  ).toBeLessThan(1);
  for (const drawn of ['.ds-layer-stack__layer', '.ds-open-layer__step']) {
    await expect(style(drawn).animationName).toBe('none');
  }
  for (const whole of ['.ds-layer-stack', '.ds-open-layer__says', '.ds-open-layer__step']) {
    await expect(style(whole).breakInside).toBe('avoid');
  }
}

export const PrintedLayers: Story = {
  render: () => <EngineInLayers width="45rem" />,
  play: async ({ canvasElement }) => {
    await expect(one(canvasElement, '.ds-open-layer__flow[hidden]')).not.toBeVisible();
    await whilePrinting(async () => {
      await expectLayersOnPaper(canvasElement);
      const plate = one(canvasElement, '.ds-open-layer__flow[hidden] .ds-open-layer__plate');
      await expect(plate.checkVisibility()).toBe(true);
      await expect(getComputedStyle(plate).getPropertyValue('print-color-adjust')).toBe('exact');
    });
    await expect(one(canvasElement, '.ds-open-layer__choice')).toBeVisible();
  },
};

export const PrintedLayersOnWidePaper: Story = {
  render: () => <EngineInLayers width="62rem" />,
  play: async ({ canvas, canvasElement }) => {
    const shown = () =>
      ['How a result comes back', 'Nobody copies it by hand.', 'Puts it on paper.'].filter(
        (words) => canvas.getByText(words).checkVisibility({ visibilityProperty: true })
      );
    await expect(one(canvasElement, '.ds-open-layer__drawing')).toBeVisible();
    await expect(shown()).toEqual([]);
    await whilePrinting(async () => {
      await expectLayersOnPaper(canvasElement);
      await expect(shown()).toHaveLength(3);
      await expect(one(canvasElement, '.ds-open-layer__says').clientWidth).toBe(
        one(canvasElement, '.ds-open-layer').clientWidth
      );
    });
    await expect(one(canvasElement, '.ds-open-layer__drawing')).toBeVisible();
  },
};
