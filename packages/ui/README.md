# @zigordev/ui

The design system's components, and the one stylesheet that dresses them: the app shell and its navigation, the side navigation with its drawer, breadcrumbs, page tabs and the pager, the command palette, the account menu, the language selector, the links in the top bar with their menu sheet, the Button, the form fields with the select, the number stepper, the switches and the chips, the alert, the toasts, the page headers and section titles, the tiles, the description lists, the activity lists, the timelines, the entry lists, the flow maps, the layer stacks and their opened layers, the tables, the empty states, the cards, the pills, the movement marks, the progress bars and meters, the avatars, the segmented control, the hero for a site's first page with its points, its picture of the app and its foot, the frame of the sign-in pages with Google's button and the divider, the prose of a long text and the icons today, and each component a product needs later. Every component has stories, which are its browser tests.

## What it is

| Export              | What it is                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`            | A button in four variants (`solid`, `soft`, `outline`, `ghost`), three tones (`accent`, `neutral`, `danger`) and three sizes, with icons, an icon-only form and a loading state                                                                                                                                                                                                                                                      |
| `LinkButton`        | A link that looks like the Button, for a move to another page. Its `render` prop hands it to a router's own link                                                                                                                                                                                                                                                                                                                     |
| `GoogleButton`      | The button that signs a person in with their Google account, drawn as Google's rules ask: its mark and its colours, in dark and in light. It takes the words and all that the Button takes, except its look                                                                                                                                                                                                                          |
| `TextField`         | A labelled one-line input, of any text type, with an optional description and an error. `labelEnd` puts a link or a word at the end of the label's line, such as Forgot your password?                                                                                                                                                                                                                                               |
| `TextArea`          | The same field with a text area, for text of several lines                                                                                                                                                                                                                                                                                                                                                                           |
| `CodeInput`         | A labelled field for a one-time code, such as the six digits from a sign-in email: one input drawn as six boxes, with an optional description and an error                                                                                                                                                                                                                                                                           |
| `Divider`           | A word between two lines, such as "or" between two ways to sign in                                                                                                                                                                                                                                                                                                                                                                   |
| `Select`            | A labelled field that opens a list of choices, each with an optional icon or picture before it, with an optional description and an error                                                                                                                                                                                                                                                                                            |
| `SelectOption`      | The type of one choice of `Select`: its value, its label, an optional `lead` shown before the label, and whether it is disabled                                                                                                                                                                                                                                                                                                      |
| `NumberStepper`     | A number between a minus and a plus button, for a small count such as goals, points or a share, which a person can also type                                                                                                                                                                                                                                                                                                         |
| `Checkbox`          | A labelled checkbox, with an optional description                                                                                                                                                                                                                                                                                                                                                                                    |
| `CheckboxGroup`     | A labelled set of checkboxes that answer one question, in one column or two, with an optional description and error                                                                                                                                                                                                                                                                                                                  |
| `RadioGroup`        | One choice out of a few, all in view, under one label: a `fieldset` of radio buttons, drawn as cards or as rows                                                                                                                                                                                                                                                                                                                      |
| `RadioCard`         | One choice of a `RadioGroup` drawn as a card, such as a kind of home: an optional icon, the bold title, an optional muted line under it, and the browser's own radio button at its end                                                                                                                                                                                                                                               |
| `RadioRow`          | One choice of a `RadioGroup` drawn as a row of a `List`, such as a person: the browser's own radio button at its start, an optional avatar, and the title                                                                                                                                                                                                                                                                            |
| `Switch`            | An on and off control for a setting that takes effect at once: the browser's own checkbox, drawn as a switch. It takes its name from `aria-labelledby` or `aria-label`                                                                                                                                                                                                                                                               |
| `SwitchRow`         | A row of a `List` with a switch at its end, such as Push notifications: its title names the switch, an optional detail describes it, and a tap anywhere on the row turns it on or off                                                                                                                                                                                                                                                |
| `ChipGroup`         | A few chips under one label, such as the rooms of a home, side by side, wrapping onto more lines when they do not fit                                                                                                                                                                                                                                                                                                                |
| `ToggleChip`        | A chip a person turns on or off, such as one room of a home: the browser's own checkbox, drawn as a chip, with a check while it is on. With `type="radio"`, one choice of a set                                                                                                                                                                                                                                                      |
| `Chip`              | A chip that does something at once, such as Add a room: a button drawn as a chip                                                                                                                                                                                                                                                                                                                                                     |
| `Alert`             | A message in a box, in four tones (`info`, `success`, `warning`, `danger`), with an optional title                                                                                                                                                                                                                                                                                                                                   |
| `ToastProvider`     | The place for toasts, around the whole app: short messages after an action, such as Note saved, at the bottom of the screen. They close by themselves, and some hold one button, such as Undo                                                                                                                                                                                                                                        |
| `useToast`          | Shows a toast from any part of the page with `show`, and closes one with `close`. `ToastOptions` is what one toast says and does                                                                                                                                                                                                                                                                                                     |
| `PageHeader`        | The top of a page: its title as the page's one `h1`, with an optional small muted label above it, a muted description under it, breadcrumbs over both, and an end for a pill or a few buttons. `status` puts a pill beside the title, and `size="lg"` makes the title larger, for a site's inner page                                                                                                                                |
| `PageSection`       | A part of a page under its own `h2`, which names it: as bold as a card's title, or with `variant="label"` a small muted label over a group of cards, with an optional end such as a count. With `size="lg"`, a larger title, for a site's inner page. With `layout="aside"`, a rule above it and, from 840 px, its title in a column beside the content                                                                              |
| `Tiles`             | A few key numbers side by side, in equal columns from 600 px wide. On a phone, one above the other, or as its `layout` says: two to a row, or all in one row                                                                                                                                                                                                                                                                         |
| `Tile`              | One key number: a small muted label over the number in bold, such as Points and 117                                                                                                                                                                                                                                                                                                                                                  |
| `DescriptionList`   | Short facts in rows, each a small muted label at the start and its value at the end, such as a round's deadline. `layout="columns"` sets a few facts side by side from 840 px, such as a project's role and dates                                                                                                                                                                                                                    |
| `DescriptionItem`   | One fact of a `DescriptionList`: its label and its value. `total` marks a last row that adds up the rows above                                                                                                                                                                                                                                                                                                                       |
| `Timeline`          | A history in dated entries, newest first, along a line with a ring for each, such as the jobs on a CV. With `variant="rows"`, rows split by hairlines, with the dates at the end from 840 px                                                                                                                                                                                                                                         |
| `EntryList`         | Things of one kind on a site's page, such as the projects on the CV: a row each, split by hairlines, with no surface around them                                                                                                                                                                                                                                                                                                     |
| `EntryItem`         | One entry of an `EntryList`: an optional `lead` such as an `IconTile`, the title as a heading, any content under it, and an optional `end` such as a pill. A link in the title opens from anywhere on the row                                                                                                                                                                                                                        |
| `FlowMap`           | How a system works, on one map: its pieces, such as apps and services, in frames for the places they run in. A button for each flow, such as a visit or a deploy, lights up the pieces it passes, with numbers and arrows, and the flow's steps stand under the map                                                                                                                                                                  |
| `LayerStack`        | A system as a stack of layers, such as the projects on the CV: the shared parts are plates, each on the one under it, and the products stand side by side on top. The chosen layer is filled with the accent and opens the stack, and every layer is a link                                                                                                                                                                          |
| `LayerStackPicture` | The same stack as a still picture, for the link pictures that Next.js draws with `next/og`                                                                                                                                                                                                                                                                                                                                           |
| `OpenLayer`         | One layer of the stack, opened over the width of its page and seen straight from the front: its pieces on grounds for the places they run in, and a button for each flow, whose pieces take the accent, with numbers and arrows. Its steps stand below                                                                                                                                                                               |
| `Disclosure`        | A card whose title row opens and closes what it holds, such as a group of settings: the title, an optional muted end such as 3 of 4 on, and a chevron                                                                                                                                                                                                                                                                                |
| `ActivityList`      | What happened, newest first, such as a team's activity or a run's log: each row a muted time, an optional pill and a sentence, with a hairline between rows                                                                                                                                                                                                                                                                          |
| `ActivityItem`      | One event of an `ActivityList`: its `time` as shown, its `dateTime` for machines, an optional `kind` such as a pill, and the sentence                                                                                                                                                                                                                                                                                                |
| `Table`             | Rows of data under column headers, such as a run's orders or a pool's standings, named by its caption. It scrolls sideways in its frame, or stacks each row on a phone                                                                                                                                                                                                                                                               |
| `TableHead`         | The header rows of a `Table`                                                                                                                                                                                                                                                                                                                                                                                                         |
| `TableBody`         | The rows of data of a `Table`                                                                                                                                                                                                                                                                                                                                                                                                        |
| `TableFoot`         | An optional last row that adds up the rows above, in semibold                                                                                                                                                                                                                                                                                                                                                                        |
| `TableRow`          | One row. `current` marks the person's own row, such as theirs in standings                                                                                                                                                                                                                                                                                                                                                           |
| `TableHeaderCell`   | The header of a column. `numeric` aligns it with a column of numbers                                                                                                                                                                                                                                                                                                                                                                 |
| `TableCell`         | One cell. `numeric` holds a number, `rowHeader` makes it the header of its row, and `label` names it when the row stacks. `prose` holds a sentence, which then always starts under its label                                                                                                                                                                                                                                         |
| `EmptyState`        | What a list or a card shows before its first entry, or a search that finds nothing: an optional icon in a muted circle, a semibold title, a muted line and an action, all centred                                                                                                                                                                                                                                                    |
| `Card`              | One thing of a list on a raised surface: a muted label, then a row with the bold title at the start and a pill or one small button at the end, and any content below. A link in the title opens from anywhere on the card                                                                                                                                                                                                            |
| `Pill`              | A state in a small rounded label, in six tones (`accent`, `neutral`, `info`, `success`, `warning`, `danger`)                                                                                                                                                                                                                                                                                                                         |
| `Hero`              | The top of a site's first page: a muted label, a statement in display type as the page's one `h1`, a muted line, an optional search bar, the call to action, and an optional picture beside them on a computer                                                                                                                                                                                                                       |
| `Points`            | The few things a site's first page says about the product, two to four `Point`s: one above the other on a phone, and side by side from 600 px wide                                                                                                                                                                                                                                                                                   |
| `Point`             | One of them: an icon on a soft square, a title as an `h2`, and a sentence                                                                                                                                                                                                                                                                                                                                                            |
| `AppPicture`        | A picture of the app for a site's first page, drawn with the app's own components: a small window with a bar and a page. Assistive technology reads it as one picture                                                                                                                                                                                                                                                                |
| `SignInFrame`       | The frame of the sign-in pages: the product's logo, the title as the page's one `h1`, one card for what the page asks, and a line under it, in the middle of the page                                                                                                                                                                                                                                                                |
| `Prose`             | A long text for reading, such as a project's story: section titles, paragraphs, lists and underlined links, at most 42 rem wide                                                                                                                                                                                                                                                                                                      |
| `ProgressBar`       | How far a job has run, such as a backtest or a download: the browser's own `progress`, drawn as a bar that fills with the product's accent                                                                                                                                                                                                                                                                                           |
| `Meter`             | An amount out of a known whole, such as a person's points this week or a household goal: the browser's own `meter`, drawn as the same bar, with an optional mark at a `target`, such as their share                                                                                                                                                                                                                                  |
| `SegmentedControl`  | Two or more options side by side on a sunken track, the chosen one raised, under one label                                                                                                                                                                                                                                                                                                                                           |
| `Segment`           | One option of `SegmentedControl`: a button for a choice on the page, or, through `render`, a link for a choice with its own address                                                                                                                                                                                                                                                                                                  |
| `List`              | Rows of one kind inside a card, such as standings, members or settings, with a hairline between them. In a card, the rows reach its edges                                                                                                                                                                                                                                                                                            |
| `ListRow`           | One row of a `List`: an optional place number and lead, the title with an optional detail under it, an optional bold value and an end, such as a pill. A link with `href`, a router's link or a button through `render`                                                                                                                                                                                                              |
| `Avatar`            | A person's initials or photo in a circle, in one colour for everyone: the product's soft accent. In three sizes, and square for a group such as a team                                                                                                                                                                                                                                                                               |
| `AvatarGroup`       | Two or more avatars that overlap, such as a pair, which assistive technology reads as one picture with one name                                                                                                                                                                                                                                                                                                                      |
| `Badge`             | A count, such as 3 picks missing, or a dot for something new, on a main place or on an icon button                                                                                                                                                                                                                                                                                                                                   |
| `Movement`          | How far someone moved in a ranking: an arrow up or down with the number of places, or a dash for no change, with the words that assistive technology reads for it                                                                                                                                                                                                                                                                    |
| `AppShell`          | The frame of every page: a skip link first, the top bar, the app's main places, one `main` and, on a site's page, a foot                                                                                                                                                                                                                                                                                                             |
| `TopBar`            | The bar at the top of a page: the product's name at the start, the main links in its `nav` slot, and actions such as the language selector and the account menu at the end. In `AppShell`, it stays at the top of the screen while the page scrolls. `line={false}` leaves out the line under it, and `width="page"` keeps it as wide as a site's page                                                                               |
| `SiteFoot`          | The foot of a site's page: the product's logo and name at the start, and a few words or links at the end                                                                                                                                                                                                                                                                                                                             |
| `HeaderNav`         | The main links of a site with a few pages, in the middle of the top bar from 600 px wide, or from 900 px with `switchAt={900}`. With its menu, they fold into a menu button below that width and when they do not fit, which opens the menu sheet. `inView` marks the part of the page in view. Without `menuLabel`, there is no menu, for a site whose floating `AppNav` holds the links                                            |
| `AppNav`            | The app's main places: a bar at the bottom of a phone, and a rail beside the content from 600 px wide. With `rail={false}`, only the phone's bar, beside a `SideNav`. With `floating`, a site's bar, fixed at the bottom and at most 440 px wide, below `switchAt`, 600 or 900 px. With `action`, a button as the floating bar's last item, such as Search. It marks the current place, and with `inView` the part of a page in view |
| `SkipLink`          | A link to the main content, hidden until a keyboard reaches it. `AppShell` puts one first                                                                                                                                                                                                                                                                                                                                            |
| `Place`             | The type of one main place: an address, a label, an icon name and an optional `badge`                                                                                                                                                                                                                                                                                                                                                |
| `PlaceBadge`        | The type of the badge of a place or of the account menu: an optional `count`, a dot without one, and the words that assistive technology reads for it                                                                                                                                                                                                                                                                                |
| `SideNav`           | The side navigation of a tool with many sections: the app's places in groups, as a rail from 600 px wide, and from 840 px as a sidebar that closes to the rail and remembers the choice                                                                                                                                                                                                                                              |
| `NavDrawer`         | The menu button for the top bar of a phone, and the drawer it opens, with the same groups as `SideNav`                                                                                                                                                                                                                                                                                                                               |
| `PlaceGroup`        | The type of a group of places, under an optional label                                                                                                                                                                                                                                                                                                                                                                               |
| `sideNavCookie`     | The name of the cookie that keeps the person's choice for `SideNav`. `sideNavOpen` reads its value on the server                                                                                                                                                                                                                                                                                                                     |
| `Breadcrumbs`       | The way back from a deep page: the pages above it, as links, and its own name. On a phone, only the page above it                                                                                                                                                                                                                                                                                                                    |
| `PageTabs`          | The sections of one page, as links with their own addresses. It marks the current one                                                                                                                                                                                                                                                                                                                                                |
| `Pager`             | A title between two arrows, for pages of one kind that follow each other, such as a competition's rounds. Each arrow leads to the page beside this one, and stays in its place, greyed, when there is none                                                                                                                                                                                                                           |
| `PagerSide`         | The type of one side of `Pager`: the name of the page behind it, with an `href`, or with a router's link or a button through `render`. `PagerLinkSide` is the first kind, and `PagerRenderSide` the second                                                                                                                                                                                                                           |
| `PageLink`          | The type of a link with an address and a label, for `Breadcrumbs` and `PageTabs`. `Place` adds an icon to it                                                                                                                                                                                                                                                                                                                         |
| `CommandPalette`    | A search for the app's places and actions, opened with Ctrl+K or ⌘K or from its button in the top bar                                                                                                                                                                                                                                                                                                                                |
| `SearchBar`         | A site's search in a field, big on a front page or small. From 900 px, the results drop down under it. Below, the field is a button that opens the search on the whole screen. The app finds and marks the results, and an optional first row asks                                                                                                                                                                                   |
| `SearchResult`      | The type of one result of `SearchBar`: an id, a label, a second line, an icon and a `lang`                                                                                                                                                                                                                                                                                                                                           |
| `SearchAnswer`      | An answer in place of the search's results: the question, who answered, the text or a waiting text, the sources as links, a note and a button for a new question                                                                                                                                                                                                                                                                     |
| `SearchMatch`       | A result's text with the words found marked, whatever their case and accents. `foldForSearch` folds a text the same way, for the app's own matching                                                                                                                                                                                                                                                                                  |
| `AccountMenu`       | The person's menu in the top bar: a button with their initials and an optional count of what waits for them, which opens their name, their choices such as light or dark, links such as their settings, and sign out                                                                                                                                                                                                                 |
| `MenuChoice`        | The type of one choice in `AccountMenu`, such as light or dark: its label, the value chosen, the options and what runs on a change. `MenuOption` is one option                                                                                                                                                                                                                                                                       |
| `LanguageSelector`  | The language of the page, in the top bar: a button with the current language, which opens the app's languages, each named in its own language. With an address for each, each language is a link to the same page in that language                                                                                                                                                                                                   |
| `LanguageOption`    | The type of one language of `LanguageSelector`: its value, such as `es`, its name in its own language, such as Español, and `href`, the same page in that language, when the language is in the address                                                                                                                                                                                                                              |
| `Sheet`             | A short task or a choice on top of the page: a panel that slides up from the bottom of a phone, and a dialog in the middle from 600 px. Its title, an optional label above it, a close button, content that scrolls by itself, and optional buttons below it                                                                                                                                                                         |
| `GroupSwitcher`     | The button in the top bar that moves a person between their groups, such as their teams, homes or pools. It names the current group, and opens the groups and actions such as joining with a code: in a sheet on a phone, in a menu from 600 px                                                                                                                                                                                      |
| `SwitcherGroup`     | The type of one group in `GroupSwitcher`: its address, its name, an optional detail such as 8 players, and an optional state shown as a pill, such as Live                                                                                                                                                                                                                                                                           |
| `Command`           | The type of one entry of the palette: an id, a label, an optional icon, keywords and language, and what it does. `CommandGroup` holds entries under a label                                                                                                                                                                                                                                                                          |
| `Icon`              | One of the design system's icons, from Lucide, by its name                                                                                                                                                                                                                                                                                                                                                                           |
| `IconTile`          | One of those icons on a soft square of the product's accent, for the start of a row. With `src`, a product's own logo instead                                                                                                                                                                                                                                                                                                        |
| `CompanyLogo`       | The logo of another company, such as GitHub's or LinkedIn's, for a link to a page there                                                                                                                                                                                                                                                                                                                                              |
| `ui.css`            | One minified stylesheet: the tokens of [`@zigordev/tokens`](../tokens/README.md), a small reset, the base styles of the page, each component's styles and the utility classes                                                                                                                                                                                                                                                        |

Two tools sit under it. Base UI gives the behaviour of each component: the keyboard, the focus and the right roles for assistive technology, with no styles of its own. Storybook is the showroom: it shows every component in every state, in the template's colours and in each product's, in both modes, on this Mac.

## Why we have it

[Record 0022](../../docs/adr/0022-design-system-starts-small-with-storybook.md) keeps the design system in `toolkit` and starts it with the colours and the Button as November left them. A component is added when a product needs it, never in advance.

Without it, each app would build its own buttons, each a little different, each with its own gaps in keyboard use and contrast. With it, a fix to a component reaches every app with the next version, and the web rules hold one thing true: every element of an app comes from here.

A component cannot ship without its stories, so it cannot ship untested. November's story tests left its pipeline after a browser download hung a run for 30 minutes on 2026-11-20. Here they run on every pull request, and the Browser job's browser download stops after 3 minutes, so it cannot hang a run.

## How it works here

### The styles

The stylesheet is plain CSS in `src/styles`, in five cascade layers, so a later layer always wins and an app's own CSS, outside any layer, wins over all of them:

```css
@layer ds.reset, ds.tokens, ds.base, ds.components, ds.utilities;
```

Lightning CSS bundles the files into `dist/ui.css` and lowers it for the browsers the platform supports: Chrome and Edge 111, Firefox 113, and Safari 16.4. A component's CSS uses tokens only: no raw length, duration or colour, and no colour ramp, only roles. A test reads every file and fails on a value that breaks this. System colours are allowed only for Windows' forced colours.

What a mouse shows while it is over a part, such as the tint of a row, a finger shows while it presses. A touch screen keeps `:hover` after a tap, until the next tap somewhere else, so a place would stay grey after a person has left it. Each look for `:hover` therefore sits inside `@media (hover: hover)`, which a touch screen does not match, beside a rule that gives `:active` the same look:

```css
.ds-chip:enabled:active {
  background-color: var(--ds-color-bg-hover);
}

