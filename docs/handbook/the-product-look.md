# The product look

This page holds the look of every product's main content: the pages inside the navigation. The owner chose it on 2026-11-27, and [record 0068](../adr/0068-every-product-follows-one-look-for-its-main-content.md) keeps the decision. The pictures are the reference, and the patterns below say how to draw them with the design system's tokens.

## What it is

The look comes from the three mockups of the navigation plan, drawn in each product's colours. The owner said of them: "exactly the look I want to keep once we create the real products". The pictures show them in dark, the default mode. The same pages in light are linked under each picture.

![gpool on a phone and a tablet, in dark: tiles with points, position and picks left, and match cards with pills and a Pick button](images/product-look-gpool-dark.png)

gpool, pine and mint. In light: [gpool](images/product-look-gpool-light.png).

![trading-bot on a computer, in dark: breadcrumbs, a Live pill, three tiles and a run card with a Stop run button](images/product-look-trading-bot-dark.png)

trading-bot, plum and copper. In light: [trading-bot](images/product-look-trading-bot-light.png).

![The CV on a computer, in dark: links in the top bar, a muted label, a large statement and one button](images/product-look-cv-dark.png)

The CV, midnight and ink. The pictures still show its first accent, lavender, until pictures of the CV's own pages replace them. In light: [the CV](images/product-look-cv-light.png).

| Product     | What its main content shows                                                                                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| gpool       | A bold title, "Matchday 12". Three tiles: Points 117, Position 3rd, Picks left 2. The matches as cards: a muted time over the bold teams, and a pill or a small solid "Pick" button |
| trading-bot | Breadcrumbs with the current page in the default text colour, a "Live" pill, three tiles, and a card for the run with one solid "Stop run" button                                   |
| CV          | Links in the top bar with the language selector, a muted label, a large statement that wraps after about 22 characters, and one solid call to action                                |

## Why we have it

The owner judges the products by this look. Written down with its tokens, it is where every product's pages start, instead of a blank page.

Without it, each product would draw its pages anew, and they would drift apart, as the components would without the design system.

## How it works here

The look is quiet: surfaces barely lifted from the page, hairline borders, bold titles and numbers, small muted labels, and one solid action per view. It is made of the patterns below. The sizes are the real-size match of the mockups, which were drawn smaller inside device frames.

