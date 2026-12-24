import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { LinkButton } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { DescriptionItem, DescriptionList } from '../description-list/description-list.tsx';
import { EntryItem, EntryList } from '../entry-list/entry-list.tsx';
import { PageHeader, PageSection } from '../page/page.tsx';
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