@media (hover: hover) {
  .ds-chip:enabled:hover {
    background-color: var(--ds-color-bg-hover);
  }
}
```

The same test fails on a `:hover` outside that media query, and on one without its `:active`. A part that is greyed out answers neither.

The labels of `RadioGroup`, `CheckboxGroup` and `ChipGroup` are the `legend` of a `fieldset`, and they float across the whole row. Safari on iOS 26.0 counts the height of a legend twice when the group is an item of a flex column, and leaves an empty line under the group. A legend that floats is laid out as any other box, and still names the group. The group is a `flow-root`, because without it Safari keeps the height of the plain legend when it lays the page out once before the styles arrive.

The last layer holds the utility classes, which an app puts on its own markup. Being last, a utility wins over any component's look.

| Class                | What it does                                                                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ds-visually-hidden` | Hides text from the eye and keeps it for assistive technology, such as "Won" beside a drawn W, or the name of a link that shows only an icon. The text takes no room on the page |

Visually hidden text suits words that the page shows in another way, such as a mark, an icon or a colour. Mark the drawn version `aria-hidden="true"`, so assistive technology reads the words once:

```tsx
<li>
  <span aria-hidden="true">W</span>
  <span className="ds-visually-hidden">Won</span>
</li>;
```

The text sits in a box of 1 px, the hairline's width, clipped to nothing, in one line, so a screen reader keeps the spaces between its words. A text that is hidden from everyone, such as a closed panel, takes `hidden` instead. A control's whole name can take `aria-label` instead: the class is for words inside a larger text, or a name that should translate with the page.

### Printing

A printed page, or a PDF made by printing it, keeps what a reader needs on paper:

- It takes the light colours, whatever mode the page is in, because the tokens print in light, and the browser's own controls follow.
- The skip link, the top bar, the bottom bar, the side navigation, the drawers and sheets, the command palette, the language selector, the toasts and every button are left out.
- Cards, tiles, disclosures and tables lose their fill and their border, so they print as plain text.
- A pager leaves out its arrows and keeps its title and its line, in the middle.
- A flow map leaves out its buttons and prints the steps of every flow. The flow that the map shows comes first, right under it. The map keeps its colours, because its numbers would vanish without them, and its arrows stand whole.
- An opened layer leaves out its buttons and its drawing, and prints every flow with its steps, in the order of the buttons. Its small plates, where they show, keep their colour.
- A card, a tile, a disclosure, an entry of a timeline or of an entry list, a row of facts, a flow map, a layer stack or one step of a flow never splits across two pages, and a heading stays with what follows it.

The print styles sit in `print.css`, in the layer `ds.utilities`, so they win over every component's own look.

### The app shell and the navigation

Every app frames its pages the same way, as [record 0060](../../docs/adr/0060-every-app-navigates-from-one-list-of-places.md) says. `AppShell` lays out five parts:

| Part        | Below 600 px wide, a phone                                            | From 600 px                                         |
| ----------- | --------------------------------------------------------------------- | --------------------------------------------------- |
| Skip link   | First on the page, shown on the first press of Tab                    | The same                                            |
| Top bar     | At the top, with the product's name and its actions                   | At the top of the content, right of the rail        |
| Main places | A bar at the bottom of the screen, in view until the keyboard opens   | A rail beside the content, the height of the screen |
| `main`      | Between the two                                                       | Beside the rail                                     |
| Foot        | Under the content, above the bar with the places. Most apps have none | Under the content, beside the rail                  |

The top bar stays at the top of the screen while the page scrolls, as [record 0099](../../docs/adr/0099-the-top-bar-stays-at-the-top-of-the-screen.md) says, in the page's colour and above the content. So the product's name, its links and its actions are in reach from any point of a long page. The page keeps a scroll padding at its top: the height of a bar on one line that holds a 48 px control, plus 16 px. A link to a part of the page lands below the bar, and so does a control that gets the focus, so the bar never hides what the keyboard reaches, as WCAG 2.2 asks in success criterion 2.4.11. While a control in the bar itself has the focus, the padding goes, because a browser would otherwise scroll the page with every letter typed in a search bar there. A link in the bar to a part of the page keeps it. On a screen lower than 480 px, such as a phone turned sideways, the bar scrolls away with the page and leaves the room to the content. The skip link shows above the bar, and print leaves the bar out.

The width is Material Design's line between compact and medium windows. `AppNav` takes the app's places, the address of the page shown, and an optional `renderLink`, which hands each place to a router's own link, as `LinkButton`'s `render` does. A place is current on its own address and on every address under it, so Notes is current on `/notes/42`, and the start page only on `/`. The current place says `aria-current="page"` and wears the accent's soft fill. Each place shows its icon and its label, so a tap target is never an icon alone, and a label too long for its slot ends in an ellipsis while its full text stays readable to assistive technology.