| Pattern          | What it looks like                                                                                                                                                                                                                 | Tokens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | In `@zigordev/ui`                         |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Page title       | The page's one heading, bold, at the top of its content, with muted lines above and under it. Each part below it starts with a smaller heading. On a site's inner page the title is larger, with an optional status pill beside it | Title `font-size-2xl`, `font-weight-bold`, `font-line-height-tight`. Lines `font-size-sm` in `color-fg-muted`. A part's heading `font-size-lg` and `font-weight-bold`, or over cards `font-size-sm`, `font-weight-semibold` and `color-fg-muted`. On a site's inner page, the title `font-size-3xl`, and `font-size-display-min` from 600 px, a part's heading `font-size-2xl`, the label `font-size-md`, and the intro `font-size-lg` at most `size-measure` wide                                                                                | `PageHeader`, `PageSection`               |
| Prose            | For long reading, such as a project's story: large text at a comfortable width, with section titles, lists and underlined links                                                                                                    | `font-size-lg` at `font-line-height-normal`, at most `size-measure` wide. Titles `font-size-xl` in `font-weight-bold`, `space-10` above. `space-4` between paragraphs and lists. Markers in `color-fg-muted`. Links in the text's colour, underlined with `font-underline-thickness` and `font-underline-offset`                                                                                                                                                                                                                                  | `Prose`                                   |
| Tile             | A small muted label over a bold number. Side by side in equal columns from 600 px wide, three in the pictures. On a phone, one above the other, or two to a row or all in one row when `layout` says so                            | Surface: `color-bg-raised`, a `border-width-hairline` border in `color-border-subtle`, `radius-card`. Padding `space-3` by `space-4`, `space-1` between label and number, `space-2` between tiles. Label `font-size-sm` in `color-fg-muted`. Number `font-size-lg`, `font-weight-bold`, tabular figures                                                                                                                                                                                                                                           | `Tiles`, `Tile`                           |
| Card with a row  | The tile's surface, with a muted label over one line: the bold name at the start, and a pill or one small button at the end                                                                                                        | The tile's tokens. The line is a flex row, spaced between, with `space-2` between its parts                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `Card`                                    |
| List rows        | Rows of one kind in a card, such as standings: a place number or a picture, the name over a muted line, and a number or a pill at the end                                                                                          | Rows at least `size-control-lg` high, padding `space-2` by `space-4`, `space-3` between parts, `color-border-subtle` hairlines between rows. Name `font-weight-semibold`, the line under it `font-size-sm` in `color-fg-muted`, the number `font-weight-bold`, tabular figures. The current row `color-accent-soft`                                                                                                                                                                                                                               | `List`, `ListRow`                         |
| Empty state      | A list or a card with nothing yet: a muted icon in a circle, a semibold title, a muted line and the action that adds the first entry, centred                                                                                      | Circle `size-control-lg`, `radius-full`, `color-bg-sunken`, icon `size-icon-lg` in `color-fg-muted`. Title `font-size-md`, `font-weight-semibold`. Line `font-size-sm` in `color-fg-muted`, within `size-measure`. `space-8` above and below, `space-2` between parts, `space-4` after the icon and before the action                                                                                                                                                                                                                             | `EmptyState`                              |
| Pill             | A small rounded label for a state: the accent's soft fill by default, success's for something done or live                                                                                                                         | `radius-full`, `space-2` at the sides, `font-size-xs`, `font-weight-semibold`. Colours `color-accent-soft` with `color-accent-text`, or `color-success-soft` with `color-success-text`; info, warning and danger the same way, and neutral `color-neutral-soft` with `color-fg-default`                                                                                                                                                                                                                                                           | `Pill`                                    |
| One solid action | Only the main action of a view is a solid accent button. Every other button is outline or ghost                                                                                                                                    | `Button` in `solid` and `accent`, `sm` inside a card                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `Button`                                  |
| Segmented switch | Two or more options side by side on a sunken track, the chosen one raised with a hairline ring                                                                                                                                     | Track `color-bg-sunken`, `radius-button`, `space-1` of padding and gap, as high as `size-control-sm`, and `size-control-lg` on a touch screen. Option `font-size-sm`, `font-weight-semibold`, `color-fg-muted`, `space-3` at the sides. Chosen `color-bg-raised`, `color-fg-default` and a `color-border-subtle` ring                                                                                                                                                                                                                             | `SegmentedControl`, `Segment`             |
| Hero             | For a site: a muted label, a statement in display type that wraps after about 22 characters, an optional search bar, and one solid call to action                                                                                  | Label `font-size-md` in `color-fg-muted`. Statement `font-size-display-min` on a phone, halfway to `font-size-display-max` from 600 px, and `font-size-display-max` from 840 px when no picture sits beside it, in `font-display-weight`, `font-line-height-tight` and `font-tracking-tight`. `space-3` between the parts. A search bar at most `size-container-sm` wide, `space-8` above and below. Centred from 600 px with `align="center"`                                                                                                    | `Hero`                                    |
| Timeline         | For a history, such as the jobs on a CV: dated entries along a line down the start, newest first, the latest marked with the accent                                                                                                | Dates `font-size-sm` in `font-weight-medium` and `color-fg-muted`, with figures of one width. Title `font-size-lg` in `font-weight-semibold`. The place in `color-fg-muted`, the company in `color-fg-default`. The line `border-width-hairline` in `color-border-default`, rings reaching half of `space-4` beyond each side of the line, with a `border-width-thick` ring in `color-border-field`, the latest filled with `color-accent-solid`. Entries `space-8` apart, `space-10` from 840 px, where the dates take a `size-column-sm` column | `Timeline`, `TimelineItem`                |
| Entry list       | For things of one kind on a site's page, such as the projects on the CV: a row each, with an icon on a soft square or a product's own logo, the title, a text and a state                                                          | Rows `space-5` tall in padding, split by `border-width-hairline` lines in `color-border-subtle`. Square `size-control-md`, `radius-lg`, `color-accent-soft`, its icon `size-icon-md` in `color-accent-text`, `space-4` before the text. Title `font-size-lg` in `font-weight-semibold`, the text `space-2` under it, at most `size-measure` wide. The state `space-2` under the text, and at the end of the row from 840 px                                                                                                                       | `EntryList`, `EntryItem`, `IconTile`      |
| Flow map         | For how a system works: its pieces in frames for the places they run in, and a button for each flow. The chosen flow's pieces are tinted and numbered, arrows join them, and its steps stand under the map                         | Frames `color-bg-raised` with a `border-width-hairline` border in `color-border-subtle`, their names `font-size-xs`, `font-weight-semibold` and `color-fg-muted`. Pieces `color-bg-page`, `radius-lg`, a border in `color-border-default`, the icon and the name in `color-fg-muted`. The chosen flow's pieces `color-accent-soft`, a border in `color-accent-border-strong`, the icon in `color-accent-text`. Arrows `border-width-thick` in `color-accent-solid`, and numbers in a `size-icon-md` circle of the same colour                     | `FlowMap`                                 |
| Facts            | For a few facts about one thing under a site page's header, such as a project's role, dates, stack and code: a row each on a phone, side by side from 840 px                                                                       | Labels `font-size-sm` in `color-fg-muted`, values in `font-weight-medium`, both at `font-line-height-normal`. Hairlines `border-width-hairline` in `color-border-subtle`, rows `space-3` tall in padding, and from 840 px columns `space-5` in from their hairlines                                                                                                                                                                                                                                                                               | `DescriptionList` with `layout="columns"` |