A page without the app's places, such as a site's first page or the sign-in page, takes a quieter bar. `line={false}` leaves out the line under it. `width="page"` keeps the bar as wide as a site's page, 64 rem, in the middle of the screen. The product's name at its start then begins where the text of the page begins, and a last link at its end, such as Sign in, ends where the page ends. `foot` takes a [`SiteFoot`](#the-rest-of-a-sites-first-page), which stays at the bottom of the screen when the page is short.

The links are plain links, so the navigation works before any script loads. `AppShell`, `TopBar`, `SkipLink` and `Breadcrumbs` hold no state, and a server component can render them. `AppNav` runs in the browser too, so it can follow the address. When two places match the address, the longer one is current, so on `/notes/shared/7` a place at `/notes/shared` wins over one at `/notes`. A place can carry a count or a dot, which [the badge](#the-badge) describes.

While a phone's on-screen keyboard is open, the bar goes out of sight, as [record 0117](../../docs/adr/0117-the-bar-at-the-bottom-of-a-phone-goes-while-its-keyboard-is-open.md) says, and it comes back once the keyboard has closed. A browser would otherwise show it above the keyboard, over the form that somebody is filling in. Nothing on the page moves: the bar keeps its place, and a tap there reaches what lies below, also the tap that closes the keyboard. `AppNav` finds out by itself, without a prop. An element that takes text has the focus, more than 150 px of the height are gone, and a finger is the device's main pointer. So a select, a date, a checkbox, a zoomed page, a connected keyboard and a window on a computer leave the bar where it is. The floating bar does the same, and the rail always stays. No test browser opens such a keyboard, so the stories set the heights that real ones reported. Whoever changes this rule also tries it on a simulated iPhone and on an Android emulator.

### The side navigation, for tools with many sections

A tool that people work in for hours, with groups of sections, uses `SideNav` and `NavDrawer` in place of `AppNav`, as [record 0064](../../docs/adr/0064-tools-with-many-sections-navigate-from-a-side-navigation.md) says. Both take the same groups of places. The template keeps `AppNav`, because three places fit in a bar.

| Width                 | `SideNav`                                                                                                              | `NavDrawer`                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Below 600 px, a phone | Hidden                                                                                                                 | A menu button in the top bar, which opens the drawer with every group |
| 600 to 839 px         | A rail: each place's icon, with its label below                                                                        | Hidden                                                                |
| 840 to 1199 px        | The rail, which the button at its top opens into a sidebar                                                             | Hidden                                                                |
| From 1200 px          | A sidebar: the groups under their labels, each place's icon with its label beside it. The button closes it to the rail | Hidden                                                                |

The button at the top of `SideNav` says `aria-expanded`, and keeps the person's choice for a year in the cookie `ds-side-nav`, through the browser's Cookie Store API. The cookie holds `open` or `closed` and nothing else. The root layout reads it with `sideNavOpen` and passes it as `defaultOpen`, so the server draws the sidebar as the person left it and the page does not jump while it loads. Without the cookie the width decides: a rail below 1200 px and a sidebar from there, which the stylesheet draws before any script runs.

A group's label names its list for assistive technology, in the rail too, where the label is hidden. A group with no places is left out. Each place shows its icon and its label at every width, so a target is never an icon alone. A row of the sidebar is 40 px high, and 48 px on a touch screen.

`NavDrawer` is Base UI's drawer, from the left. While it is open, the focus stays inside and the page behind it does not scroll. A swipe to the left, Escape, its close button or a tap beside it closes it, and the focus goes back to the menu button. Choosing a place closes it, and so does any change of address. On a screen 600 px wide or more the menu button hides, and the drawer closes if it is open.

A product whose phone needs only its main places, such as Gpool, keeps the bar at the bottom of a phone in place of the menu button and the drawer, as [record 0087](../../docs/adr/0087-a-product-with-few-main-places-keeps-the-bottom-bar-on-a-phone.md) says. `AppNav` with `rail={false}` draws only that bar. Both parts go in the shell's one `nav`, and the stylesheet shows one at a time, so a page has one main navigation at every width:

| Width                 | `AppNav` with `rail={false}`                         | `SideNav`                                                          |
| --------------------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| Below 600 px, a phone | The bar at the bottom of the screen, with its places | Hidden                                                             |
| From 600 px           | Hidden                                               | The rail with every group, and the sidebar as the table above says |

A group that only `SideNav` shows, such as Gpool's Manage, which only a pool's admins see, opens from one of the bar's pages on a phone.

### Breadcrumbs and page tabs

`Breadcrumbs` shows the way back from a deep page, such as a run inside a strategy: the pages above it as links, from the top, and its own name, which says `aria-current="page"`. A server component renders it, and `renderLink` hands each link to the router's own link. From 600 px every step shows, with a chevron between two. On a phone only the page above shows, with a back arrow, so the way back stays one tap. Its links are underlined, so they read as links on a touch screen too, where nothing hovers. A page with nothing above it renders no breadcrumbs. A long name ends in an ellipsis, and its full text stays readable to assistive technology.

`PageTabs` shows the sections of one page, such as a strategy's overview, runs and settings. Each section has its own address, so a tab can be shared and reloaded. That is why the tabs are links in a named navigation, with `aria-current="page"` on the current one, and not the tab widget of ARIA, which the W3C keeps for panels on one page. The current tab is the longest address that matches, and wears a line in the accent. When the tabs do not fit, they scroll sideways, and the current one scrolls into view.

### The command palette

`CommandPalette` finds a place or an action by its name and goes there, as [record 0063](../../docs/adr/0063-every-app-opens-a-command-palette-with-ctrl-k.md) says. The template has none, as [record 0079](../../docs/adr/0079-the-template-has-no-command-palette.md) says, so a product that needs one puts it in its own top bar.

| Part     | What it does                                                                                                                                                                                                |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button   | A magnifier on a phone. From 600 px wide, a button shaped like a field, with its label and the keys: ⌘K on Apple devices and Ctrl K elsewhere. `aria-keyshortcuts` tells assistive technology the same keys |
| Shortcut | Ctrl+K or ⌘K opens the palette from anywhere on the page, and closes it again                                                                                                                               |
| Dialog   | Base UI's modal dialog. The focus moves to the search field and stays inside, and goes back where it was when the palette closes. Escape, the close button and a press outside close it                     |
| Search   | Base UI's autocomplete, inside the dialog. It matches a command's label and its keywords, and ignores case and accents, so `espanol` finds Español                                                          |
| Results  | The commands in their groups. The first match is highlighted, the arrow keys move, and Enter or a click runs the command. A group with no match hides, and the empty text shows when nothing matches        |

A command is data: an id, a label, an icon from the list, keywords, a `lang` for a label in another language, and `onSelect`, which runs when the command is chosen and the palette closes. The app builds its commands from its places and its actions, so the palette finds the same places as `AppNav`. The app passes every text, so the palette speaks its language.

Until it opens, the palette renders its button alone, which a server can render. The keys on the button come from the browser after the page starts, and the stylesheet draws them from a data attribute. So the server's HTML matches the browser's first render, and the keys are not part of the button's name, which is the label.

### The search bar

`SearchBar` is a site's search. It is the big field of a front page, in the hero's `search` slot, or a smaller one, such as on a page that was not found. Any product can search its own words with it.

| Width                  | What shows                                                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Below the switch point | A button shaped like the field, with the placeholder. It opens the search on the whole screen: the menu sheet, with the field and a close button at the top |
| From the switch point  | The field. Its results drop down under it, as wide as the field and at most 24 rem high, and scroll inside                                                  |

The switch point is 900 px, or 600 px with `switchAt={600}`. With `field={false}` there is no field, only the search itself, which the app opens with `open`, from a button of its own: on the whole screen below the switch point, and from there in a panel at the middle of the page, as the command palette looks. On a site with a floating `AppNav`, its `action` is that Search button, as the bar's last item.

The app does the finding. It passes `groups`: the results it found, in groups with a label, each with a second line, an icon and the words found marked with `SearchMatch`. `onSelect` runs when a result is chosen, and the search closes. With nothing typed, the app can pass suggestions the same way, such as questions to try and places to go. `emptyLabel`, when given, shows when something is typed and nothing matches.

`ask` adds a first row that asks, on the accent's soft fill, with a pill such as AI. `onAsk` gets the question when that row is chosen, and the search stays open. `askLabel` adds an Ask button to the field, which asks with the text typed. The app then passes `answer`, usually a `SearchAnswer`, which takes the place of the results until the app takes it away. Then the results come back, and the focus goes back to the field. A bar that only asks passes no `emptyLabel`, and no results once something is typed, so the row that asks stands alone and Enter asks.

The results are Base UI's autocomplete. The first row is highlighted, the arrow keys move, Enter or a click chooses, and Escape or a press outside closes. The field keeps the focus, and the words found are underlined in the accent's solid colour. While the results are open, Base UI hides the rest of the page from assistive technology, so the Ask button leaves the tab order, and the Ask row does its work. Tab and Shift+Tab close the results before the focus moves, so the page is shown again before the focus reaches it, and Tab goes on to the Ask button, as it does with the results closed.

When an answer shows, Tab goes from the field into it, through its sources and its button. Shift+Tab from the first of them goes back to the field. Tab after the last one closes the search and goes on to the Ask button. Escape closes it and puts the focus back in the field. The whole-screen search and the panel keep Tab inside them, as every sheet does.

axe still reports `aria-hidden-focus` while the results are open on a page with links, because the hidden page holds things that take the focus. Base UI hides the page on purpose and has no setting to stop it, as its [issue 6071](https://github.com/mui/base-ui/issues/6071) says, and the field never lets the focus reach the page while it is hidden. So a product's axe check of the open results reads the popup alone, `.ds-search-bar__popup`.

`SearchAnswer` shows the question, a line that says who answered, then the answer. With `pending`, the waiting text shows in a muted colour, with no sources. Its `sources` link to the pages the answer used, through the router's own link with `renderLink`, and `note` holds the fine print. It is a polite live region, so assistive technology reads the answer when it arrives.

The server renders both forms of the field, and the stylesheet shows the one for the width, so nothing jumps when the page starts. Base UI's autocomplete renders a hidden input with an inline `style` attribute, which the strict content security policy of the web apps blocks. So the server sends a read-only copy of the wide field instead, as `Select` does, and the autocomplete takes its place once the page starts. A visitor who clicked into the copy early keeps the focus.

### The links in the top bar and the menu sheet

A site that people read rather than work in, with a handful of pages, such as the CV, puts its links in the top bar, as [record 0090](../../docs/adr/0090-a-sites-links-sit-in-the-top-bar-when-wide-and-in-a-floating-bar-when-narrow.md) says. `HeaderNav` goes in the `nav` slot of `TopBar`, between the product's name and the actions. Below a switch point, 600 px or `switchAt={900}`, the links go either into a menu or into a floating bar at the bottom.

| Width                  | With the menu                                                                               | With a floating bar                  |
| ---------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------ |
| Below the switch point | A menu button, which opens the menu sheet                                                   | The floating `AppNav`, and no button |
| From the switch point  | The links, the current one in the accent's soft fill. When they do not fit, the menu button | The links                            |

From the switch point, the row of links sits in the middle of the bar, with the name at the start and the actions at the end, as [record 0080](../../docs/adr/0080-a-sites-links-sit-in-the-middle-of-the-top-bar.md) says. When the room runs short, the row moves off the middle by a few pixels at most before it folds. Folded, and below the switch point, the menu button sits at the end, beside the actions. A top bar without an `end` slot keeps the links after the name.

`HeaderNav` measures its room whenever the window changes, so a long name or a longer language folds the links into the menu instead of breaking the bar, and they come back when the room does. The links are plain links with `aria-current="page"` on the current one, so a wide screen gets them before any script loads.

The floating bar is `AppNav` with `floating`, in the shell's `nav` slot: fixed at the bottom of the screen, centred, at most 440 px wide, `--ds-size-nav-floating`, with round ends over the content. The shell drops the bar's column and keeps room at the end of `main`, so the bar covers nothing. `inView` takes the address of the part of the page in view, such as `/#contact`, and marks it with `aria-current="location"`. `HeaderNav` takes `inView` too, and marks that link in the row and in the menu sheet with the same fill as the current page. `action` adds a button as the bar's last item, such as Search, which opens the whole-screen `SearchBar`. Without its menu, `HeaderNav` never folds, so pick the switch point where the links fit in every language.

The menu sheet is Base UI's drawer, from the top and as big as the screen. It shows the product's name, a close button, the links in large type, 48 px high, and an optional footer, such as a link to download the CV. While it is open, the focus stays inside and the page behind it does not scroll. A swipe up, Escape, the close button, any change of address, or a chosen link closes it, also a link in the footer that leads to the page already shown. The focus then goes back to the menu button.

### The account menu

`AccountMenu` holds what belongs to the person signed in, as [record 0066](../../docs/adr/0066-the-account-menu-holds-the-persons-own-choices.md) says. Its button in the top bar shows their initials, which the stylesheet draws from a data attribute, so the button's name is the label the app passes, such as "Your account, Ada Lovelace".

| Part     | What it shows                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Who      | The person's name, and a detail such as their email                                                                                         |
| Choices  | One group per choice, such as light or dark. The chosen option wears a check, and choosing another runs `onValueChange` and closes the menu |
| Links    | Pages of the account, such as its settings, each with an icon, through the router's own link                                                |
| Sign out | Runs `onSignOut`                                                                                                                            |

It is Base UI's menu: the arrow keys, Home and End move, Enter or a click chooses, Escape closes, and the focus goes back to the button. The open menu sits beside its button in the page, so it stays inside the top bar's landmark, where assistive technology expects it. A row is 40 px high, and the button and every row are 48 px on a touch screen. Until it opens, the menu renders its button alone, which a server can render.

`badge` puts a count on the initials, for something that waits for this person, such as results that nobody has entered yet. It is the `badge` of a main place: a `count`, or none for a dot, and a `label`, the words. Above nine it shows 9+, because the avatar is small, and a count of 0 or less shows nothing. The words follow the button's name, as in "Your account, Ada Lovelace, 12 results missing", and the open menu takes the same name. They can say the exact number above nine too, because the stylesheet draws the count, as it draws the initials.

### The language selector

`LanguageSelector` lets anyone, signed in or not, choose the language of the page, as [record 0078](../../docs/adr/0078-every-app-chooses-its-language-from-one-selector-in-the-top-bar.md) says. Every app puts it in its top bar, before the account menu.

| Part   | What it shows                                                                                                                                                                                                                                                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button | A languages icon, the current language and an arrow. Below 600 px wide, the icon and the arrow alone. Its name is the label and the current language, such as "Language English"                                                                                                                                                  |
| List   | The label, muted, then the app's languages, each named in its own language with its own `lang`, such as English and Español. The current one wears a check. Each is a link to the same page in that language when the app gives every language an `href`, and otherwise choosing another runs `onValueChange` and closes the list |

The app passes the label in the page's language and its own languages, as many as its translations hold, so nothing is fixed to English and Spanish. When the language is in the address, as in the template, give every language an `href`, the same page in that language. Each language is then a link, with its `hreflang`, and the current one is marked as the current page, so following another loads the page in that language. Without an `href`, the list is a choice, for an app that keeps the language as a setting, and choosing runs `onValueChange`. No language wears a flag, because a flag names a country, not a language. It is Base UI's menu, like the account menu: the arrow keys, Home and End move, a letter jumps to the language that starts with it, Enter or a click chooses, Escape closes, and the focus goes back to the button. The open list sits beside its button, inside the top bar's landmark. A row is 40 px high, and the button and every row are 48 px on a touch screen. Until it opens, the selector renders its button alone, which a server can render, and its HTML holds no inline style, so the strict content security policy of the web apps lets it through. Like the account menu, it needs the page's script to open.

### The sheet

`Sheet` holds a short task or a choice on top of the page, such as joining a team with a code or confirming a result. On a phone it is Base UI's drawer, from the bottom. From 600 px it is Base UI's dialog, in the middle near the top. The product mockups draw it this way, and it is the usual pattern of design systems: a sheet where a thumb reaches, a dialog where a mouse does.

| Part    | What it shows                                                                                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Handle  | On a phone only, a short bar at the top, which says that a swipe down closes the sheet. Assistive technology skips it                                             |
| Head    | An optional label, muted, such as Bathroom · every week, then the title, which names the dialog, and a close button with the label the app passes                 |
| Content | An optional description, which describes the dialog, then what the app passes. Content taller than the screen scrolls inside, under the head and above the footer |
| Footer  | Optional buttons, such as Cancel and Join, at the end of a row                                                                                                    |

On a phone the sheet fills the width, and its top stays at least 48 px below the top of the screen, so the page behind it still shows. From 600 px it is 32 rem wide, or 24 rem with `size="sm"` for a short confirmation, 48 px from the top. While it is open, the focus stays inside and the page behind it does not scroll. Escape, the close button or a tap on the dimmed page closes it, and so does a swipe down on a phone. The focus then goes back to the button that opened it. While its content scrolls, the content is a stop for the keyboard, so the arrow keys scroll it. On a phone, a sheet with fields stays above the keyboard, through Base UI's keyboard provider.

The app opens it from a `trigger`, such as a Button, or holds it open itself through `open` and `onOpenChange`. Until it opens, it renders its trigger alone, which a server can render.

### The group switcher

`GroupSwitcher` moves a person between the groups they belong to: Kini's teams, Co-Live's homes, Mustache's groups and Gpool's pools. It sits in the top bar, right after the product's home link. Its button is an outline Button with the current group's name, cut short past 16 rem, and two small chevrons. The button's name is the label the app passes, then the group, such as "Switch group: The Thursday crew".

| Part    | What it shows                                                                                                                                                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Title   | The name of the list, such as Your groups                                                                                                                                                                                                                          |
| Groups  | One row per group, which links to the group's address: a tile with the group's initials, its name, an optional detail such as 8 players, and an optional state as a pill, such as Live. The current group's row is tinted, its tile is solid, and it wears a check |
| Actions | Links such as Join with a code and Create a group, each with an icon                                                                                                                                                                                               |

On a phone the button opens the sheet, with the groups edge to edge and the actions as buttons at the bottom. Choosing a group or an action closes the sheet, and so does everything that closes a sheet.

From 600 px wide the button opens a menu under it instead, 20 rem wide and lined up with its start. The title heads the menu and names it, the groups follow, and a line divides them from the actions. The arrow keys move through the rows, a letter jumps to the group or action that starts with it, Enter follows the link, and Escape closes the menu and puts the focus back on the button. The switcher holds no field in either form: Join with a code leads to the app's own page for the code.

Every group and every action is a link, through the router's own link when the app passes `renderLink`. So a group also opens in a new tab, and the app decides what its address does: show the group's pages, or remember the choice and go back. The link of the current group tells assistive technology that it is the current one. A group that is not in the list leaves the button with the title, such as Your groups.

### The icons

`Icon` draws one of Lucide's icons, under the ISC licence, by its Lucide name, such as `house` or `notebook-pen`. `@zigordev/ui` lists the names it offers in `src/icon/icon.tsx`: the template's, and those that the plans of Kini, Co-Live, Gpool, Mustache, the trading bot and the CV draw, 111 on 2026-12-27. A product that needs another adds it there, in toolkit, as it adds its colours. The story `EveryIcon` checks that each name draws Lucide's icon of that name. An icon is decorative: it says `aria-hidden`, and the text beside it names the action.

The list is one object, so an app that draws any icon ships every icon on the list, even those it never shows: about 12.2 KB of compressed script for the 111, where the first 22 took 3.5 KB. So a name joins the list when a product draws it, never in advance.

Lucide 1 renamed some icons and kept their old names as aliases. A name on the list is Lucide's own or one of those aliases, as the products' plans write them: `history` is Lucide's `rotate-ccw-clock`, and `circle-help` its `circle-question-mark`. In Lucide 1, `trash` is the bin with two lines inside, which Lucide 0 called `trash-2`.

`IconTile` draws an icon on a soft square of the product's accent, 40 px wide, for the start of a row, such as a bell beside the notifications service in the CV's projects. With `src` in place of `name` it shows a product's own logo instead: `/icon.svg`, the tile that `zigordev logo` makes, in that product's own colours. The logo loads only when it comes near the screen. Both are decorative, as an icon is: the title beside them names the thing.

### The logos of other companies

`CompanyLogo` draws another company's logo, `github` or `linkedin`, for a link to a page there. Lucide 1 holds no company's logo, so `Icon` cannot draw one. The logo is decorative, as an icon is: the link's `aria-label`, or the text beside the logo, names the company.

A logo is a trademark, and each company says how others may show it. These are the rules of [GitHub](https://brand.github.com/foundations/logo) and [LinkedIn](https://brand.linkedin.com/in-logo), read on 2026-12-24, and the part keeps them:

- **The shape is the company's own**, copied from its brand page and never redrawn, turned or stretched. GitHub replaced its shape in 2025, and asks that the older ones are no longer used. When a company replaces its logo, the path in `src/company-logo/company-logo.tsx` follows.
- **The colour is black or white.** Both companies allow those two. The token `--ds-color-logo-company` is pure black in the light mode and pure white in the dark one, so a logo never takes the accent, nor the grey of the text around it.
- **A logo links to that company's site**, such as to a person's own profile. It never stands for the product, and stays smaller than the product's or the person's own name.

A company joins the list when a product draws its logo, never in advance, with its rules read first.

### The Button

The Button is Base UI's button with the design system's look on top. It is a `type="button"` unless it is told otherwise, so it never submits a form by surprise.

| State     | What it does                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------- |
| Disabled  | Ignores clicks, and leaves the keyboard's order                                                           |
| Loading   | Shows a spinner in place of its icons, says `aria-busy`, ignores clicks, and keeps the focus where it was |
| Icon only | Needs an `aria-label`, which the type asks for                                                            |

Its focus ring follows the tokens, its spinner slows to a third of its speed when the system asks for less motion, and in forced colours it draws its border in the system's colours.

### The fields

`TextField` and `TextArea` are Base UI's Field with an input or a text area inside. Base UI ties the parts together: the label names the control, and the description and the error describe it, so a screen reader reads all three.

| Prop          | What it does                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `label`       | The visible name of the control. Every field has one                                                               |
| `labelEnd`    | An optional link or word at the end of the label's line                                                            |
| `description` | A hint under the control, which assistive technology reads with it                                                 |
| `error`       | A message under the control. While it is set, the control says `aria-invalid` and its border takes the danger role |
| `ref`         | Reaches the input or the text area itself, so React Hook Form's `register` works on it                             |

`labelEnd` holds one short link or word, such as Forgot your password? beside Password. It comes after the input in the page's order, so the Tab key goes from the email straight to the password, and to the link after it. When the two do not fit on one line, the link wraps and the label stays whole.

Every other prop goes to the input or the text area: `name`, `type`, `autoComplete`, `required`, `disabled`, `rows` and the rest.

`CodeInput` asks for a six-digit code, such as the one an email sends to check an address or to reset a password. It is one input drawn as six boxes, not six inputs. So a pasted code, a code that the phone or a password manager fills in through `autoComplete="one-time-code"`, and undo all work as in any text field, and a screen reader reads one field with the whole code. The digits are in the mono font, each centred in its box. While the field has focus, every box takes the focus colour, and the caret shows the next box. It is Base UI's Field, as the text field is, so `label`, `description` and `error` work the same way. A page whose title already says what to type names the field with `aria-labelledby` instead of a `label`. The field takes six characters at most and opens the phone's number pad. Add `required`, so an empty code does not submit; the browser refuses a code shorter than six digits. Every other prop goes to the input: `name`, `defaultValue`, `onChange`, `disabled`, `autoFocus` and the rest, and `ref` reaches it, so React Hook Form's `register` works on it. Where the field is narrower than six boxes of 48 px, the boxes shrink to 40 px.

`Checkbox` is the browser's own checkbox, coloured with the accent role, with its label beside it. It is not Base UI's checkbox, because that one renders its hidden input with an inline `style` attribute, and the strict content security policy of the web apps blocks inline styles. The browser's checkbox needs no script, works in a plain form, and keeps its own keyboard and forced-colours behaviour.

`CheckboxGroup` gathers the checkboxes that answer one question, such as the strategies the trading bot may use. It is the browser's own `fieldset`, and its `label` is the `legend`, so assistive technology reads the question when the focus enters the group, and the group needs no script. A page whose heading already asks the question names the group with `aria-labelledby` instead, and `aria-label` works too. The checkboxes stack in one column, 16 px apart. `columns={2}` puts them in two columns while each column can be at least 16 rem wide, and back in one column on a narrower screen, such as a phone. `description` adds a hint below the checkboxes, and `error` adds a message in the danger colour, such as "Choose at least one strategy." Both are read with the group's name. `disabled` turns off every checkbox in the group. Each checkbox keeps its own `name` and `value`, so a form sends every chosen value under that name, and React Hook Form's `register` with one name gives an array. Every other prop goes to the `fieldset`.

`Switch` turns a setting on or off at once, such as push notifications or a reminder. A choice that waits for a Save button is a `Checkbox` instead. The switch is the browser's own checkbox with `role="switch"`, drawn as a track with a thumb, for the same reason as the checkbox: it needs no script, works in a plain form, and a server component can render it. Assistive technology reads it as a switch, on or off. Off, the track is sunken, with the field's border and a muted thumb at the start. On, the track takes the accent and the thumb moves to the end, so the state never rests on colour alone. It is 52 px wide and 32 px high, as high as a small button. `disabled` greys it out. In forced colours, it takes the system's colours, and the highlight colour when it is on.

`SwitchRow` puts a switch at the end of a row of a `List`, as a page of settings shows it. The row is a `label`, so a tap anywhere on it turns the switch on or off, and it greys out with its switch. Its `title` names the switch, and its optional `detail` describes it, so assistive technology reads the title first and the detail after the state. Outside a list, a `Switch` takes its name from a visible title with `aria-labelledby`, such as a card's title, or from `aria-label`. To save a change at once, put the switches in a form and send it from `onChange` with `requestSubmit()`. Every other prop of both goes to the input: `name`, `value`, `checked` or `defaultChecked`, `onChange`, `disabled` and the rest, and `ref` reaches the input, so React Hook Form's `register` works on it.

`RadioGroup` asks for one choice out of a few, all in view, such as the kind of a new home or the person who takes a hand-over. A long list of choices is a `Select`, and a setting that is on or off is a `Switch` or a `Checkbox`. The group is a `fieldset`, named by its `label`, which is its legend, or by `aria-label` or `aria-labelledby` when the page shows the name elsewhere. Each choice is the browser's own radio button inside a `label`, coloured with the accent role, for the same reason as the checkbox: it needs no script, works in a plain form, and a server component can render it. Tab enters the group at the chosen choice, and the arrow keys move to the next one and choose it. Give every choice of a group the same `name`, and put `disabled` on the group to grey out every choice.

`RadioCard` draws a choice as a card on the raised surface: an optional `lead` such as an icon, the bold title, and the radio button at the end. An optional `detail` adds a small muted line under the title, such as what the choice means. The title alone names the radio button and the detail describes it, so assistive technology reads the title first. A card is at least 48 px high, enough for a finger, and a tap anywhere on it chooses it. The chosen card takes the accent's soft fill, its strong border and its text colour, and its radio button fills, so the choice never rests on colour alone. The focus ring goes around the whole card. `columns={2}` sets the cards in two equal columns, as a phone shows short choices such as the kinds of home, and the default is one column. A long title wraps onto more lines, and the cards of a line grow together.

`RadioRow` draws a choice as a row of a `List`, such as a person: the radio button at the start, an optional `lead` such as their avatar, and the `title`. The row is a `label`, so a tap anywhere on it chooses it, and it greys out with its radio button. Put the list in a `Card` inside the group, so the group names the rows and the list reaches the card's edges. Every other prop of both goes to the input: `name`, `value`, `checked` or `defaultChecked`, `onChange`, `required`, `disabled` and the rest, and `ref` reaches the input, so React Hook Form's `register` works on it. In forced colours, the cards take the system's colours, and the highlight colour when chosen.

`Select` is a field that opens a list of choices, for a short list such as the room of a task or how often it comes back. It is Base UI's select inside the same Field, so its label, description and error work as the text field's do, and its button looks like a text field with a chevron at the end. The list opens under the field, at least as wide as it, inside the same landmark of the page. Each choice can show a `lead` before its label, such as an icon or a person's avatar, and the chosen one shows it in the field too. A long choice wraps in the list, and the field cuts the chosen one short with an ellipsis.

| Prop                            | What it does                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `label`, `description`, `error` | As in the text field                                                                                                                  |
| `options`                       | The choices, in order. Each has a `value`, a `label`, an optional `lead` and an optional `disabled`                                   |
| `value` and `onValueChange`     | The chosen value, when the app holds it. `onValueChange` receives the value a person chooses, or `null` when a form's reset clears it |
| `defaultValue`                  | The first value, when the field holds its own                                                                                         |
| `placeholder`                   | The text in the field while nothing is chosen                                                                                         |
| `name`                          | The name of the value in the form's data                                                                                              |
| `required`, `disabled`          | As for any field                                                                                                                      |
| `ref`                           | Reaches the button that opens the list, to move the focus there                                                                       |

Base UI's select renders a hidden input with an inline `style`, as its checkbox does, and the content security policy of the web apps would block it in the page the server sends. So the server sends a button that looks the same, and Base UI's select takes its place as soon as the page runs in the browser, where React sets that style through the browser's style object, which the policy allows. Until then a click does nothing, and a form sends no value for the field. With React Hook Form, wrap it in `Controller`, because its value does not come from an input that the person types in. A list long enough to need a search box needs a combobox, which the design system does not have yet.

Base UI's select also adds a `style` element to the page when its list opens, for lists that hide their scrollbar, and the policy blocks that element in the browser. This list keeps its scrollbar, so `Select` has Base UI leave the element out, through Base UI's `CSPProvider`. A change that hides the scrollbar, such as scroll arrows, needs its own rule in `src/styles/select.css`.

`NumberStepper` is a number between a minus and a plus button, for a small count: the goals of a pick, the juegos to win, a share of the housework. It is Base UI's number field. The two buttons are outline buttons in the neutral tone, and the number between them is bold, with figures of one width. The number is an input too: a person can type it, and the arrow keys step it, Shift with an arrow key ten steps at a time, and Home and End go to the ends of the range. The buttons are not stops of the Tab key, because the arrow keys do their work, as Base UI has it.

What a person types replaces the number. The whole number is selected as soon as its field gets the focus, from a mouse, a finger, the keyboard or the app's `ref`, so typing 2 on a 1 gives 2, not 12. In a field that already has the focus, a press puts the cursor where the person presses, as in any other field, and a mouse dragged over some of the digits marks only those. A second tap of a finger within half a second belongs to the first, and leaves the number selected. The two buttons select nothing, and neither does a field that is empty or read-only. A person who leaves the window and comes back finds the cursor where it was.

One `select()` on focus is not enough for this, so `use-select-on-focus.ts`, beside the component, does three things. Safari on a Mac puts a cursor in the field when the mouse button comes up, after the focus, so a press selects the number on its click. A field that gets the focus without a press selects it at once. The browsers of an iPhone keep a selected number selected when a finger taps it again, so the field drops the selection as the finger lands, and takes it back when that finger scrolls the page.

A comma and a point are both a decimal sign, in every language, because the phone's region picks the sign on the keyboard, not the page's language. So 12,5 and 12.5 are both 12.5, on an English page and on a Spanish one. Only the sign that the page's language writes for thousands can mean a thousand, and it does with exactly three digits behind it: 1,000 in English and 1.000 in Spanish are one thousand, and 0,500 is a half. A thousands sign that the stepper wrote itself stays one while a person edits the number, so 1,234 without its last digit is 123. The app gets the right number while the person types. The field keeps the text as it was typed, and shows the number in the page's own way once the person leaves it. A pasted text is read in the same way.

Base UI's number field drops the other sign, which made 12,5 on an English page 125. So `number-input.tsx`, beside the component, is the input that Base UI draws. It hands Base UI each text with the page's decimal sign, and keeps the typed text on the screen. The rule itself is in `decimal-sign.ts`.

No number is cut. The box of the number is 48 px wide and grows with a longer number, in both sizes, also while a person types, and it never shrinks for want of room. It has room for two texts at once: the one on the screen, and the number as the stepper is going to write it, such as €12.50 for a typed 12.5. That keeps the buttons in their place. A press on a button writes the typed number out as the finger lands, and a button that moved away at that moment would miss the press.

The CSS property made for this is `field-sizing`, which Safari on iOS 18 and iOS 26.0 does not have. So `number-input.tsx` puts the input over two hidden copies of its texts, which the stylesheet draws from two `data-` attributes, and the wider one sets the width, in the same way in every browser. The copies bring the space on both sides, and the input has none of its own, because Safari pushes a number aside when the cursor behind its last digit has no room. The server sends the copies too, so nothing moves when the page's scripts take over. A number can also get narrower under a finger: a typed 12.500000 becomes €12.50, and 1,000 becomes 999. So a press on a button keeps the box as wide as it is for 600 ms. `hold-width.ts` does that with a browser animation, which ends by itself and leaves nothing to clean up.

The stepper shows no label of its own. The app shows the text that names it beside it, such as a card's title or a row's title, and `label` gives assistive technology that name, or a longer one that holds it, such as Scotland goals beside Scotland.

| Prop                               | What it does                                                                                                                                                                                                                                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                            | The name a screen reader reads for the number and for the pair of buttons. It is not shown                                                                                                                                                                                                          |
| `decrementLabel`, `incrementLabel` | The names of the two buttons, such as One goal less and One goal more                                                                                                                                                                                                                               |
| `value` and `onValueChange`        | The number, when the app holds it. `onValueChange` receives each new number, or `null` when the person empties the field                                                                                                                                                                            |
| `defaultValue`                     | The first number, when the stepper holds its own. `null` leaves it empty                                                                                                                                                                                                                            |
| `onValueCommitted`                 | Receives the number once the person is done: when they let go of a button, or leave the field after typing. A good moment to save                                                                                                                                                                   |
| `min`, `max`                       | The range. A button turns off at its end of the range, and a typed number outside it comes back inside when the person leaves the field                                                                                                                                                             |
| `step`                             | How much a button or an arrow key adds or takes away, 1 by default                                                                                                                                                                                                                                  |
| `format` and `locale`              | How the number is written, through `Intl.NumberFormat`, such as `{ style: 'unit', unit: 'percent' }` for 40%. With a whole step and no format, the stepper keeps whole numbers, and a typed 2.6 becomes 3. Pass the page's language as `locale`, or the number is written in the browser's language |
| `placeholder`                      | What the field shows while it is empty, in the muted colour, such as a dash for a pick not made yet. From empty, the first step of either button sets 0, or the number of the range nearest to 0                                                                                                    |
| `size`                             | `md`, the default, with 40 px buttons and a large number, or `sm`, with 32 px buttons and the number at the size of a field's text, for a row. On a touch screen each grows one step, to 48 px and 40 px                                                                                            |
| `name`                             | The name of the number in the form's data                                                                                                                                                                                                                                                           |
| `required`, `disabled`, `readOnly` | As for any field. A read-only stepper keeps its number and turns its buttons off                                                                                                                                                                                                                    |
| `ref`                              | Reaches the input of the number, to move the focus there                                                                                                                                                                                                                                            |

Base UI's number field puts an inline `style` on its two buttons and on its hidden input, so the stepper is built as the select is: the server sends a stepper that looks the same, and Base UI's number field takes its place as soon as the page runs in the browser. Until then the buttons do nothing, the number cannot be typed, and a form sends no value for it. Base UI also tells screen readers, in English, that the input is a number field. The stepper leaves those words out, so a screen reader reads the input's label and its number in the page's language. With React Hook Form, wrap it in `Controller`, as the select.

### The chips

Chips are small rounded controls side by side, for a short set of choices or actions that wraps onto more lines when it does not fit. A `ToggleChip` is a choice a person turns on or off, such as the rooms of a new home in Co-Live. A `Chip` does something at once, such as Add a room, or Mustache's Play the same four again, which fills in the four players.

| Part     | What it shows                                                                                                                                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chip     | 40 px high and round at the ends, with a hairline border, the label in small semibold type, and an optional `lead` before it: an icon, an avatar or a pair of avatars. A label too long for its row ends in an ellipsis     |
| Chosen   | A toggle chip that is on takes the accent's soft fill, its strong border and its text colour, and a check takes the place of its lead, or comes before the label when it has none, so the state never rests on colour alone |
| Group    | `ChipGroup`'s label above the chips, as a field's label, and the chips 8 px apart                                                                                                                                           |
| Disabled | The border, the lead and the label greyed out, and a pointer that says the chip cannot be used                                                                                                                              |

A toggle chip is the browser's own checkbox inside a `label`, for the same reason as `Checkbox` and `Switch`: it needs no script, works in a plain form, and a server component can render it within the strict content security policy of the web apps. A tap anywhere on the chip turns it on or off, and so does Space when it has the focus. Every prop goes to the input: `name`, `value`, `checked` or `defaultChecked`, `onChange`, `disabled` and `ref`, so React Hook Form's `register` works on it. Assistive technology reads it as a checkbox named by its label. The lead and the check are hidden from it.

With `type="radio"` and one `name`, a set of toggle chips is a single choice, such as Mustache's quick values beside the stepper of a juego's points. The set is one stop of the Tab key, and the arrow keys move through it and choose. A set where nothing is chosen is allowed, such as when the stepper holds a number that no chip offers.

An action chip is a button, a `type="button"` unless it is told otherwise, and holds no state: a chip that stays chosen is a toggle chip. Assistive technology reads it as a button named by its label.

`ChipGroup` is a `fieldset`, so assistive technology reads its chips as one group under its name, and `disabled` on it turns every chip inside off. `label` shows the name above the chips. A group whose name is already on the page, such as a card's label, takes `aria-labelledby` instead, and a group whose name shows nowhere takes `aria-label`. In forced colours, the borders take the system's text colour, a chosen chip's border takes the highlight colour, and the check still shows which chips are on.

### The alert

`Alert` is a box for a message the person has to see: a form that failed, a step that worked. A `warning` or a `danger` alert has the role `alert`, so a screen reader reads it as soon as it appears. An `info` or a `success` alert has the role `status`, which waits for a pause. It holds no script, so a server component can render it.

### The toast

`ToastProvider` and `useToast` show a short message after an action, such as Note saved, or +28 points with an Undo button. It is Base UI's toast. The message sits on the inverse surface, dark on a light page and light on a dark one, as Co-Live's mockups draw it, so it stands out from the page and from the cards. A check marks a `success` and an alert icon a `danger`.

- **Where it shows.** On a phone, the toasts fill the width at the bottom of the screen, 1 rem from its edges, and above the bottom bar when the app shell has one. From 600 px they sit 24 rem wide in the bottom corner where lines end, which is the right in English and Spanish, 1.5 rem from the edges. A new toast comes in below the others. At most three show at once, and a fourth hides the oldest.
- **How long it stays.** A toast closes by itself, after 5 seconds unless the app says otherwise. It waits while the pointer is over it, while the focus is inside it and while the window is in the background. A swipe down or to the side closes it on a touch screen, and Escape closes the one that has the focus. A click on its button runs the action and closes it. A toast has no close button, so a timeout of 0 or less throws an error: a message that has to stay belongs in an `Alert` on the page.
- **What assistive technology hears.** The toasts sit in a region named by `label`, in the page's language, such as Notifications, because Base UI's own name for it is English. A screen reader reads each new toast politely, once it finishes what it is saying. Base UI can read an urgent toast at once, but it then hides the toast from screen readers while the keyboard can still reach it, which axe rightly refuses. So `danger` changes the icon, not how it is read.
- **The keyboard.** A new toast leaves the focus where it was. F6 takes the focus to the toasts, and Tab then moves through them and their buttons.
- **The server.** The server sends nothing of it, because the toasts live in the browser alone. So the content security policy holds.

| Option        | What it does                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `message`     | What happened, in a few words, such as Note saved. It names the toast for assistive technology |
| `description` | An optional second line, in a smaller size                                                     |
| `tone`        | `neutral` by default, `success` with a check, or `danger` with an alert icon                   |
| `action`      | One button, such as Undo: its `label`, an optional `icon` and its `onClick`                    |
| `timeout`     | How long this toast stays, in milliseconds, in place of the provider's                         |

`show` returns the toast's id, which `close` takes to close it early. `ToastProvider` takes `label`, `timeout`, 5,000 milliseconds by default, and `limit`, 3 by default.

### The content of a page

Inside the navigation, every product's pages follow one look, as [record 0068](../../docs/adr/0068-every-product-follows-one-look-for-its-main-content.md) says. The handbook's page [The product look](../../docs/handbook/the-product-look.md) shows it in pictures. Twenty components draw it. A server component can render each. None of them holds state, except three that run in the browser too: `FlowMap` and `OpenLayer`, which remember the chosen flow, and `LayerStack`, whose page remembers the chosen layer. `PageSection` runs in the browser as well, because it makes the id that ties its title to it.

| Component                               | What it draws                                                                                                                                                                                                                                                                                                    |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageHeader` and `PageSection`          | The top of a page, with its title in bold and an optional muted label, description, status, breadcrumbs and end, larger on a site's inner page, and the parts of the page under their own headings                                                                                                               |
| `Pager`                                 | One of many pages of the same kind, such as a round of a competition: its title in bold over a muted line, in the middle, with an arrow to the page before at the start and one to the page after at the end                                                                                                     |
| `Tiles` and `Tile`                      | A few key numbers, each a small muted label over a bold number with figures of one width. Side by side in equal columns from 600 px wide. On a phone, one above the other, or as `layout` says. `Tiles` is a description list, so assistive technology reads each label with its number                          |
| `Card`                                  | One thing of a list, on a surface a step above the page with a hairline border: a muted label, then a row with the bold title at the start and a pill or one small button at its end. Other content goes below the row                                                                                           |
| `Pill`                                  | A state, in words, in a small rounded label: the accent's soft fill by default, and `neutral`, `info`, `success`, `warning` or `danger` for the rest. Its text stays on one line and ends in an ellipsis when it runs out of room                                                                                |
| `SegmentedControl` and `Segment`        | Two or more options side by side on a sunken track, the chosen one raised with a hairline ring                                                                                                                                                                                                                   |
| `List` and `ListRow`                    | Rows of one kind inside a card, with a hairline between them. A row holds an optional place number and lead, the title in semibold with an optional muted detail under it, an optional bold value, and an end such as a pill or a small button                                                                   |
| `Movement`                              | How far someone moved in a ranking, such as since the last round: a green arrow up or a red arrow down with the number of places, or a muted dash for no change                                                                                                                                                  |
| `DescriptionList` and `DescriptionItem` | Short facts, such as a round's official close or a run's open position. Each is a row with its label, small and muted, at the start and its value at the end, and a hairline between rows. In columns, a few facts sit side by side on a wide screen, split by hairlines                                         |
| `Disclosure`                            | A card that opens and closes: a row with the title in semibold, an optional muted end, such as a count, and a chevron that turns when it opens                                                                                                                                                                   |
| `Prose`                                 | A long text for reading, such as a project's story on the CV: large type at most 42 rem wide, bold section titles, lists with muted markers, and links underlined in the text's colour                                                                                                                           |
| `ActivityList` and `ActivityItem`       | What happened, newest first, such as a team's activity or a bot's log. Each row has a muted time, an optional pill and a sentence, with a hairline between rows                                                                                                                                                  |
| `Timeline` and `TimelineItem`           | A history, such as the jobs and the studies on a CV: dated entries, newest first, along a line with a ring for each, the latest filled with the accent. The dates sit above each title, and in a column at the start from 840 px. As rows, hairlines split the entries, and the dates sit at the end from 840 px |
| `EntryList` and `EntryItem`             | Things of one kind on a site's page, such as the projects on the CV: a row each, split by hairlines, with an icon or a logo at the start, the title in semibold, a text under it, and a state that sits under the text on a phone and at the end of the row from 840 px                                          |
| `FlowMap`                               | How a system works, such as the platform on the CV: its pieces in frames for the places they run in, and a button for each flow. The chosen flow's pieces are tinted and numbered, arrows join them, and its steps stand under the map, side by side on a wide page and one under the other on a phone           |
| `LayerStack`                            | What a system is made of, such as the projects on the CV: the shared parts as plates on top of each other, and the products as tiles on the last one. The chosen layer is solid, what it stands on is soft when it is a product, and the rest is ink on the page                                                 |
| `OpenLayer`                             | How one of those layers works, over the full width of its own page: its pieces seen straight from the front, under the page's title at the left and a flow and its button at the right. On a phone, the steps of the flow as a tower of small plates                                                             |
| `Table` and its parts                   | Rows of data under column headers, such as a run's orders or a pool's standings. Headers small, muted and semibold, numbers with figures of one width at the end, and a hairline between rows                                                                                                                    |
| `ProgressBar` and `Meter`               | How far along something is: a bar 8 px high on a sunken track, filled with the accent from its start. `ProgressBar` is for a job that runs, and `Meter` for an amount out of a known whole, with an optional mark at a target, such as a person's share                                                          |
| `EmptyState`                            | What a list, a card or a page shows when it has nothing yet, such as a bot's runs before the first, or a search that finds nothing: an optional icon in a muted circle, a semibold title, a muted line under it and the action that adds the first entry, centred                                                |

Every page starts with a `PageHeader`. Its `title` is the page's one `h1`, bold and 24 px. A `label` above it, small and muted, says where the page belongs, such as a round or a group, and a `description` under it says more, such as a run's pair and its start. `breadcrumbs` go over both on a deep page. The `end` holds a pill or a few buttons at the end of the title's line, and moves under the title when the two do not fit, as a long title does on a phone. The header belongs inside the page's `main`, where assistive technology does not read it as a second top bar.

A `status` sits beside the title, such as a pill that says a project is live, and moves under the title when the two do not fit. `size="lg"` is for a site's inner page, such as a project's: the title is 30 px on a phone and 36 px from 600 px wide, balanced over its lines, the label is 15 px, and the description is 17 px and no wider than the reading width.

A `PageSection` is a part of the page under its own `h2`. Its title also names the section for assistive technology, which lists the named parts of a page, so a person can jump to one. A section whose title says too little takes its name from `aria-label` or `aria-labelledby` instead. Two sections of one page need two different names. The title is as bold and as large as a card's title, with a little more room under it, for a list or a table. With `variant="label"` the title is small, muted and semibold instead, for a group of cards that carry their own bold titles, so the titles do not compete. The `end` holds a count or a pill, small and muted. The section sets only the space inside it: the space between sections is the page's own. A card's title can be a section's heading too: put an `h2` in it, and the heading keeps the title's look.

`size="lg"` is for the parts of a site's inner page, whose own title is larger too: the section's title is 24 px, balanced over its lines, with 20 px under it.

With `layout="aside"`, a section reads as a chapter of a long page, such as the CV's Experience or Contact. A hairline rule runs above it, and it has room of its own above and below, 40 px, and 48 px from 840 px. Up to 840 px the title sits above the content, as in a stacked section. From 840 px the title, with its `end` under it, sits in a column 12 rem wide at the start, and the content fills the rest beside it. The content sits in a `div` of its own, `ds-page-section__body`, so any number of children stays in the second column. Use it with `variant="label"`, so the column holds a quiet label and the content carries the bold titles.

A `Pager` steps through pages of one kind that follow each other, such as the rounds of a competition, the matchdays of a league or the weeks of a year. `title` says which one is open, in the look of a section's title. It can be that section's heading too: put an `h2` in it. `detail` is a muted line under it, such as the number of matches and their dates. `previous` and `next` are the pages beside it. Each has a `label`, the name of that page, such as Group matchday 1, because an arrow says nothing to assistive technology. With `href` a side is a link, and with `render` it is a router's link, or a `button` on a page that changes without a new address.

Leave out the side with nothing behind it. Its arrow stays in its place, greyed, so the other one never moves while a person steps through. It is only drawn: nothing can press it, the keyboard passes it by, and assistive technology skips it. The pager is a navigation landmark, named by its `label`, such as Rounds. An arrow is 40 px, and 48 px on a touch screen. A long title wraps between the two, also on a phone 320 px wide. Like a `ListRow`, the pager clones the element it is given, so it needs no script in the browser.

None of them casts a shadow, because a shadow belongs to what floats over the page, such as a menu or a dialog. A number keeps the default text colour, and a pill beside it says the state, so the state never rests on colour alone.

From 600 px wide, `Tiles` puts every tile in one row of equal columns. On a phone, its `layout` decides:

| `layout`            | On a phone                                                          | For                                                                     |
| ------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `stack`, by default | One tile above the other, each the whole width                      | Numbers with long labels or values                                      |
| `pairs`             | Two tiles to a row. A last tile without a partner takes a whole row | Four numbers, such as a round's entered, hits, misses and best possible |
| `row`               | Every tile in one row, in equal columns                             | Two or three short numbers, such as You 79 and Ane 86                   |

A link in a card's title opens from anywhere on the card: the link stretches over it, and its focus ring goes around the whole card. That includes the card's text and an icon at the end of the row, such as an arrow. A link, a button or a field in the content or at the end still works on its own. A card holds one such link.

In a card, a `List` reaches the card's edges, and the start of each row lines up with the card's title. A hairline separates the rows from the title. At the top of a card without a title, the first row's corners follow the card's. A `ListRow` is one of three kinds:

| Kind             | How                                               | What it is                                                 |
| ---------------- | ------------------------------------------------- | ---------------------------------------------------------- |
| Plain            | Neither `href` nor `render`                       | A row that only shows. A pill or a small button can end it |
| A link           | `href`                                            | An `a` that opens from anywhere on the row                 |
| Through `render` | A router's link, or a `button` that opens a sheet | That element, with the row's class and its parts inside    |

A row that is a link or a button holds no other link or button, so actions go on a plain row. A setting that takes effect at once is a `SwitchRow`, a row of the same look with a switch at its end, which [the fields](#the-fields) describe. `current` says `aria-current="true"` and tints the row with the accent's soft fill, for the group open now or the person's own row in standings. Every row is at least 48 px high, enough for a finger. A long title or detail wraps onto more lines, so no word is cut, and a value of 0 still shows. Through `render`, the row clones the element it is given, so it needs no script in the browser. Two things in `lead`, such as a `Movement` and an `Avatar`, stand 12 px apart.

A `Movement` says how far someone moved since the last time, such as a member of a pool since the last round. `by` is the number of places: above 0 it draws an arrow up and the number, below 0 an arrow down and the number, and at 0 a dash. `label` holds the words that assistive technology reads in its place, such as Up 2, in the page's language. The arrow says the direction, so nothing rests on colour, and both colours read at 4.5:1 or better on every surface of a row, also under the pointer. In a `ListRow`, put it first in `lead`, before the avatar. In a `Table`, give it a column of its own, whose header holds its name in a `ds-visually-hidden` span. It is as wide as an arrow and two figures, so what follows it lines up from row to row.

A `DescriptionList` keeps short values, such as a date or a score, on the same line as their labels, at the end of the row. A value too long to sit beside its label moves under it and starts at the same edge, so a sentence reads from its start on a phone and on a computer. `total` marks a last row that adds up the rows above, such as the points of a match, with its label and value in semibold and the default text colour. In a card, the first row starts right under the title and the last row ends at the card's padding. `layout="columns"` is for a few facts about one thing, such as a project's role, dates, stack and code under its header. Below 840 px each fact is a row, with a hairline above the list and under each row: the labels sit in a column at least 80 px wide and as wide as the longest, and the values beside them in medium weight, with the line height of running text. From 840 px the facts sit side by side in equal columns, each label over its value, split by hairlines. A link in a value takes the text's colour and an underline, and an icon in it, such as the arrow of a link that leaves the site, is 16 px and follows the last word, also when the link takes two lines. Put the last word and the icon in a `span` that does not wrap, so that the icon never stands on a line of its own. It is a description list, so assistive technology reads each label with its value. It holds no script, so a server component can render it.

A `Disclosure` keeps part of a page closed until it is needed, such as the groups of a pool's points for player actions. It is the browser's own `details` element, and its `summary` is the title row: a tap or a click anywhere on the row opens or closes it, and so do Enter and Space when the row has the focus. Assistive technology reads the row's text and whether it is open. It needs no script, so it works before the page's script runs, and a server component can render it. That is why it is not Base UI's collapsible, whose button does nothing until the script runs. `title` is the row's text, in semibold. `end` adds muted text before the chevron, such as how many settings of the group are on. `open` opens it at first, and `onToggle` runs each time it opens or closes. Inside, the content sits 12 px from the frame at the top and bottom and 16 px at the sides, under a hairline. A `List` reaches the frame's edges instead, as in a card, and the start of each row lines up with the title. The chevron turns when it opens, at once when the system asks for reduced motion. In forced colours, the row takes the browser's own colours for a summary, and its focus ring the highlight colour.

An `ActivityList` shows what happened, newest first, such as Kini's latest results, a group's activity or a run's log. It is an ordered list, and each `ActivityItem` is one event. Its `time` is what shows, such as 19:38, Mon or Oct 12, small and muted with figures of one width. Its `dateTime` says the same for machines, in a `time` element. The times share one column, as wide as the longest, so every sentence starts at the same edge. `kind` adds a pill, such as Filled or Signal, in a second column, and on a phone a list with pills moves each sentence under its time and pill. In a card, the first row starts right under the title and the last ends at the card's padding, as in a description list. A log that grows while the page is open goes inside an element with `role="log"` and a name, so a screen reader reads each new line once.

A `Table` shows rows of data under column headers, such as a run's orders or a pool's standings. Its `caption` names it. The caption is hidden on screen, because a card's title or the page's heading already says it, and assistive technology reads it as the table's name. Headers are small, muted and semibold. `numeric` on a header and on the cells below it gives figures of one width, aligned at the end. `rowHeader` makes a cell the header of its row, such as a member's name, in semibold. `current` on a row says `aria-current="true"` and tints it with the accent's soft fill, such as the person's own row in standings. A row in `TableFoot` adds up the rows above, in semibold under a stronger line. A link in a cell is semibold, in the text's colour, and underlined under the pointer. On its own, the table sits in a frame with a hairline border and a card's corners. In a card, it reaches the card's edges like a `List`, and its first column lines up with the card's title. In forced colours, the current row takes an outline in the system's highlight colour.

A table has two layouts. `scroll`, the default, keeps each row on one line. When the table is wider than the page, it scrolls sideways inside its frame, and the page itself never does. `stack` lets long text wrap, and below 600 px it turns each row into a block, as the trading bot's runs show on a phone: the row's header on top as its title, then one line for each cell, with its `label`, small and muted, at the start and its value at the end. A value too long for that starts under its label. A cell marked `prose`, such as the reasons in the CV's tables, always does, so short and long sentences line up. In both, the frame is a `figure` named by the caption, and it takes the keyboard's focus, so the arrow keys scroll a table that is wider than the page. A `figure` is no landmark, so a table can share the title of the `PageSection` around it.

A `ProgressBar` shows how far a job has run, such as a backtest or the download of a year of prices. A `Meter` shows an amount out of a known whole, such as a person's points this week out of 60, or the points a home has toward its goal. Assistive technology reads the first as a progress bar and the second as a meter, so pick by what the number is, not by how it looks. Both take `value` and `max`, which is 100 unless said, and keep the value between 0 and `max`. Each needs a name, from `aria-label`, or from `aria-labelledby` and a heading or title on the page. When the number is not a percentage, such as 30 points, `aria-valuetext` says it in words.

`target` adds a mark to a meter, such as at a person's share of the week: a line in the default text colour that reaches 4 px above and below the bar. The mark is only drawn, so say the target in words too, such as in a hint that `aria-describedby` names. The bar takes the width of the place it is in: the whole width of a card, or the room a row leaves it beside a label such as 42 %. The fill takes `chart-highlight`, the product's accent as charts draw it, because a drawing that carries a value needs 3:1 against what is around it. The buttons' solid accent falls below that against the track in four of the eight colour sets: the template's, Gpool's and the CV's light colours, and the trading bot's dark ones. When the value changes, the fill slides to it, unless the person asked for less motion. In forced colours, the track is outlined, the fill takes the highlight colour and the mark the text colour.

Neither holds state or script, so a server component can render each. The browser's own `progress` or `meter` element carries the value for assistive technology, invisible in the same place as the bar. The fill and the mark are empty `svg` elements, sized by their `width` attribute. An inline `style` attribute would be simpler, but the strict content security policy of the web apps blocks it in the server's markup, and a `width` attribute is not a style.

An `EmptyState` fills a list, a card or a page that has nothing to show yet, such as a bot's runs before the first run, or a search that finds nothing. Its `title` says what is missing in a few words, such as "No runs yet". `description` says what will show there, or how to find it, and `actions` hold the action that adds the first entry. `icon` puts an icon from the set above the title, in a circle on the sunken fill. Every part is centred, with 32 px above and below, and the line under the title keeps within the measure. The title is a `div`, so put a heading inside it, such as an `h2`, when the empty state is a part of the page that has no heading of its own. When it replaces results without a new page, such as after a search in the page's script, give it `role="status"`, so assistive technology reads it out. It holds no state, so a server component can render it.

`SegmentedControl` is a `fieldset` named by its label, so assistive technology reads the options as one group, and `disabled` on it turns every option off. A `Segment` is one of two things:

| Kind                     | When                                                                | What it says                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A button                 | A choice on the page, such as the view of a list                    | `aria-pressed`, true on the chosen one. It is a `type="button"` unless it is told otherwise, so in a form it can be a submit button with a `name` and a `value` |
| A link, through `render` | A choice with its own address, such as a filter in the query string | `aria-current="page"` on the current one, so the choice can be shared and reloaded                                                                              |

The control is not Base UI's toggle group or radio group. The toggle group does nothing before the page's script runs, and the radio renders its hidden input with an inline `style` attribute, which the strict content security policy of the web apps blocks. A plain button in a form and a plain link work before any script loads. Each option is a stop of the Tab key. An option is 24 px high in a track of 32 px, and 40 px in a track of 48 px on a touch screen. The track is as wide as its options, also in a column that stretches what it holds, and when the options do not fit, it scrolls sideways.

### The prose

`Prose` sets a long text for reading, such as the story of a project on the CV. It takes plain elements, so a page writes its text as headings, paragraphs and lists, or renders it from Markdown.

- The text is large, `font-size-lg`, at the normal line height, and at most 42 rem wide, the measure.
- An `h2` starts a part, in bold at `font-size-xl`, with `space-10` above it and `space-3` under it. An `h3` starts a smaller part, in semibold, with `space-8` above it.
- Paragraphs and lists sit `space-4` apart. A list's points sit `space-2` apart, with muted markers.
- A link keeps the colour of the text around it and is underlined, so its line tells it apart, not its colour alone.

The first element has no space above it and the last none under it, so the prose sits in a page section like any other part. It holds no state, so a server component can render it.

### The hero

The first page of a site, such as the page Kini or Mustache shows to someone who has not signed in, starts with a `Hero`. Its `title` is the page's one `h1`: a statement in display type, bold and tight, that balances its lines. It is 36 px high on a phone and 46 px from 600 px wide, halfway between the two display sizes. From 840 px wide, a hero with no picture beside it has the whole measure for the statement, so it sets the statement at the larger display size, 56 px. A `label` above it, muted, says who the product is for, and a `description` under it, large and muted, says what it does. `search` puts a search bar under the description, at most 40 rem wide, with 32 px above and below it, as on the CV's first page. `actions` hold one solid call to action and, at most, a soft second one, 8 px apart, as in every row of buttons. `align="center"` centres the text, the search bar and the actions from 600 px wide, for a hero that stands alone at the top of a page, as the CV's does. On a phone its text stays at the start, like the rest of the page. `lead` puts something above the label, such as the product's logo. `media` puts a picture beside the text from 840 px wide, such as a sample of the product, and under the text on a narrower screen. The text keeps within the measure, 42 rem, so the statement never runs across a wide screen. The hero holds no state, so a server component can render it.

### The rest of a site's first page

Under the hero, and beside it, a first page has three more parts. The story "A whole front page" of the hero shows them together. None of them holds state, so a server component can render the page.

`Points` says in two to four `Point`s what a person can do with the product. Each has an icon, a title of two to four words, and one sentence. The titles are the `h2`s of the page. On a phone they stand one above the other, each with its icon at the start. From 600 px wide they stand side by side in equal columns, each with its icon on top.

`AppPicture` shows the app before a person has an account, in the hero's `media`. It is not an image file. It is a small window drawn with the app's own components, so it takes the product's colours, follows light and dark, stays sharp, and changes when the components change. `start` holds the logo and the name of a group, `end` an avatar, and `title` the name of the page. Its `label` says what it shows, such as "The matchday of an office pool, as an example". Assistive technology reads that label and nothing inside, and the keyboard and the mouse pass over it, because its buttons do nothing. The names and the numbers in it are made up, so the label says that it is an example.

`SiteFoot` closes the page, in the `foot` of `AppShell`: the logo and the name of the product at the start, and a few words at the end, such as who made it. It is as wide as the page, with a hairline above it.

### The sign-in pages

`SignInFrame` frames each page of the way in: sign in, sign up, the code of the second step, and a new password. They all look the same, so a person knows they are still in the same place. The logo leads back to the start page. The `title` is the page's one `h1`, and an optional `description` says what to do. The card holds what the page asks, 25 rem wide at most, and as wide as the screen allows on a phone. `foot` is one line under the card for the other way, such as "No account yet? Create one". The frame fills the height of `main`, so the card stands in the middle of a tall screen, and the page scrolls on a low one.

The parts of the card come from the page: Google and the passkey first, because they need no typing, then a `Divider`, then the email and the password. In the card, a button's icon is 20 px, as large as Google's mark, so all the ways look equal.

`GoogleButton` starts a sign-in with Google. Google says how such a button looks on [its page for it](https://developers.google.com/identity/branding-guidelines), read on 2026-12-30, and the part keeps those rules:

- **The mark keeps its own four colours**, on Google's white or Google's near black, never on another colour. Its shape is the one that Google's own button tool writes. Google's page also names a newer mark, whose colours run into each other, which comes only as a download.
- **The colours of the button are Google's**, one set for the light mode and one for the dark. They are tokens, `--ds-color-google-bg` and the three beside it, the same in every product.
- **The words say Google and what happens:** "Continue with Google", "Sign in with Google" or "Sign up with Google", in the page's language.
- **It is as easy to see as the other ways to sign in**: the same size, with the same weight on the page.

One rule is not kept: Google asks for its own font, Google Sans, and the button uses the platform's Mona Sans, as every other button does.

### The avatar

`Avatar` shows a person: the initials of their name, or their photo, in a circle. Every avatar has the same colour, the product's accent text on its soft accent, as on the account menu's button, so nobody picks a colour, as [record 0085](../../docs/adr/0085-every-avatar-has-one-colour-and-nobody-picks-one.md) says. The initials come from the name the way the account menu makes them: the first letters of the first and the last word, so "Ada Lovelace" gives AL and "Ana" gives A. The stylesheet draws them from a data attribute.

It is Base UI's avatar. With `src`, the photo loads in place over the initials, which show while it loads and stay when it fails. The photo is part of the page the server sends, so it starts loading before the page's script runs, and the avatar needs no inline style, so the content security policy holds.

An avatar usually sits beside the person's name, in a row or in a select, so assistive technology skips it and reads the name once. An avatar that stands alone takes a `label`, which assistive technology reads.

| Prop       | What it does                                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | The person's or the group's name, which gives the initials                                                                            |
| `initials` | Initials by hand, in place of the ones from the name, such as only the first letter                                                   |
| `label`    | The name that assistive technology reads, for an avatar that stands alone. Without it, the avatar is hidden from assistive technology |
| `src`      | The address of a photo. The initials show while it loads and when it fails                                                            |
| `size`     | `md`, 32 px, by default; `sm`, 24 px, such as in a select; `lg`, 48 px                                                                |
| `shape`    | `round` by default, or `square` with small rounded corners, for a group such as a team or a pool                                      |
| `ref`      | The avatar's element                                                                                                                  |

`AvatarGroup` overlaps two or more avatars of one size, such as a pair at the Mus table. Each avatar has a ring in the colour of the surface under it, so the overlap shows: a card's colour by default, and the page's with `surface="page"`. Assistive technology reads the group as one picture, named by its `label`, such as "Ana and Ben", so the avatars inside take no label.

### The badge

`Badge` marks something new or waiting for the person: a count, such as 3 picks still missing, or a dot with no number, such as a round whose matches are not set. It is a small round label in the danger role's text colour, with the page's colour inside, as Material Design draws its badges in its error colour. A count is 20 px high and grows with its figures, which all have one width. A dot is 8 px across. Above `max`, 99 unless said, a count shows as 99+. A count of 0 or less shows nothing, so the app can pass the number it has.

The badge is only drawn, and assistive technology skips it. Its meaning goes into words, in one of three ways:

| Where                                         | How                                                                                                                               | What assistive technology reads                                                                                   |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| A place of `AppNav`, `SideNav` or `NavDrawer` | The place's `badge`: its `count`, or no count for a dot, and its `label`, the words, such as "3 shared with you"                  | The place's label as the link's name, then the words as its description, such as "Notes, link, 3 shared with you" |
| An icon button                                | A `Badge` after the `Icon` inside the `Button`, and the words in the button's `aria-label`, such as "Account, 2 requests to join" | The button's name, which holds the number the badge shows. For 99+, write "more than 99"                          |
| The button of `AccountMenu`                   | The menu's `badge`, with the same two parts as a place's                                                                          | The button's name, then the words, such as "Your account, Ada Lovelace, 3 results missing"                        |

A place's name stays its visible label, so speech input finds the link by what it shows, and a test that finds the link by its name still finds it when the count changes. The words sit in the link, hidden, and the link points to them with `aria-describedby`. axe holds a name set with `aria-label` to the text on the screen, in the same order. An icon button shows no other text, so its name holds the badge's number.

In the bottom bar and the rail, the badge sits on the icon's top corner at the end of the line: a count starts at the icon's middle and 4 px above its top, and a dot sits inside the corner. In the sidebar and the drawer, it sits at the end of the row, 12 px from its edge, and a long label ends in an ellipsis before it. On an icon button, a count starts at the icon's middle and 8 px above it. On the account menu, a count starts 12 px before the avatar's end and 8 px above it, so the initials stay readable, and a dot sits inside the corner. In forced colours, the badge takes the text colour, with the page's colour inside. It holds no state, no script and no inline style, so a server component can render it.

### The timeline

`Timeline` shows a history, such as the jobs and the studies on the CV: an ordered list of `TimelineItem`s, newest first. Each entry has its `dates`, a `title` and, when it has them, a `place` and content.

- `dates` says when it happened. Put each date in a `time` element with its `dateTime`, such as `<time dateTime="2023-04">April 2023</time>`, so that the dates are real dates for search engines and assistive technology.
- `title` says what it was, such as the job's name. It is a level-three heading, because a timeline sits under a section's level-two title.
- `place` is the muted line under the title: the company or the school in a `strong`, which shows in the normal text colour, then the town, as in "**Harbour Labs** · Remote".
- The content is what was done: paragraphs, and lists whose points are muted.

A line runs down the start, with a ring for each entry, and the first ring, the latest entry's, is filled with the accent. Each ring reaches 8 px beyond each side of the line, 17 px in all, so its edges fall on whole pixels as the line's do, and the browser draws it centred on the line at every screen density. A ring an even number of pixels wide would sit half a pixel to one side of a 1 px line. Up to 840 px wide the dates sit above the title. From 840 px they sit in a column 12 rem wide at the start, aligned to its end, and the line runs between them and the entries. The rings are only drawn, so assistive technology skips them and reads the list, with its number of entries. The timeline holds no state, so a server component can render it.

With `variant="rows"`, the timeline drops the line and the rings, for a page whose sections already carry a rule, such as a `PageSection` with `layout="aside"`. Hairlines split the entries, with 20 px of room on each side, and none above the first or below the last. The dates take the monospaced font, on one line. Up to 840 px they sit above the title. From 840 px they sit at the end of the row, level with the title's first line, and the entry takes the rest of the width. The markup stays the same ordered list, with the dates before each title.

### The entry list

`EntryList` shows things of one kind on a site's page, such as the projects on the CV: a list of `EntryItem`s, one under the other, split by hairlines with 20 px of room on each side. It has no surface of its own, so it suits a page whose sections already carry a rule, such as a `PageSection` with `layout="aside"`. Inside an app's card use `List`, and for a history with dates use `Timeline`.

- `title` names the thing. It is a level-three heading, because the list sits under a section's level-two title. A link in it opens from anywhere on the row, and its focus ring goes round the whole row. A link or a button in the content or at the end still works on its own.
- `lead` is a small picture at the start, such as an `IconTile` with an icon or a product's logo.
- The content says more, such as a sentence and the tools behind it, at most 42 rem wide.
- `end` says the state, such as a `Pill` with Live. Up to 840 px wide it sits under the content. From 840 px it sits at the end of the row, level with the title.

The list holds no state, so a server component can render it.

### The flow map

`FlowMap` shows how a system works on one map, such as the platform on the CV. Its pieces, the apps and the services, stand in frames that say where each one runs. A button for each flow, such as a visit or a deploy, lights up the pieces that the flow passes. They take numbers, arrows join them, and the flow's steps stand under the map as text. The first flow shows from the start.

| Prop     | What it holds                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `label`  | The words beside the buttons, such as Show me. They also name the group of buttons                                              |
| `pieces` | Every piece of the map: an `id`, an `icon` from the list and a short `name`                                                     |
| `places` | The frames: an `id`, a short `name` and the ids of the `pieces` inside                                                          |
| `wide`   | The map on a wide page, in rows of six cells: a piece's id, or a dot where nothing stands                                       |
| `narrow` | The same map on a phone, in rows of three cells                                                                                 |
| `flows`  | The flows: an `id`, the `label` of the button, a `title`, a `text`, the `steps`, and an optional `note` with an icon under them |

- **The map is written, not drawn.** The rows say which piece stands beside which, and the component works out the frames, the names and the arrows from them. The pieces of a place fill a block of cells, and no other piece stands among them.
- **Steps.** Each step names its `piece`, and its `text` says what happens there. The arrow comes from the step before. `after` names other pieces instead: several, when more than one arrow arrives, or none, with `[]`, for a step that starts on its own. A flow stops at each piece once.
- **Arrows.** An arrow runs straight, around a corner or along the lanes between the rows and the columns, never through a piece. It takes the way that crosses the fewest other places. Of two such ways, it takes the one that does not leave a piece where another arrow arrives, then the one with fewer corners, then the shorter one.
- **A wrong map throws.** A row with too few cells, a piece that is missing or stands twice, a stranger among the pieces of a place, or a flow without a free way stops the render, with the names of the layout and of the piece. Every flow is checked on both layouts, not only the one that shows, so the page's first test finds the mistake.
- **Room.** The map follows its own width, not the screen's. From 44 rem, 704 px, it is the wide one, and below that the narrow one, at most 28 rem wide. On a phone of 320 px a piece is 76 px wide, in letters of 12 px, so a name is one or two words of about ten letters at most. A name of two words takes two lines when it would come closer than 4 px to its piece's edge, and it breaks between the words: left to itself, Safari cuts Systems Manag-er. A single long word may use the whole width. When it is still too long, it breaks where the browser hyphenates its language, or at a soft hyphen in the name. Safari does not hyphenate Basque, so a long Basque word needs one. A place's name of up to seven letters stays clear of the arrows on a phone of 390 px.
- **Reading it.** Assistive technology skips the drawing and reads the same in words: the flow's title, a level-three heading, because a map sits under a section's level-two title, and the steps as a numbered list. Each button says whether it is pressed. The page that the server sends holds the text of every flow, with those not chosen `hidden`.
- **Motion.** The arrows draw themselves one after the other, in a little over a second. When the system asks for less motion, they are there at once.
- **Policy.** The frames and the arrows are one `svg`, placed by its own attributes. An inline `style` would be simpler, but the strict content security policy of the web apps blocks it.

The map remembers the chosen flow, so it runs in the browser too. Its props are text and plain data, so a server component can render it and pass them. `FlowMapPiece`, `FlowMapPlace`, `FlowMapFlow` and `FlowMapStep` are the types of that data, for a product that keeps its maps in a file of their own.

### The layer stack

`LayerStack` draws what a system is made of, such as the projects on the CV's first screen. The shared parts are plates, each on the one under it, and the products are tiles, side by side on the last plate. One layer is chosen. It is filled with the accent, and the stack opens above it. When a product is chosen, every plate under it takes the accent's soft fill, because it stands on all of them. The rest is ink on the page.

| Prop         | What it holds                                                                                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`      | The name of the drawing, such as Projects                                                                                                                                                                              |
| `layers`     | The layers, from the bottom up: an `id`, a `name`, a `note` such as Shared service, and the `href` of its page. A layer with a `logo` is a tile, and any other is a plate. `planned` marks one that does not exist yet |
| `chosen`     | The id of the chosen layer. The page keeps it, so it can show that layer's words beside the drawing                                                                                                                    |
| `onChoose`   | Takes the id of the layer that is chosen next                                                                                                                                                                          |
| `onOpen`     | Takes the click and the id when a layer is opened, for a page that lets the layer travel first. Without it, the link opens its page                                                                                    |
| `marked`     | The ids of the layers to fill in place of the chosen one, such as the ones an answer speaks about. The stack is closed meanwhile                                                                                       |
| `leaving`    | Lets the chosen layer travel to the middle of the window while the others fly off, on the way to its page                                                                                                              |
| `landing`    | Where the middle of that layer lands, in px from the top of the window: 600, unless it says otherwise                                                                                                                  |
| `onGone`     | Is called when the way is over, so the page can open the next one                                                                                                                                                      |
| `renderLink` | Gives a layer its link, such as the router's own. Without it, the layer is an `a`                                                                                                                                      |

- **Choosing and opening.** The mouse over a layer chooses it, and so does the Tab key. A press opens its page. A finger cannot point first, so its first tap chooses a layer and its second tap opens it. A press with a key held, such as Command, stays the browser's.
- **A planned layer** is dashed. A press only chooses it. Its `href` is the place on the same page that tells about it, for a visitor whose script has not run.
- **Room.** The stack holds up to 5 plates and 16 tiles, and throws past that. The drawing keeps its size and the tiles shrink instead: two to a side up to 4 of them, three up to 9, and four up to 16. The names of up to 9 tiles show. Below a width of 25 rem, 400 px, the notes are left out, and only the names of up to 4 tiles show. Every name and note stays in its link's label.
- **Names.** A plate has room for a name of about 15 letters, and a tile for about 10, such as Trading bot. A longer one runs over the edge.
- **Reading it.** The drawing is a `nav`, and each layer a link named by its name and its note, with `aria-current` on the chosen one. A ring in the focus colour runs around the layer that has the focus.
- **Motion.** The layers settle one after the other when the page opens, and the stack opens in a third of a second. When the system asks for less motion, both happen at once, and so does the end of `leaving`.
- **Policy.** The drawing is one `svg`, placed by its own attributes, because the strict content security policy of the web apps blocks an inline `style` in the server's markup. The way of a leaving layer is known only in the browser, and the script sets it there, which the policy allows.

`LayerStackPicture` draws the same stack for a link picture, the one that a chat shows under a shared address. It takes the `layers`, the `chosen` one, a `width` in px, a `theme` from `@zigordev/tokens/native` and a `style` for its place on the picture. Every word is a `div` of its own, laid on its layer, because `next/og` draws no text inside an `svg`. The route that draws the picture loads the product's typeface.

`LayerStackLayer` and `LayerStackLogo` are the types of a layer and of its logo, whose `path` is the `d` of the product's `logo/mark.svg`.

### The opened layer

`OpenLayer` draws how one layer of the stack works, at the top of the layer's own page, such as a project's page on the CV. Its pieces, the apps and the services, stand on grounds that say where each one runs. The stack shows its layers from a corner. An opened one is seen straight from the front, so every name stands level and every arrow runs straight. A button for each flow, such as a visit or a deploy, marks the pieces that the flow passes. They take the accent and a number, arrows join them, and the flow's steps stand under the drawing as text. The first flow shows from the start.

It takes the `label`, the `pieces`, the `places` and the `flows` of [the flow map](#the-flow-map), and two props of its own:

| Prop       | What it holds                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `rows`     | The drawing, in up to four rows of six cells: a piece's id, or a dot where nothing stands                                            |
| `children` | The top of the page: its breadcrumbs, its title and a line or two about the layer. On a wide page the chosen flow stands beside them |

Use it for a page of its own, one that a layer of a stack leads to. For a system inside a longer page, among cards and tables, the flow map is the quieter drawing.

- **The drawing is written, not drawn**, as the map's rows are. A wrong one throws in the same way, with the name of the piece, and a fifth row throws too, because the names would get too small to read.
- **Names.** A piece's name stays on one line and has room for about 15 letters. From 15 letters on it is drawn a little narrower. Names with many wide letters, such as m and w, have to be shorter.
- **Arrows** find their way as on the map. They keep clear of the names of the places too, and a name moves along its ground when that leaves an arrow free. Arrows take `color-accent-line`, which shows on the page and on the grounds at 3:1 or more in every product.
- **Room.** The layer follows its own width, not the screen's. From 55 rem, 880 px, the drawing shows over the whole width. The top of the page stands above it at the left, the buttons and the chosen flow at the right, and the steps side by side under it. That row is as high as the longest flow needs, so the buttons and the drawing keep their place when another flow is chosen. Below 55 rem there is no room for the drawing, and the steps stand as a tower of small plates, each with its number, its name and its text.
- **Pointing.** The mouse over a numbered piece marks its step, and the mouse over a step lifts its piece.
- **Reading it.** Assistive technology skips the drawing and reads the same in words: the flow's title, a level-two heading, because the page's own title is inside the layer, and the steps as a numbered list. Each button says whether it is pressed. The page that the server sends holds the text of every flow, with those not chosen `hidden`.
- **Motion.** The layer turns from the stack's view to the front, grows to its size and cools from the accent to the page's colour, as if the stack's layer had just landed. The pieces rise, the arrows draw themselves, and a light runs along them twice. When the system asks for less motion, everything is there at once, and no light runs.
- **High contrast.** When the system puts its own colours in place of the page's, as a contrast theme of Windows does, the drawing takes them too. The pieces and the button of the chosen flow take the system's highlight colour.
- **Policy.** The drawing is one `svg`, placed by its own attributes, for the same reason as the stack's.

### The stories, which are the tests

Each component has a `*.stories.tsx` beside it. A story is one state of the component, and its `play` function is a test: it clicks, types and checks, as a person would.

A story's own pointer does not reach the browser's `:hover`. `seenWhen` in `.storybook/looks.ts` therefore puts the page's rules into one of three states, `under a mouse`, `under a finger` or `after a tap`, and hands back what the story reads there, such as the colour of a row. `contrast` in the same file gives the ratio between two colours.

Storybook's Vitest addon turns every story into a browser test, which runs in Chromium through Playwright ten times: in the template's colours and in those of gpool, trading-bot, the CV and Kini, each in light and in dark. After each story, axe checks the page, and any finding fails the story, contrast included. The run measures coverage of `src` against the floor of 90%.

The fonts are there before the first story, in the tests and in the showroom. `.storybook/preview.tsx` loads every font it imports and waits for them, so a story can measure text at once, with no wait of its own. Without that, a busy machine can draw a story in a stand-in font, whose letters have another size, and the story then fails by a pixel. The story Fonts, under Utilities, fails when a font was not loaded in time.

| Where        | What runs                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------ |
| This Mac     | `pnpm --dir packages/ui run test:browser` in `toolkit`, and Storybook itself with `pnpm --dir packages/ui run storybook` |
| The pipeline | The Browser job, inside `mcr.microsoft.com/playwright`, pinned by its digest, in every pull request and every merge      |

The showroom runs on this Mac only. It is not published.

## How to use it

Add the package, with the fonts the tokens name:

```bash
pnpm add @zigordev/ui @fontsource-variable/mona-sans @fontsource-variable/jetbrains-mono
```

Load the stylesheet and the fonts once, at the root of the app:

```tsx
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import '@zigordev/ui/ui.css';
```

Then use the components:

```tsx
import {
  ActivityItem,
  ActivityList,
  Alert,
  Avatar,
  AvatarGroup,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  Chip,
  ChipGroup,
  CodeInput,
  DescriptionItem,
  DescriptionList,
  Disclosure,
  Divider,
  EmptyState,
  GoogleButton,
  Hero,
  Icon,
  LinkButton,
  List,
  ListRow,
  Meter,
  Movement,
  NumberStepper,
  PageHeader,
  PageSection,
  Pager,
  ProgressBar,
  RadioCard,
  RadioGroup,
  RadioRow,
  Select,
  SignInFrame,
  SwitchRow,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TextArea,
  TextField,
  ToggleChip,
} from '@zigordev/ui';

<Button onClick={save} loading={saving}>Save note</Button>
<Button variant="outline" tone="neutral" onClick={cancel}>Cancel</Button>
<Button iconOnly aria-label="Delete note" tone="danger" variant="ghost" onClick={remove}>
  <TrashIcon />
</Button>
<LinkButton href="/notes/new">New note</LinkButton>

<PageHeader
  label="Wednesday 17 December"
  title="Notes"
  end={<LinkButton href="/notes/new" size="sm">New note</LinkButton>}
/>
<PageSection title="Reminders" end="1 on">
  <List>
    <SwitchRow title="Push notifications" name="push" defaultChecked />
  </List>
</PageSection>
<Pager
  label="Rounds"
  title={<h2>Group matchday 2</h2>}
  detail="8 matches, 14 to 18 June"
  previous={{ label: 'Group matchday 1', href: '/matches/1' }}
  next={{ label: 'Group matchday 3', href: '/matches/3' }}
/>
<List aria-label="Standings">
  <ListRow
    href="/members/alex"
    position={3}
    lead={
      <>
        <Movement by={2} label="Up 2" />
        <Avatar name="Alex M." />
      </>
    }
    title="Alex M."
    value={79}
  />
</List>

<TextField label="Title" error={errors.title?.message} {...register('title')} />
<TextArea label="Body" rows={6} {...register('body')} />
<CodeInput label="Code" required {...register('code')} />
<Checkbox label="Done" {...register('done')} />
<CheckboxGroup label="Strategies it may use" columns={2}>
  <Checkbox label="EMA 20/50" value="ema-20-50" {...register('strategies')} />
  <Checkbox label="EMA 9/21" value="ema-9-21" {...register('strategies')} />
</CheckboxGroup>
<RadioGroup label="What kind of home?" columns={2}>
  <RadioCard name="kind" value="couple">Couple</RadioCard>
  <RadioCard name="kind" value="share" detail="Friends or strangers" defaultChecked>
    Flat share
  </RadioCard>
</RadioGroup>
<RadioGroup aria-label="To">
  <Card>
    <List>
      <RadioRow name="to" value="ben" title="Ben" lead={<Avatar name="Ben" />} defaultChecked />
      <RadioRow name="to" value="lucia" title="Lucía" lead={<Avatar name="Lucía" />} />
    </List>
  </Card>
</RadioGroup>
<Select label="Room" name="room" options={rooms} placeholder="Choose a room" />
<ChipGroup label="Rooms">
  <ToggleChip name="rooms" value="kitchen" defaultChecked>Kitchen</ToggleChip>
  <ToggleChip name="rooms" value="balcony">Balcony</ToggleChip>
  <Chip lead={<Icon name="plus" />} onClick={addRoom}>Add a room</Chip>
</ChipGroup>
<NumberStepper
  label="Juegos to win"
  decrementLabel="One juego fewer"
  incrementLabel="One juego more"
  name="juegos"
  defaultValue={3}
  min={1}
/>
<Alert tone="danger">The note was not saved.</Alert>
<ActivityList>
  <ActivityItem time="19:38" dateTime="2026-12-13T19:38">Marta: match 11, a hit.</ActivityItem>
</ActivityList>
<DescriptionList>
  <DescriptionItem label="Created" value="Wed 17 Dec, 09:40" />
  <DescriptionItem label="Words" value="1,240" />
</DescriptionList>
<Disclosure title="Attack" end="3 of 4 on" open>
  <List>
    <SwitchRow title="Goal" name="goal" defaultChecked />
    <SwitchRow title="Penalty goal" name="penalty" />
  </List>
</Disclosure>
<Table caption="Latest orders">
  <TableHead>
    <TableRow>
      <TableHeaderCell>Time</TableHeaderCell>
      <TableHeaderCell numeric>Price</TableHeaderCell>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell rowHeader>14:02</TableCell>
      <TableCell numeric>61,840.20</TableCell>
    </TableRow>
  </TableBody>
</Table>
<EmptyState
  icon={<Icon name="notebook-pen" />}
  title="No notes yet"
  description="Your notes show here, the newest first."
  actions={<LinkButton href="/notes/new">New note</LinkButton>}
/>
<ProgressBar value={62} aria-label="Filling in history" />
<Meter value={30} max={60} target={40} aria-label="Your points this week" aria-valuetext="30 points" />
<Avatar name="Ada Lovelace" src={photoUrl} />
<AvatarGroup label="Ana and Ben">
  <Avatar name="Ana" />
  <Avatar name="Ben" />
</AvatarGroup>
<Hero
  label="For peñas and groups of friends"
  title="La Quiniela, as a team."
  description="Each member sets the matches they own this round."
  actions={<LinkButton href="/start" size="lg">Start a team</LinkButton>}
  media={<RoundSample />}
/>
<SignInFrame
  logo={<a href="/" aria-label="Notebook, home"><img src="/icon.svg" alt="" width={56} height={56} /></a>}
  title="Sign in to Notebook"
  foot={<>No account yet? <a href="/sign-up">Create one</a></>}
>
  <GoogleButton onClick={withGoogle}>Continue with Google</GoogleButton>
  <Divider>or</Divider>
  <TextField label="Email" type="email" autoComplete="username" {...register('email')} />
  <TextField
    label="Password"
    labelEnd={<a href="/forgot-password">Forgot your password?</a>}
    type="password"
    autoComplete="current-password"
    {...register('password')}
  />
  <Button type="submit">Sign in</Button>
</SignInFrame>
```

A site's first page puts its parts in the shell, with the quiet bar and the foot:

```tsx
<AppShell
  skipLinkLabel={t('skipToContent')}
  topBar={
    <TopBar
      line={false}
      width="page"
      start={
        <LinkButton href="/" variant="ghost" tone="neutral">
          Gpool
        </LinkButton>
      }
      end={
        <LinkButton href="/sign-in" variant="ghost" size="sm">
          Sign in
        </LinkButton>
      }
    />
  }
  foot={
    <SiteFoot
      start="Gpool"
      end={
        <span>
          Made by <a href={site}>zigordev</a>
        </span>
      }
    />
  }
>
  <Hero
    title="Your football pool, counted for you."
    actions={
      <LinkButton href="/sign-up" size="lg">
        Start a pool
      </LinkButton>
    }
    media={
      <AppPicture
        label="A matchday in an office pool, as an example"
        start="Office pool"
        title="Matchday 12"
      >
        <Tiles layout="row">
          <Tile label="Points" value="117" />
          <Tile label="Position" value="3rd" />
        </Tiles>
      </AppPicture>
    }
  />
  <Points>
    <Point icon="list-checks" title="Pick each match">
      Choose the scores, up to kick-off.
    </Point>
    <Point icon="trophy" title="Follow the standings">
      The points count themselves.
    </Point>
  </Points>
</AppShell>;
```

Put `ToastProvider` once around the whole app, with the name of its region in the page's language. Any part of the page can then show a toast:

```tsx
<ToastProvider label="Notifications">
  <AppShell skipLinkLabel="Skip to content">{children}</AppShell>
</ToastProvider>;

const toast = useToast();
toast.show({
  message: 'Note deleted',
  tone: 'success',
  action: { label: 'Undo', icon: 'rotate-ccw', onClick: restore },
});
```

With Next.js, `LinkButton` hands its look to Next's own link:

```tsx
<LinkButton render={<Link href="/notes/new" />}>New note</LinkButton>;
```

So does each side of a `Pager`. A side is left out where the competition starts or ends:

```tsx
<Pager
  label={t('rounds')}
  title={<h2>{nameOf(round)}</h2>}
  detail={t('matches', { count: round.matches })}
  previous={before && { label: nameOf(before), render: <Link href={pathOf(before)} rel="prev" /> }}
  next={after && { label: nameOf(after), render: <Link href={pathOf(after)} rel="next" /> }}
/>;
```

The root layout frames every page in the shell. `AppNav` follows the address in the browser, so it sits in a small client component of the app:

```tsx
'use client';

import { AppNav, type Place } from '@zigordev/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navigation({ label, places }: { label: string; places: readonly Place[] }) {
  return (
    <AppNav
      label={label}
      places={places}
      pathname={usePathname()}
      renderLink={(place) => <Link href={place.href} />}
    />
  );
}
```

```tsx
<AppShell
  skipLinkLabel={t('skipToContent')}
  topBar={<TopBar start={<LinkButton render={<Link href="/" />}>{t('name')}</LinkButton>} />}
  nav={
    <Navigation
      label={t('mainPlaces')}
      places={[
        { href: '/', label: t('home'), icon: 'house' },
        { href: '/notes', label: t('notes'), icon: 'notebook-pen' },
      ]}
    />
  }
>
  {children}
</AppShell>;
```

A place takes a badge from numbers the app already has, with the words in the page's language. A place without one, or with a count of 0, shows none:

```tsx
const places: Place[] = [
  { href: '/', label: t('home'), icon: 'house' },
  {
    href: '/notes',
    label: t('notes'),
    icon: 'notebook-pen',
    badge: { count: shared, label: t('sharedWithYou', { count: shared }) },
  },
  {
    href: '/account',
    label: t('account'),
    icon: 'circle-user',
    badge: verified ? undefined : { label: t('emailNotVerified') },
  },
];
```

On an icon button, the badge follows the icon, and the button's name says the number:

```tsx
<Button iconOnly variant="ghost" tone="neutral" aria-label={t('requests', { count })}>
  <Icon name="circle-user" />
  <Badge count={count} />
</Button>;
```

The palette runs in the browser, with the router of the app, so it sits in a small client component too. The app passes the texts in its own language:

```tsx
'use client';

import { CommandPalette, type Place } from '@zigordev/ui';
import { useRouter } from 'next/navigation';

export function Palette({ places }: { places: readonly Place[] }) {
  const router = useRouter();
  return (
    <CommandPalette
      label="Search"
      placeholder="Search places and actions"
      emptyLabel="Nothing matches"
      closeLabel="Close"
      groups={[
        {
          label: 'Go to',
          commands: places.map((place) => ({
            id: place.href,
            label: place.label,
            icon: place.icon,
            onSelect: () => router.push(place.href),
          })),
        },
      ]}
    />
  );
}
```

```tsx
<TopBar
  start={<LinkButton render={<Link href="/" />}>{t('name')}</LinkButton>}
  end={<Palette places={places} />}
/>;
```

A tool with many sections passes its groups of places to `SideNav` and `NavDrawer`. Both follow the address, so they sit in a small client component of the app:

```tsx
'use client';

import { NavDrawer, type Place, type PlaceGroup, SideNav } from '@zigordev/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function link(place: Place) {
  return <Link href={place.href} />;
}

export function Sidebar({ groups, open }: { groups: readonly PlaceGroup[]; open?: boolean }) {
  return (
    <SideNav
      label="Main"
      toggleLabel="Sidebar"
      groups={groups}
      pathname={usePathname()}
      defaultOpen={open}
      renderLink={link}
    />
  );
}

export function Menu({ groups }: { groups: readonly PlaceGroup[] }) {
  return (
    <NavDrawer
      label="Main"
      title="Console"
      menuLabel="Menu"
      closeLabel="Close"
      groups={groups}
      pathname={usePathname()}
      renderLink={link}
    />
  );
}
```

The root layout reads the person's choice from the cookie, puts the menu button in the top bar and the side navigation in the shell:

```tsx
import { sideNavCookie, sideNavOpen } from '@zigordev/ui';
import { cookies } from 'next/headers';

const open = sideNavOpen((await cookies()).get(sideNavCookie)?.value);

<AppShell
  skipLinkLabel={t('skipToContent')}
  topBar={
    <TopBar
      start={
        <>
          <Menu groups={groups} />
          <LinkButton render={<Link href="/" />}>{t('name')}</LinkButton>
        </>
      }
    />
  }
  nav={<Sidebar groups={groups} open={open} />}
>
  {children}
</AppShell>;
```

A product that keeps the bar on a phone adds one more client component to the same file, with `AppNav` in its import:

```tsx
export function PhoneBar({ places }: { places: readonly Place[] }) {
  return (
    <AppNav label="Main" places={places} pathname={usePathname()} rail={false} renderLink={link} />
  );
}
```

Its root layout puts the bar beside the side navigation, and leaves the menu button out of the top bar:

```tsx
<AppShell
  skipLinkLabel={t('skipToContent')}
  topBar={<TopBar start={<LinkButton render={<Link href="/" />}>{t('name')}</LinkButton>} />}
  nav={
    <>
      <PhoneBar places={places} />
      <Sidebar groups={groups} open={open} />
    </>
  }
>
  {children}
</AppShell>;
```

A server page renders its own breadcrumbs. Page tabs follow the address, so they sit in a client component, often in the layout of the section they divide:

```tsx
<Breadcrumbs
  label={t('breadcrumbs')}
  links={[{ href: '/notes', label: t('notes') }]}
  current={note.title}
  renderLink={(link) => <Link href={link.href} />}
/>;
```

```tsx
'use client';

import { type PageLink, PageTabs } from '@zigordev/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function StrategyTabs({ tabs }: { tabs: readonly PageLink[] }) {
  return (
    <PageTabs
      label="Mean reversion"
      tabs={tabs}
      pathname={usePathname()}
      renderLink={(tab) => <Link href={tab.href} />}
    />
  );
}
```

A site with a few pages hands its links to `HeaderNav`, in a small client component, because it follows the address:

```tsx
'use client';

import { HeaderNav, type PageLink } from '@zigordev/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Links({ links }: { links: readonly PageLink[] }) {
  return (
    <HeaderNav
      label="Main"
      links={links}
      pathname={usePathname()}
      title="Ada Lovelace"
      menuLabel="Menu"
      closeLabel="Close"
      footer={<DownloadLink />}
      renderLink={(link) => <Link href={link.href} />}
    />
  );
}
```

```tsx
<TopBar
  start={<LinkButton render={<Link href="/" />}>{t('name')}</LinkButton>}
  nav={<Links links={links} />}
  end={<Languages locale={locale} />}
/>;
```

The account menu runs in the browser, so it sits in a small client component. The app passes its texts, what each choice does, and the number of things that wait for this person, if any:

```tsx
'use client';

import { AccountMenu } from '@zigordev/ui';
import Link from 'next/link';

interface AccountProps {
  name: string;
  email: string;
  mode: string;
  missing: number;
}

export function Account({ name, email, mode, missing }: AccountProps) {
  return (
    <AccountMenu
      label={`Your account, ${name}`}
      name={name}
      detail={email}
      badge={{ count: missing, label: `${missing} results missing` }}
      choices={[
        {
          label: 'Appearance',
          value: mode,
          options: [
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ],
          onValueChange: saveMode,
        },
      ]}
      links={[{ href: '/account', label: 'Account settings', icon: 'settings' }]}
      renderLink={(place) => <Link href={place.href} />}
      signOutLabel="Sign out"
      onSignOut={signOut}
    />
  );
}
```

The group switcher runs in the browser too. The app passes its texts, the person's groups with their addresses, and the address of the current one:

```tsx
'use client';

import { GroupSwitcher } from '@zigordev/ui';
import Link from 'next/link';

export function Groups({ groups, current }: { groups: Group[]; current: string }) {
  return (
    <GroupSwitcher
      label="Switch group"
      title="Your groups"
      closeLabel="Close"
      groups={groups.map((group) => ({
        href: `/groups/${group.id}`,
        label: group.name,
        detail: `${group.players} players`,
      }))}
      current={`/groups/${current}`}
      actions={[
        { href: '/groups/join', label: 'Join with a code', icon: 'log-in' },
        { href: '/groups/new', label: 'Create a group', icon: 'plus' },
      ]}
      renderLink={(link) => <Link href={link.href} />}
    />
  );
}
```

The language selector runs in the browser too. The app passes the label in the page's language, and its own languages, each with the address of the current page in that language, here from next-intl's navigation:

```tsx
'use client';

import { LanguageSelector } from '@zigordev/ui';
import { getPathname, usePathname, useSearchParams } from './i18n/navigation.ts';

export function Languages({ locale }: { locale: string }) {
  const href = { pathname: usePathname(), query: Object.fromEntries(useSearchParams()) };
  return (
    <LanguageSelector
      label="Language"
      value={locale}
      languages={[
        { value: 'en', label: 'English', href: getPathname({ href, locale: 'en' }) },
        { value: 'es', label: 'Español', href: getPathname({ href, locale: 'es' }) },
      ]}
    />
  );
}
```

```tsx
<TopBar
  start={<LinkButton render={<Link href="/" />}>{t('name')}</LinkButton>}
  end={
    <>
      <Languages locale={locale} />
      <Account name={user.name} email={user.email} mode={mode} />
    </>
  }
/>;
```

The content of a page uses the same components in a server component. A list of matches with key numbers above it:

```tsx
import { Button, Card, Pill, Tile, Tiles } from '@zigordev/ui';
import Link from 'next/link';

<Tiles>
  <Tile label="Points" value="117" />
  <Tile label="Position" value="3rd" />
  <Tile label="Picks left" value="2" />
</Tiles>
<ul className={styles.cards}>
  <li>
    <Card
      label="Today, 21:00"
      title={<Link href="/matches/12">Spain – Italy</Link>}
      end={<Pill>Your pick 2–1</Pill>}
    />
  </li>
  <li>
    <Card
      label="Tomorrow, 20:45"
      title={<Link href="/matches/13">Portugal – Chile</Link>}
      end={<Button size="sm" onClick={pick}>Pick</Button>}
    />
  </li>
</ul>
```

Four numbers read better two to a row on a phone:

```tsx
<Tiles layout="pairs">
  <Tile label="Entered" value="11 of 15" />
  <Tile label="Hits so far" value="9" />
  <Tile label="Misses" value="2" />
  <Tile label="Best possible" value="13" />
</Tiles>;
```

Standings in a card, where each row opens the person's page through the router's link:

```tsx
import { Card, List, ListRow, Pill } from '@zigordev/ui';
import Link from 'next/link';

<Card label="Matchday 12" title="Standings">
  <List>
    {standings.map((row) => (
      <ListRow
        key={row.id}
        render={<Link href={`/members/${row.id}`} />}
        position={row.position}
        title={row.name}
        detail={t('right', { count: row.right })}
        value={row.points}
        end={row.leader ? <Pill tone="success">{t('leader')}</Pill> : null}
        current={row.id === me}
      />
    ))}
  </List>
</Card>;
```

A map of a small system, with a button for each of its two flows:

```tsx
import { FlowMap } from '@zigordev/ui';

<FlowMap
  label="Show me"
  pieces={[
    { id: 'browser', icon: 'globe', name: 'Browser' },
    { id: 'web', icon: 'app-window', name: 'Web app' },
    { id: 'api', icon: 'server', name: 'API' },
    { id: 'database', icon: 'database', name: 'PostgreSQL' },
    { id: 'rules', icon: 'bell', name: 'Alert rules' },
    { id: 'phone', icon: 'smartphone', name: 'My phone' },
  ]}
  places={[
    { id: 'visitor', name: 'Visitor', pieces: ['browser'] },
    { id: 'server', name: 'My server', pieces: ['web', 'api', 'database'] },
    { id: 'grafana', name: 'Grafana', pieces: ['rules'] },
    { id: 'me', name: 'Me', pieces: ['phone'] },
  ]}
  wide={['browser web api   database . .', '.       .   rules phone    . .']}
  narrow={['browser .     .', 'web     api   database', 'phone   rules .']}
  flows={[
    {
      id: 'visit',
      label: 'A visit',
      title: 'How a visit is answered',
      text: 'Every page is made on the server.',
      steps: [
        { piece: 'browser', text: 'Opens the address.' },
        { piece: 'web', text: 'Draws the page.' },
        { piece: 'api', text: 'Checks what the page asks for.' },
        { piece: 'database', text: 'Holds the data.' },
      ],
      note: { icon: 'shield', text: 'The server has no open port.' },
    },
    {
      id: 'alert',
      label: 'An alert',
      title: 'How I hear that something broke',
      text: 'Nobody has to watch a screen.',
      steps: [
        { piece: 'api', text: 'Sends its numbers every minute.' },
        { piece: 'rules', text: 'Compare them with their limits.' },
        { piece: 'phone', text: 'Rings, with a link to what to do.' },
      ],
    },
  ]}
/>;
```

The projects as a stack of layers, on a page that keeps the chosen one:

```tsx
'use client';

import { LayerStack, type LayerStackLayer } from '@zigordev/ui';
import Link from 'next/link';
import { useState } from 'react';

const layers: readonly LayerStackLayer[] = [
  { id: 'platform', name: 'Platform', note: 'Shared infrastructure', href: '/projects/platform' },
  { id: 'toolkit', name: 'Toolkit', note: 'Shared base', href: '/projects/toolkit' },
  { id: 'cv', name: 'CV', note: 'Product', href: '/projects/cv', logo: marks.cv },
  { id: 'gpool', name: 'Gpool', note: 'Product', href: '#gpool', planned: true, logo: marks.gpool },
];

export function Projects() {
  const [chosen, choose] = useState('platform');
  return (
    <LayerStack
      label="Projects"
      layers={layers}
      chosen={chosen}
      onChoose={choose}
      renderLink={({ href }) => <Link href={href} />}
    />
  );
}
```

The page of one of those layers, with the pieces, the places and the flows of the map above in `server`:

```tsx
import { Breadcrumbs, OpenLayer, PageHeader } from '@zigordev/ui';

<OpenLayer
  label="Show me"
  pieces={server.pieces}
  places={server.places}
  rows={['browser web api   database . .', '.       .   rules phone    . .']}
  flows={server.flows}
>
  <PageHeader
    size="lg"
    breadcrumbs={
      <Breadcrumbs
        label="You are here"
        links={[{ href: '/#platform', label: 'Projects' }]}
        current="Platform"
      />
    }
    title="Platform"
    description="One small server runs every product."
  />
</OpenLayer>;
```

A filter with its own address hands each option to the router's link. A choice in a form posts its value:

```tsx
import { Segment, SegmentedControl } from '@zigordev/ui';

<SegmentedControl label="Show">
  <Segment current={status === undefined} render={<Link href="/notes" />}>All</Segment>
  <Segment current={status === 'open'} render={<Link href="/notes?status=open" />}>Open</Segment>
  <Segment current={status === 'done'} render={<Link href="/notes?status=done" />}>Done</Segment>
</SegmentedControl>

<form action={chooseView}>
  <SegmentedControl label="View">
    <Segment type="submit" name="view" value="list" current={view === 'list'}>List</Segment>
    <Segment type="submit" name="view" value="board" current={view === 'board'}>Board</Segment>
  </SegmentedControl>
</form>
```

A sheet runs in the browser. One with a field and a button, opened from another button:

```tsx
'use client';

import { Button, Sheet, TextField } from '@zigordev/ui';

export function JoinTeam() {
  return (
    <Sheet
      title="Join a team"
      description="Type the code that the team's admin sent you."
      closeLabel="Close"
      trigger={
        <Button variant="outline" tone="neutral">
          Join a team
        </Button>
      }
      footer={
        <Button type="submit" form="join">
          Join
        </Button>
      }
    >
      <form id="join" action={join}>
        <TextField label="Invite code" name="code" autoComplete="off" />
      </form>
    </Sheet>
  );
}
```

A new component starts in its own pull request, with its CSS in `src/styles`, imported in `index.css`, its React code beside its stories, and its stories covering every state, which the tests then run in every product's colours and both modes.

## How to check that it works

- `pnpm --dir packages/ui run test:browser` in `toolkit` runs every story in Chromium, in every product's colours and in light and in dark, with axe and with coverage. It needs Playwright's Chromium on the machine once: `pnpm exec playwright install chromium`. It builds nothing, so build the tokens first with `pnpm --dir packages/tokens run build`.
- `pnpm exec vitest run --project ui` checks the stylesheet: the bundle, its layers and the token-only rule on every file.
- A story that fails with `Expected the HTML found at ... to have no violations` names the axe rule and links to its explanation. Fix the component, not the story.
- A story that fails in one product or one mode only usually points at a colour role whose contrast holds in one theme and not another. Open Storybook, switch the Product and Mode in the toolbar, and look. The test names say which, such as `ui:stories gpool light`.
- A story that fails with a link to `localhost:6006` can be opened in Storybook at that address, with the steps of its `play` function in the Interactions panel.