Around the patterns:

- The page's content sits `space-4` from the edges, with `space-2` between the cards of a list and more between groups.
- Numbers keep the default text colour. A state is said by a pill, never by colouring the number alone.
- Content has no shadows. A shadow belongs to what floats over the page: a menu, a dialog, a drawer.
- A list, a card or a search with nothing to show uses the empty state. It says what is missing and what will show there, and offers the action that adds the first entry.
- Every token is a role, so each product's colours and both modes come with no extra work. The soft fills and their text colours are built to read at 4.6:1 or better, the generator's rule in [`@zigordev/tokens`](../../packages/tokens/README.md).
- A printed page takes the light colours and leaves out the bars and the buttons. Surfaces lose their fill and their border, and an entry never splits across two pages.

The components of `@zigordev/ui` came on 2026-11-28, when the owner chose to build the four the template could use at once. Their [README](../../packages/ui/README.md#the-content-of-a-page) says how each behaves, and the template's notes list uses all four. `List` and `ListRow` came on 2026-12-17, as the first of the parts that the product plans lacked. `PageHeader` and `PageSection` came on 2026-12-18. The page title had been drawn at the start of the top bar, but the template and all five product plans put it at the top of the page, so this page now says the same. `Hero` came on 2026-12-18, for the first pages of Kini and Mustache, and the CV will use it too. `FlowMap` came on 2026-12-27, for the project pages of the CV, where the owner chose one map with a button for each flow out of three drawings. The phone apps get the same patterns in `@zigordev/ui-native`.

## How to use it

A gpool page with its tiles and its match cards, in a server component:

```tsx
import { Card, Pill, Tile, Tiles } from '@zigordev/ui';
import Link from 'next/link';

<Tiles>
  <Tile label={t('points')} value="117" />
  <Tile label={t('position')} value={t('ordinal', { position: 3 })} />
  <Tile label={t('picksLeft')} value="2" />
</Tiles>
<ul className={styles.matches}>
  <li>
    <Card
      label={t('today', { time: '21:00' })}
      title={<Link href="/matches/12">Spain – Italy</Link>}
      end={<Pill>{t('yourPick', { pick: '2–1' })}</Pill>}
    />
  </li>
</ul>
```

The CSS Module only places them, with the tokens:

```css
.matches {
  display: flex;
  flex-direction: column;
  gap: var(--ds-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
```

## How to check that it works

- Put the page beside the pictures, in its product's colours and in both modes. It should show the same patterns, the same quiet surfaces and one solid action.
- The page uses tokens only. The stylesheets of `@zigordev/ui` are held to this by a test, and a product's CSS Modules should be too.
- When a pattern becomes a component, its stories run in every product's colours and both modes, with axe, like every other component.
- A page that needs something the patterns do not cover, such as a chart, waits for that pattern to be drawn in toolkit and added here.
