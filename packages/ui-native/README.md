# @zigordev/ui-native

The design system's components for React Native: the Button, the form fields, the checkbox and the alert. They wear the design tokens of `@zigordev/tokens/native`, in light and in dark, so a product's mobile app looks like its web app.

## What it is

| Export                                 | What it is                                                                                                                                                                                                                                                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeProvider`                        | Picks the tokens for the phone's light or dark setting, or a mode the app sets, and a product's colours. Every component needs it above                                                                                                                                                                              |
| `useTokens()`                          | The tokens of the nearest `ThemeProvider`, for a screen's own styles                                                                                                                                                                                                                                                 |
| `Button`                               | A button in four variants (`solid`, `soft`, `outline`, `ghost`), three tones (`accent`, `neutral`, `danger`) and three sizes, with icons, an icon-only form and a loading state                                                                                                                                      |
| `GoogleButton`                         | The button that signs a person in with Google, in Google's own colours and with its mark, in light and in dark. It takes the words and all that `Button` takes, except its look                                                                                                                                      |
| `TextLink`                             | A line of words that leads somewhere, such as Forgot your password?, with optional muted words before it, at the start, in the middle or at the end of its row                                                                                                                                                       |
| `Divider`                              | A word between two lines, such as "or" between two ways to sign in                                                                                                                                                                                                                                                   |
| `TextField`, `TextArea`                | A labelled input, with an optional description and an error, and the same with four lines                                                                                                                                                                                                                            |
| `CodeInput`                            | One field for the six-digit code from an email, drawn as six boxes, with the phone's own code autofill, an optional description and an error                                                                                                                                                                         |
| `Checkbox`                             | A labelled checkbox, with an optional description, in a row 48 points high                                                                                                                                                                                                                                           |
| `CheckboxGroup`                        | Checkboxes under one label, with an optional description and an error, in one column, or two where each is at least 256 points wide                                                                                                                                                                                  |
| `Chip`, `ToggleChip`, `ChipGroup`      | Small pills: a `Chip` does something, and a `ToggleChip` is chosen or not, as a checkbox or one of a few as a radio. Each takes a `lead`, such as an icon or an avatar, and a chosen one shows a check mark in its place. A `ChipGroup` wraps them under one label                                                   |
| `RadioGroup`, `RadioCard`, `RadioRow`  | One choice out of a few in view, under one label: cards in one column or two, or rows of a `List`. Each option takes a `lead`, and the chosen one takes the accent                                                                                                                                                   |
| `NumberStepper`                        | A number between a minus and a plus button, which a person can also type, within a lowest and a highest value, in two sizes                                                                                                                                                                                          |
| `SegmentedControl`, `Segment`          | Two or more options side by side on a sunken track, the chosen one raised with a hairline ring, under one label for the screen reader                                                                                                                                                                                |
| `Select`                               | One choice out of a longer list: a field that shows the chosen option and opens all of them in the sheet, with a check mark beside the chosen one. `SelectOption` is one option: its `value`, its `label`, an optional `lead` such as an icon or an avatar, and whether it is `disabled`                             |
| `List`, `ListRow`                      | Rows of one kind with a hairline between them. A row holds an optional place number and lead, the title in semibold with an optional muted detail under it, an optional bold value and an end. With `onPress` the whole row is a button, and `current` tints it with the accent's soft fill                          |
| `Switch`, `SwitchRow`                  | The phone's own switch in the tokens' colours, alone in a touch target of 48 points under a `label` for the screen reader, or at the end of a list row whose whole row turns it on and off                                                                                                                           |
| `Alert`                                | A message in four tones (`info`, `success`, `warning`, `danger`), with an optional title                                                                                                                                                                                                                             |
| `Card`                                 | One thing of a list on a raised surface: a muted label, then a row with the bold title at the start and a pill or a small button at the end, and any content below. With `onPress` the whole card is a button                                                                                                        |
| `PageHeader`, `PageSection`            | The top of a screen, with its title as a heading and an optional muted label, description, status and end, larger on a site's inner page, and the parts of a screen under their own headings                                                                                                                         |
| `Tiles`, `Tile`                        | A few key numbers, each a small muted label over a bold number. On a phone one above the other, two to a row or all in one row, as `layout` says, and in one row from 600 points wide                                                                                                                                |
| `DescriptionList`, `DescriptionItem`   | Short facts, each a small muted label and its value, such as a round's deadline: in rows, with the value at the end and a hairline between rows, or with `layout="columns"` as a column of labels beside a column of values, side by side from 840 points wide. `total` marks a last row that adds up the rows above |
| `ActivityList`, `ActivityItem`         | What happened, newest first, such as a team's activity or a run's log: each row a muted time, an optional `kind` such as a pill, and a sentence, with a hairline between rows                                                                                                                                        |
| `EmptyState`                           | What a list or a card shows before its first entry, or a search that finds nothing: an optional icon in a muted circle, a semibold title, a muted line and actions, all centred                                                                                                                                      |
| `StartFrame`                           | The first screen of a person who is not signed in: the product's name and a picture of the app on a soft panel, a title, one line, and the buttons at the bottom                                                                                                                                                     |
| `AppPicture`                           | A picture of the app for its start screen, drawn with the app's own parts at about three quarters of their size. The screen reader hears one picture with one name                                                                                                                                                   |
| `SignInFrame`                          | The frame of the sign-in screens: a large title, an optional line, the fields straight on the page, and one line under them for the other way                                                                                                                                                                        |
| `ProgressBar`, `Meter`                 | How far a job has run, and an amount out of a known whole, such as a person's points this week: a bar 8 points high that fills from its start, and on a meter an optional mark at a `target`                                                                                                                         |
| `Pill`                                 | A state in a small rounded label, in six tones (`accent`, `neutral`, `info`, `success`, `warning`, `danger`). Its words stay on one line and end in an ellipsis                                                                                                                                                      |
| `Avatar`                               | A person's initials or photo in a circle, in one colour for everyone: the product's soft accent. In three sizes, and square for a group such as a team                                                                                                                                                               |
| `AvatarGroup`                          | Two or more avatars that overlap, such as a pair, which the screen reader reads as one picture with one name                                                                                                                                                                                                         |
| `Badge`                                | A count, such as 3 picks missing, or a dot for something new, on an icon button. The screen reader skips it, so its words go into the button's label                                                                                                                                                                 |
| `Brand`                                | The product's logo with its name beside it, for a header, the start screen or a bar, in two sizes. A long name ends in an ellipsis                                                                                                                                                                                   |
| `Icon`, `iconNames`                    | One of Lucide's icons by the web's name, such as `bell`, in the colour of its button. The screen reader skips it, as on the web. `iconNames` lists the names                                                                                                                                                         |
| `Sheet`                                | A short task or a choice over the screen: a panel that rises from the bottom of a phone, and a card in the middle from 600 points wide                                                                                                                                                                               |
| `ToastProvider`                        | The place for toasts, around the whole app: short messages after an action, such as Note saved, at the bottom of the screen. Some hold one button, such as Undo                                                                                                                                                      |
| `useToast`                             | Shows a toast from any screen with `show`, and closes one with `close`. `ToastOptions` is what one toast says and does                                                                                                                                                                                               |
| `TopBar`                               | The bar at the top of the app: the logo at the start, and the group switcher and the account at the end. It reaches under the status bar                                                                                                                                                                             |
| `AppNav`                               | The bar of an app's main places: along the bottom of a phone, and a rail at the side from 600 points. `Place` is one place, with its `icon`                                                                                                                                                                          |
| `GroupSwitcher`                        | The button that switches between an app's groups, such as homes or teams, in a sheet. `SwitcherGroup` is one group                                                                                                                                                                                                   |
| `PageTabs`                             | A row of tabs between the sections of one page, such as Mustache's games, players and pairs. It scrolls sideways when they do not fit                                                                                                                                                                                |
| `currentHref`, `isCurrentPlace`        | Which link holds the page that shows, by its path, as on the web. `PageLink` is one link: its `href` and its `label`                                                                                                                                                                                                 |
| `buttonStyles` and the other `…Styles` | What each component looks like in each state, as a pure function from the tokens to React Native's style objects                                                                                                                                                                                                     |
| `lineHeight`, `resolveMode`            | Turn a line-height ratio of the tokens into whole pixels, and pick light or dark from a mode and the phone's setting                                                                                                                                                                                                 |
| `isWide`                               | Whether a window that wide gets the wide forms, from 600 points: the rail, the sheet's card and the toasts in the corner                                                                                                                                                                                             |
| `initialsOf`                           | The initials an avatar shows: the first letters of the first and the last word of a name, as on the web                                                                                                                                                                                                              |

## Why we have it

`@zigordev/ui` draws the web's components with Base UI and CSS, which React Native cannot use. A mobile app still needs the same buttons and fields, in the same colours, and each product would otherwise draw its own. [Record 0062](../../docs/adr/0062-native-components-ship-as-their-own-package.md) holds why this is a package of its own.

## How it works here

- **The tokens.** `ThemeProvider` reads `nativeTheme` from `@zigordev/tokens/native`: every token as a value React Native takes, with colours as `#rrggbb` and sizes as numbers. A press uses the tokens the web uses for a hover.
- **Logic apart from the view.** Each component's look is a pure function, such as `buttonStyles(tokens, look)`, which Vitest tests with the real tokens. The component itself, in a file named `*.native.tsx`, only lays out React Native's views and passes them those styles.
- **Coverage.** `pnpm check` leaves `*.native.tsx` out of coverage, as it leaves `*.client.tsx` out. The template's mobile app runs the components on the simulator and the emulator, on its screens and on its parts screen, which the pipeline photographs, as the last section says.
- **Accessibility.** Each component gives the screen reader its role and state: a button, a busy or disabled button, a checkbox or a chip that is checked, a switch or a switch row that is on, a segment or a row that is selected, a select with its chosen option, a text link, a list, an alert, an avatar with a `label` as a picture, and a group of avatars or a picture of the app as one picture named by its `label`. The logo in a `Brand` and Google's mark are only drawn. A badge, an icon and an avatar without a label are only drawn, and the screen reader skips them. Their words go on the control or sit beside them, as on the web. A field's error is read out when it appears.
- **Touch.** A finger reaches every part it presses across at least 48 points, the height of the large controls, which is more than the 44 points Apple asks for and as much as Android asks for. A row, a checkbox, a switch, a radio card, a select's option, a page tab, the code input, a text area and a large button are that high. A segment, a chip, a smaller button, a text field, a select and the stepper's number keep their look and take a wider touch through `hitSlop`: 4 points around a part 40 points high, 8 around one 32 points high. On Android a `TextInput` of React Native has no `hitSlop`, so `TextField` and `NumberStepper` give it to a plain view around their field, which focuses the field. React Native never lets a touch reach past the view that holds the part, so `SegmentedControl`, `ChipGroup`, `NumberStepper`, `TextField` and `Select` leave that room around their parts themselves. `ChipGroup`, a small `NumberStepper`, `TextField` and `Select` take it back with a negative margin, so nothing moves, and their own outline then reaches 4 points past where they sit: the view that holds them leaves at least 4 points of padding beside a chip group or a small stepper, and below a text field or a select that comes last in it. A part at the end of a row loses the room outside the row, so a row of chips or smaller buttons that a screen builds keeps the room inside itself: 4 points above, below and at each end for a chip or a medium button, and 8 for a small one. The sideways rows of `SegmentedControl` and `PageTabs` set `keyboardShouldPersistTaps="handled"`, so while the keyboard is open the first press on a segment or a tab chooses it, on a screen whose scroll view sets the same.
- **Larger text.** Words grow with the text size a person has set on the phone, and a button whose words need a second line grows with them and centres them. The titles of `StartFrame` and `SignInFrame` grow as the phone's own large titles do, which is less than the text below them, so a long word stays whole: on the iPhone through `dynamicTypeRamp`, and on Android by itself from version 14 on. The letters in an `Avatar` keep their size, as its circle does.
- **The switch.** `Switch` and `SwitchRow` draw the phone's own switch. A tap turns it, and nobody drags its thumb, as the box or the row around it takes the touch. The phone's own switch keeps its own size, which differs between phones and versions, so `Switch` centres it in a box of at least 48 by 48 points. When on, its track takes `color-accent-border-strong` on both phones, at 3:1 or more against the page in every theme, light and dark. On Android, the thumb takes the accent's text colour when on, also at 3:1 or more against the page. iOS 26 draws its own white thumb, at 3:1 or more against that track, and its own grey track when off. Older iOS versions take the thumb and off colours from the tokens. The colours do not change while a finger presses it.
- **A field's name.** A field says its text and its `label`. On Android, TalkBack reads the text or the placeholder of a field in place of its `accessibilityLabel`, so there the field points at its label, and a stepper's number at its stepper: "3. Edit box for Goals".
- **Typing in the stepper.** What a person types replaces the number, as on the web. A tap selects the whole number, so typing 2 on a 1 gives 2, not 12, and a second tap puts the cursor in the number. The number stays selected until the person types, also when a button changes it. `selectTextOnFocus` alone is not enough for this on an iPhone, which drops the selection when the text changes: €12.50 becomes 12.5 as the field gets the focus. So the stepper also selects each number it writes into its field, until the person types. The property stays beside that because Android selects with it before the app's JavaScript runs, so a digit typed while the app is busy replaces the number too.
- **The stepper's number.** The app gets each number at once, while the person types it, always within `min` and `max`, as on the web. So plus and minus count from what was typed, and a Save button has it while the field still has the focus. Quick presses count one by one, also while the app is too busy to draw the numbers in between. A text the stepper cannot read, such as a minus alone, changes nothing.
- **Decimals in the stepper.** A typed number takes the decimals the stepper shows: 12.5 stays 12.5 in euros or with a step of 0.5, and 2.6 becomes 3 in a stepper of whole numbers. A comma is a decimal sign as well as a point, in every language, because the phone's region picks the sign on the keyboard, not the app's language. On an iPhone, the keyboard has that sign only where the stepper takes decimals. The stepper rounds by itself, because an iPhone writes 2.5 as 2 where Android writes 3.
- **The width of the stepper's field.** The field is as wide as its number. An iPhone measures a text field with the text it had before the last change, so €9.50 that becomes €10.00 would lose its last figure. The width therefore comes from a hidden text with the same words in the same style, which the screen reader skips.
- **The code input.** The web lines its digits up with its boxes through a font of one width, and the phones show the system font. So `CodeInput` lays one field the screen does not show over six boxes it draws, each with its digit. The one field keeps the phone's own code autofill, paste and delete. It keeps digits only, up to six, and a code the phone fills in twice stays one code. With no cursor to see, the box the next digit goes into takes the focus ring.
- **What the phone leaves out.** A `Segment` and a `ListRow` are buttons with `onPress`, with no link form, because the app does its own navigation. A plain `ListRow`, without `onPress`, can hold a small button at its end, and a row that is a button holds none. A `Select` takes no `name` and no `required`, because no form sends its value, and it never gives `null`, because no form resets it.
- **Leads and icons.** A `lead` takes any element, such as an icon or an avatar. An icon in the `lead` of a chip or a radio card takes the colour of the words beside it, and in a radio row and a select the muted text colour, as on the web. In a `ListRow` it takes the text colour, or its own `color`. The web draws the icons in a chip 16 points square, so give one `size="sm"`. The screen reader skips the `lead` of a chip, a radio option or a select's option, as on the web, so the words beside it say what it shows. A chosen `ToggleChip` shows a check mark in place of its `lead`, and the `NumberStepper`'s buttons show a minus and a plus.
- **Words in a part.** Every part that takes words as a node sets them one way: the button, the Google button, the divider, the alert, the pill, the chip and the toggle chip, the segment, the radio card and the radio row, the list row and the switch row, the sheet's label, description and content, the card, the page header and its sections, the tile, the description list, the activity list, the empty state, the start screen, the picture of the app and the sign-in frame. Plain words, words with values, as in `Save {drafts} drafts` or `The run stopped at {time}.`, and words with a `Text` among them, such as a word in semibold, go into one `Text` in the part's look, such as a pill's one line, and a `Text` among them adds its own style to it. A `Text` alone, with nothing beside it but `null`, `false` or `undefined`, also inside a fragment, is not put inside another `Text`. It takes the part's look under its own style, and the part's props that it leaves unset, such as a pill's one line, and it keeps its own props, such as its role or its own number of lines. A prop it gives as `undefined` counts as unset. Several `Text`s with nothing else beside them stay blocks of their own, each set the same way, as two paragraphs in an alert. The title of the page header, of a section, of the start screen and of the sign-in frame is a heading. A title that is one `Text` keeps its own props, and its own role when it sets one, and any other title goes into one heading in the title's look. The other places for words take strings: the alert's title, the labels of the fields and of the groups, a field's description and error, the select's options, the text link, the brand's name, the toasts, the group switcher, and the places and tabs.
- **Words beside an element.** An element that is not a `Text`, such as an icon or a pill, is drawn as it is, and so is everything beside it. Words beside it draw nothing in a release build, so `title={<>Bathroom <Pill>shared</Pill></>}` shows only the pill. Give such words a `Text` of their own, with a style of their own, as a `Text` beside an element does not take the part's look.
- **Radio options.** A radio is drawn as a ring, with a dot when chosen. The group says `radiogroup` and each option `radio` to the screen reader, and a press on the chosen option changes nothing.
- **The font.** The phones show the system font for now. Loading the font that the tokens name comes with a later part.
- **The safe area.** The sheet, the toasts, the top bar and the bottom bar sit outside the screen's scroll view, so they read the room that the phone's own bars take from `react-native-safe-area-context`, on both phones. Every Expo Router app has it, with its provider at the root.

## How to use it

Add the package with the tokens it draws from, and `react-native-svg`, which draws its icons, at the version that the app's Expo SDK names. A mobile app has `react` and `react-native` already, and an Expo Router app has `react-native-safe-area-context`:

```bash
pnpm add @zigordev/ui-native @zigordev/tokens
pnpm exec expo install react-native-svg
```

```tsx
import { Alert, Button, TextField, ThemeProvider } from '@zigordev/ui-native';

export default function SignIn() {
  return (
    <ThemeProvider>
      <TextField label="Email" keyboardType="email-address" autoComplete="email" />
      <Alert tone="danger">Sign-in did not work. Try again.</Alert>
      <Button onPress={signIn}>Sign in</Button>
    </ThemeProvider>
  );
}
```

`ThemeProvider` takes `mode` (`light`, `dark` or `system`, the default) and `product`, for a product's own colours.

An `Icon` takes one of the names of the web's icons, which `iconNames` lists, so a product names each icon once. It is 20 points square, and `size` makes it 16 (`sm`) or 24 (`lg`). Inside a `Button` it takes the colour of the button's words, as an icon on the web takes the colour of its text, and a chip, a radio option or a select colours the icon in its `lead` as the web does. Elsewhere it takes the text colour, or `color`. The screen reader skips it, so an icon-only button carries its words in `accessibilityLabel`. A new icon joins the web's list in `packages/ui/src/icon/icon.tsx` and the phone's in `src/icon/names.ts` and `src/icon/glyphs.native.ts`, in one pull request: a test fails while the two lists differ. On the phone it comes from its own file, such as `lucide-react-native/icons/bell`, because Lucide's main entry would put all of its icons into the app, 2.5 MB more in the iOS bundle. A test fails on any other import of Lucide.

A badge goes inside an icon-only `Button`, after its icon, and its words go into the button's `accessibilityLabel`. For 99+, write "more than 99". A count of 0 or less shows nothing, so the app can pass the number it has. Avatars that overlap go in an `AvatarGroup`, which names them once:

```tsx
import { Avatar, AvatarGroup, Badge, Button, Icon } from '@zigordev/ui-native';

export function Requests({ openAccount }: RequestsProps) {
  return (
    <>
      <Button
        iconOnly
        variant="ghost"
        tone="neutral"
        accessibilityLabel="Account, 2 requests to join"
        onPress={openAccount}
      >
        <Icon name="circle-user" />
        <Badge count={2} />
      </Button>
      <AvatarGroup label="Ana and Ben">
        <Avatar name="Ana Ruiz" />
        <Avatar name="Ben Ortiz" src={benPhoto} />
      </AvatarGroup>
    </>
  );
}
```

An avatar shows its initials until its photo loads, and keeps them when the photo fails. One that stands alone takes a `label`, such as "Ana Ruiz", for the screen reader. In a group, each avatar has a ring in the colour of the surface under it, a card's by default and the page's with `surface="page"`, so the overlap shows.

The choices, lists and code of a screen:

```tsx
<SegmentedControl label="Show">
  <Segment current={status === 'open'} onPress={() => setStatus('open')}>
    Open
  </Segment>
  <Segment current={status === 'done'} onPress={() => setStatus('done')}>
    Done
  </Segment>
</SegmentedControl>

<List>
  <ListRow position={1} title="Ane" detail="3 hits" value={86} current onPress={openAne} />
  <ListRow position={2} title="Mikel" detail="2 hits" value={79} onPress={openMikel} />
</List>

<CheckboxGroup label="Remind me" columns={2}>
  <Checkbox label="The day before" checked={before} onChange={setBefore} />
  <Checkbox label="An hour before" checked={hour} onChange={setHour} />
</CheckboxGroup>

<CodeInput label="Code" description="We sent it to ane@example.com" value={code} onChangeText={setCode} />
```

### The sheet

`Sheet` takes the web's props: `title`, `closeLabel`, an optional `label` above the title, a `description`, the content, and optional buttons in `footer`. Words given straight to it are set as the page's text, as in a card. It opens from a `trigger`, such as a `Button`, or through `open` and `onOpenChange`, and `defaultOpen` opens it at once.

```tsx
<Sheet
  title="Join a team"
  closeLabel="Close"
  trigger={<Button variant="soft">Join with a code</Button>}
  footer={<Button onPress={join}>Join</Button>}
>
  <TextField label="Code" autoCapitalize="characters" />
</Sheet>;
```

- **Where it shows.** On a phone it rises from the bottom over a scrim, with a grab bar at its top, and stays 48 points below the top of the screen. From 600 points wide it is a card, 512 points wide, or 384 with `size="sm"`, 48 points from the top, as on the web. Its content scrolls when it does not fit, and a sheet with fields stays above the keyboard.
- **How it closes.** The close button, a tap on the scrim, the back button on Android, and a swipe down on the grab bar or the title close it. A swipe of more than a quarter of its height, or a quick flick, closes it, and a shorter one springs back. The card of a wide screen has no swipe.
- **With the keyboard open.** A screen that scrolls and holds a sheet with fields sets `keyboardShouldPersistTaps="handled"` on its `ScrollView`, as the template's screens do. Without it, the first touch on the sheet only closes the keyboard on the iPhone.
- **What comes after it.** `onOpenChange` runs as the sheet starts to close, and `onClosed` once it has left the screen. Another sheet opens from `onClosed`: iOS shows one at a time, and never shows one that is asked for while the first is still there.
- **What the screen reader hears.** A sheet that opens says its title first, after its `label` when it has one. The title is a heading, and the close button reads `closeLabel`. On the iPhone the label and the title are one heading, such as Kini, Join a team, so a `label` holds words and nothing to press. While the sheet is open, VoiceOver stays inside it, and the escape gesture closes it. The grab bar is only drawn.
- **Motion.** It slides up with the emphasized curve in 200 ms, and a card fades in from a little smaller. When the phone asks for less motion, it shows and hides at once.
- **Its tests** find its close button as `<testID>-close`.

### The select

`Select` is a field that holds one choice out of a list, such as the room of a task or how often it comes back. A few choices that all fit in view are a `RadioGroup`. It takes the web's `label`, `options`, `value`, `defaultValue`, `onValueChange`, `placeholder`, `description`, `error` and `disabled`, with every text as a plain string. `closeLabel` is new: it names the close button of the sheet that holds the options.

```tsx
const rooms = [
  { value: 'kitchen', label: 'Kitchen', lead: <Icon name="cooking-pot" /> },
  { value: 'bathroom', label: 'Bathroom', lead: <Icon name="bath" /> },
];

<Select
  label="Room"
  closeLabel="Close"
  placeholder="Choose a room"
  options={rooms}
  value={room}
  onValueChange={setRoom}
/>;
```

- **The field.** It looks like a text field with a chevron at its end, and shows the `lead` and the `label` of the chosen option, or the `placeholder`. A long label ends in an ellipsis.
- **The list.** A press closes the keyboard and opens the options in [the sheet](#the-sheet), under the field's label. The chosen option has a check mark and is in semibold, and a long label wraps. A list longer than the screen opens with the chosen option in the middle. A select inside a sheet opens its list over that sheet.
- **A choice.** A press on an option closes the list, and the field shows it at once. `onValueChange` gets its value once the list has left the screen, so the app can open a screen or another sheet from it. A press on the option already chosen only closes the list. Without `value`, the select holds its own choice and starts from `defaultValue`.
- **Its screen.** The scroll view of a screen with fields needs `keyboardShouldPersistTaps="handled"`, as the template's `Screen` has it. Without it, the first press while the keyboard is open only closes the keyboard, inside a sheet too.
- **What the screen reader hears.** The field says its label and the chosen option, such as Room, Kitchen. TalkBack calls it a drop-down list, and VoiceOver a button, because React Native gives iOS no word for one. Each option is a button, and the chosen one is selected.
- **Its tests** find the field as `<testID>-open` and the list's close button as `<testID>-close`.

### The toast

`ToastProvider` goes once around the app, inside `ThemeProvider`, and `useToast` shows a toast from any screen:

```tsx
const toast = useToast();
toast.show({ message: 'Note deleted', action: { label: 'Undo', onPress: restore } });
```

| Option        | What it does                                                                                                                                                                                                            |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`     | What happened, in a few words, such as Note saved                                                                                                                                                                       |
| `description` | A second line, in smaller type                                                                                                                                                                                          |
| `tone`        | `neutral` by default, `success` with a check in a circle, or `danger` with an exclamation mark in a circle                                                                                                              |
| `action`      | One button, with its `label`, an optional `icon` before it, such as `undo-2`, and what runs on `onPress`. A press also closes the toast. It is 40 points high, as on a touch screen on the web, and takes a touch of 48 |
| `timeout`     | How long this toast stays, in milliseconds, in place of the provider's                                                                                                                                                  |

- **Where it shows.** On a phone, the toasts fill the width at the bottom of the screen, 16 points from its edges, above the home indicator or the navigation bar. From 600 points they sit 384 points wide in the bottom corner, 24 points from the edges. A new toast comes in below the others. At most three show at once: a fourth hides the oldest, whose time keeps running, and it shows again if a newer one closes first, as on the web. A toast shows over the screen, not over an open sheet.
- **How long it stays.** A toast closes by itself, after 5 seconds unless the app says otherwise. It waits while the app is in the background or a finger is on it, and gets its full time again when the app comes back or the finger lifts. While a screen reader is on, a toast with a button stays until it is closed, so there is time to reach the button. On Android the phone's own setting for the time to take action can make it longer. A swipe to the side or down closes it, and so do its button, the screen reader's close action, VoiceOver's escape gesture and `close` with its id. It fades out where it is, and its button does nothing more while it does. A timeout of 0 or less throws an error, because a message that has to stay belongs in an `Alert`.
- **What the screen reader hears.** Each new toast is read politely, once the screen reader finishes what it is saying: Android reads the toasts' live region, and iOS gets an announcement in its queue, which ends with the button's label, such as Undo. On a toast's words, the screen reader's actions hold one that closes it, named by `closeLabel`, so a toast that waits for its button can close without it. The icons are only drawn, as on the web.

`ToastProvider` takes `closeLabel`, the name of that close action in the app's language, such as Close. It also takes `timeout`, 5,000 milliseconds by default, and `limit`, 3 by default. Unlike the web's, it takes no `label`. A phone has no named regions to jump between, and on Android a name on the toasts' live region would replace the words that TalkBack reads.

### The top bar

`TopBar` takes the web's `start`, `nav` and `end`. It is the header of Expo Router's tabs, as the bottom bar's example below shows, so it adds the status bar's height above itself, and the room of a notch at either side.

- **Its look.** One row that wraps, with 12 points between the start, the nav and the end, and a hairline below, on the page colour, as on the web.
- **What the screen reader hears.** The bar is a toolbar. Each control in it says its own role.

### The bottom bar

`AppNav` takes the web's `label`, `places`, `pathname` and `rail`. In place of the web's links it takes `onSelect`, which gets the pressed place. An app gives it to Expo Router's tabs as their `tabBar`, and handles a press as Expo Router's own bar does: it sends the `tabPress` event through the bar's `emitter`, and then moves with `navigateToTab`. A press on the tab that shows already only sends the event, which scrolls its screen back to the top with `useScrollToTop`, or takes its stack back to its first screen. Expo Router names a tab's route after its file, so the place `/picks` is the route `picks`, and `/` is `index`. It draws only the tabs that the layout declares, and nothing at all when the layout declares none, so the layout, `app/(tabs)/_layout.tsx`, has one `Tabs.Screen` for each place:

```tsx
import { AppNav, isWide, type Place, TopBar } from '@zigordev/ui-native';
import { usePathname } from 'expo-router';
import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
  Tabs,
} from 'expo-router/js-tabs';
import { useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import { AccountButton, Logo } from '../../src/top-bar.native';

const places: readonly Place[] = [
  { href: '/', label: 'Home', icon: 'house' },
  { href: '/picks', label: 'Picks', icon: 'list-checks' },
];

function routeOf(place: Place): string {
  return place.href === '/' ? 'index' : place.href.slice(1);
}

function MainNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const pathname = usePathname();
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  return (
    <AppNav
      label="Main"
      places={places}
      pathname={pathname}
      onHeightChange={onHeightChange}
      onSelect={(place) => {
        const route = state.routes.find((one) => one.name === routeOf(place));
        if (route === undefined) {
          return;
        }
        const event = emitter.emit({
          type: 'tabPress',
          target: route.key,
          canPreventDefault: true,
        });
        const showing = state.routes[state.index]?.key === route.key;
        if (!showing && !event.defaultPrevented) {
          navigateToTab(route.key);
        }
      }}
    />
  );
}

export default function TabsLayout() {
  const wide = isWide(useWindowDimensions().width);
  return (
    <Tabs
      screenOptions={{
        header: () => <TopBar start={<Logo />} end={<AccountButton />} />,
        tabBarPosition: wide ? 'left' : 'bottom',
      }}
      tabBar={(props) => <MainNav {...props} />}
    >
      {places.map((place) => (
        <Tabs.Screen key={place.href} name={routeOf(place)} />
      ))}
    </Tabs>
  );
}
```

`Logo` and `AccountButton` are the app's own parts, for the start and the end of its top bar. The root layout of an app made from the template is a `Stack`, which draws a header over each of its screens. It hides that header for the tabs, or two show, one above the other:

```tsx
<Stack.Screen name="(tabs)" options={{ headerShown: false }} />;
```

- **Where it shows.** On a phone it is a bar along the bottom, above the home indicator, with each place as wide as the others. From 600 points it is a rail 80 points wide at the start, beside the screens, and its places scroll when the window is too low for all of them. With `rail={false}` it hides from 600 points, as on the web. `AppNav` turns into the rail by `isWide`, so the layout asks `isWide` too when it places the bar.
- **Its look.** Each place is its icon, 24 points, over its label, both in the muted colour. The current place has the soft accent behind its icon, the icon in the accent's text colour, and its label semibold in the text colour. A press fills the space behind the icon with the colour the web uses for a hover.
- **Badges.** A place's `badge` shows its `count`, or a dot without one, where the web puts it on the icon.
- **What the screen reader hears.** On Android the bar is a tab list named by `label`, and TalkBack hears each place as a tab. On iOS it has the trait of the phone's own tab bars, with which VoiceOver says that a place is a tab, and which one of how many, in the phone's language. Each place says whether it is selected, and its badge's `label` follows its name.
- **Holding a place.** When an iPhone's text is set to one of the accessibility sizes, holding a place shows its name large in the middle of the screen, as in the phone's own tab bars, and lifting the finger opens it. A long press does nothing more, so Expo Router's `tabLongPress` event is never sent.
- **Its height.** `onHeightChange` gets the height of the bar along the bottom, with the room of the home indicator. The example passes it on to Expo Router, so `useBottomTabBarHeight` tells a screen the real height. Without it, that hook gives the height of Expo Router's own bar, 18 points less.
- **The toasts.** As a bar along the bottom, it lifts the toasts above itself.

### The group switcher

`GroupSwitcher` takes the web's `label`, `title`, `closeLabel`, `groups`, `current` and `actions`, and `onSelect` in place of the web's links.

- **Its button** shows the current group's name, with `label` before it for the screen reader. It is 256 points wide at most, and a longer name is cut with an ellipsis, as on the web.
- **Its sheet** opens on a press, with one row for each group: its initials, its name, its `detail`, its `status` as a pill, and a check on the current one. A long name or detail gives way to the pill. The `actions`, such as a new group, are buttons at the foot of the sheet.
- **A choice** closes the sheet, and `onSelect` gets the group or the action once the sheet has left the screen. So the app can open a screen or another sheet from it.
- **From 600 points** the web shows a menu. A phone has no menu, so the sheet takes its own wide form, a dialog in the middle.
- **Its tests** find its button as `<testID>-open` and the sheet's close button as `<testID>-close`.

### The page tabs

`PageTabs` takes the web's `label`, `tabs` and `pathname`. In place of the web's links it takes `onSelect`, which gets the pressed tab:

```tsx
const pathname = usePathname();

<PageTabs
  label="Sections"
  tabs={[
    { href: '/games', label: 'Games' },
    { href: '/players', label: 'Players' },
  ]}
  pathname={pathname}
  onSelect={(tab) => router.navigate(tab.href)}
/>;
```

- **Which tab is current.** The tab whose `href` holds the path, and the longest one when several do, as on the web. It is semibold, in the text colour, over a thick line in the accent. The others are muted until a press.
- **When the tabs do not fit.** The row scrolls sideways, and it scrolls by itself to show the current tab.
- **Touch.** Each tab is 48 points high, as on the web.
- **What the screen reader hears.** On Android the row is a tab list named by `label`, and TalkBack hears each tab as a tab. On iOS it has the trait of the phone's own tab bars, with which VoiceOver says that each one is a tab, and which one of how many. Each tab says whether it is selected.

### The card

`Card` takes the web's `label`, `title`, `end` and content. In place of a link in the title, it takes `onPress`, and the whole card is then a button:

```tsx
const [picked, setPicked] = useState(false);

<>
  <Card
    label="Today, 21:00"
    title="Spain – Italy"
    end={<Pill>Your pick 2–1</Pill>}
    onPress={() => router.navigate('/matches/spain-italy')}
  />
  <Card
    label="Tomorrow, 20:45"
    title="Portugal – Chile"
    end={
      picked ? (
        <Pill tone="success">Saved</Pill>
      ) : (
        <Button size="sm" onPress={() => setPicked(true)}>
          Pick
        </Button>
      )
    }
  />
  <Card>
    <List>
      <ListRow position={1} title="Ane" detail="9 tasks" value={117} />
      <ListRow position={2} title="Zigor (you)" detail="8 tasks" value={109} current />
    </List>
  </Card>
</>;
```

- **Its look.** As on the web: the raised surface with a hairline and no shadow, the label small and muted, the title large and bold, and the end in the middle of the title's line. A long title wraps, and the end keeps its size.
- **The end.** It holds a pill or a small button. It leaves 8 points of room around itself for a small button's touch of 48 points, and takes them back, so nothing moves.
- **The content.** Words are set as the page's text, also when they hold values, as in `The run stopped at {time}.` Words in the label and the end are set the same way. A `List` placed straight in a card reaches the card's edges, so its rows line up with the title. A hairline separates it from the title, and its first or last row takes the card's corners, as on the web.
- **A card that is a button.** While a finger is on it, the whole card fills with the hover colour, as a pressed `ListRow` does, and it is at least 48 points high. The screen reader hears its label, its title and its end as one button. So, like a `ListRow` that is a button, it holds no other button, which the screen reader could not reach. A card with a button at its end, such as Pick, takes no `onPress`.
- **A heading.** A title that is a `Text` with `accessibilityRole="header"` keeps the title's look, and the screen reader hears it as a heading, as an `h2` in the web's title. Any other title is read as plain text, as on the web.

### The page header and the sections

`PageHeader` takes the web's `title`, `label`, `description`, `status`, `end` and `size`. `PageSection` takes the web's `title`, `variant` and `end`, with the section's content inside it:

```tsx
<>
  <PageHeader
    label="Round 31 · 19–20 Dec"
    title="Standings"
    end={
      <Button variant="soft" size="sm" onPress={() => router.navigate('/invite')}>
        Invite
      </Button>
    }
  />
  <PageSection variant="label" title="Still to do" end="2 tasks">
    <Card title="Clean the kitchen" end={<Pill>Today</Pill>} />
    <Card title="Take out the bins" end={<Pill tone="neutral">Saturday</Pill>} />
  </PageSection>
</>;
```

- **Their look.** As on the web. The header's title is bold at 24 points. Its end lines up with the bottom of the heading, which is the description's last line when there is one, and goes under the heading when the two do not fit. A `status` sits beside the title, or under it. `size="lg"` is for a site's inner page: the title is 30 points, and 36 from 600 points wide, drawn a little tighter, and the description is 17 points. A section's title is as bold and as large as a card's title, or small, muted and semibold with `variant="label"`, and its `end` is small and muted. The ends of the header and of a section leave room for a small button's touch, as a card's end does, and words given straight to a section are set as the page's text.
- **What the screen reader hears.** The header's title and each section's title are headings. A title that is one `Text` with a role of its own keeps that role.
- **What the phone leaves out.** `breadcrumbs`, because the screen's back button does their work. The web also balances a large title over its lines. React Native can do that only on Android, with `textBreakStrategy="balanced"`, and not on iOS, so the phone leaves it out on both.

### The tiles

`Tiles` takes the web's `layout`, and each `Tile` its `label` and `value`:

```tsx
<Tiles layout="pairs">
  <Tile label="Entered" value="11 of 15" />
  <Tile label="Rounds in a prize category" value="7" />
  <Tile label="Best possible" value="13 · 3rd" />
</Tiles>;
```

- **Where they go.** On a phone, as `layout` says: one above the other by default, two to a row with `pairs`, where a last tile without a partner takes a whole row, or all in one row with `row`. From 600 points wide they share one row, whatever the layout. The tiles of a row are as wide and as high as each other, 8 points apart, as on the web.
- **What the screen reader hears.** Each tile is one stop, its label and then its number, such as "Points, 117". The web reads the same pairs from a description list.

### The description list

`DescriptionList` takes the web's `layout`, and each `DescriptionItem` its `label`, `value` and `total`:

```tsx
<>
  <DescriptionList>
    <DescriptionItem label="Your pick" value="0–2" />
    <DescriptionItem label="Exact score" value="+5" />
    <DescriptionItem label="Total" value="+5" total />
  </DescriptionList>
  <DescriptionList layout="columns">
    <DescriptionItem label="Role" value="Product engineer, alone" />
    <DescriptionItem label="When" value="2024 to 2026" />
  </DescriptionList>
</>;
```

- **Its look.** As on the web. In rows, each label is small and muted at the start of its row, and its value at the end, on the same baseline, with figures of one width. A hairline separates the rows. A value too long to sit beside its label moves under it and starts at the same edge. `total` sets a row's label and value in semibold and the text's colour. In a card, the first row starts right under the title and the last ends at the card's padding.
- **In columns.** While the window is narrower than 840 points, each fact is a row, with a hairline above the list and under each row. The labels sit in a column at least 80 points wide and as wide as the longest, and the values beside them in medium weight, with the line height of running text. From 840 points, the facts sit side by side in equal columns, each label over its value, split by hairlines. The width is the window's, as on the web, and not the list's own: an iPad held sideways passes 840 points, and so do most iPhones held sideways, such as the iPhone 16 at 852 points, though the list itself is narrower, within the safe area and the screen's padding.
- **Where the facts come from.** Each `DescriptionItem` is a row of its own, also inside a fragment, such as `{isOwner ? <>…</> : null}`. A component of the app that draws one item is a row too. One that draws several is one row, with no hairline between them, so it draws one each.
- **What the screen reader hears.** Each fact is one stop, its label and then its value, such as "Exact score, +5". The web reads each label with its value from a description list. So a value holds no link and no button: VoiceOver reads the fact as one element and cannot reach a control inside it, where the web's columns can hold a link, such as Code.

### The activity list

`ActivityList` holds the rows. Each `ActivityItem` takes the web's `time`, `dateTime` and `kind`, with its sentence inside it:

```tsx
<ActivityList>
  <ActivityItem
    time="14:02"
    dateTime="2026-12-18T14:02:11"
    kind={<Pill tone="success">Filled</Pill>}
  >
    Bought 0.004 BTC at 61,840.20 USDT.
  </ActivityItem>
  <ActivityItem time="13:47" dateTime="2026-12-18T13:47:05" kind={<Pill tone="info">Signal</Pill>}>
    The price crossed under the lower band.
  </ActivityItem>
</ActivityList>;
```

- **Its look.** As on the web. Each time is small and muted, with figures of one width, such as 19:38, Mon or Oct 12. The times share one column, as wide as the longest, so every sentence starts at the same edge, and a sentence that wraps stays beside the times. `kind` puts a pill in a second column, as wide as the widest pill. On a phone, a list with pills moves each sentence under its time and its pill, across the whole row. When the window is 600 points wide or more, as every iPhone is held sideways, the three sit side by side. A hairline separates the rows, and in a card the first row starts right under the title and the last ends at the card's padding.
- **How the columns line up.** The phone has no grid, so each time and each pill measures itself before the list is first drawn, and the list makes its column as wide as the widest. When one changes, or the phone's text size does, it measures itself again.
- **Rows from a fragment or a component.** Each `ActivityItem` is a row of its own, also inside a fragment. A component of the app can draw one, as in `runs.map((run) => <RunEntry key={run.id} run={run} />)`. The list cannot see the `kind` it gives its item, so that pill measures itself, as the times do, and the list then gives every row a column for the pills. A component that draws several items is one row, so it draws one each.
- **What the screen reader hears.** The rows form a list, and each row is one stop: its time, its pill and its sentence, such as "14:02, Filled, Bought 0.004 BTC at 61,840.20 USDT." So a sentence holds no link and no button: VoiceOver reads the row as one element and cannot reach a control inside it.
- **`dateTime`.** The web puts it in a `time` element, for machines. The phone has no such element and draws only `time`, but it takes `dateTime` as well, so that the props stay the web's.

### The empty state

`EmptyState` takes the web's `title`, `icon`, `description` and `actions`:

```tsx
<EmptyState
  icon={<Icon name="circle-play" />}
  title="No runs yet"
  description="A run starts when you start a strategy on a pair. Its trades, its value and its log show here."
  actions={<Button onPress={() => router.navigate('/runs/new')}>Start a run</Button>}
/>;
```

- **Its look.** As on the web: every part is centred, with 32 points above and below. The icon sits in a circle of 48 points on the sunken fill, in the muted colour, at 24 points unless it names its own size. The title is semibold. The line under it is small and muted, and keeps within the measure, 672 points. The actions sit in a row that wraps, 8 points apart, 16 points under the line.
- **A heading.** A title that is a `Text` with `accessibilityRole="header"` keeps the title's look, and the screen reader hears it as a heading, as an `h2` in the web's title.
- **What the phone leaves out.** `EmptyState`, `DescriptionList`, `DescriptionItem`, `ActivityList` and `ActivityItem` take only `testID`, where the web's take every prop of their element. So the web's empty state can take `role="status"`, and a search that empties a list is read out when it shows. On the phone nothing is read out.

### The start screen and the sign-in screens

`StartFrame` is the first screen of a person who is not signed in, and `SignInFrame` holds what each screen of the way in asks: sign in, sign up, the code of the second step, and a new password.

```tsx
import icon from '../assets/logo/icon.png';

function Logo({ side }: { readonly side: number }) {
  return <Image source={icon} style={{ width: side, height: side, borderRadius: side / 4 }} />;
}

export function Start() {
  return (
    <StartFrame
      logo={<Brand logo={<Logo side={28} />} name="Kini" />}
      media={
        <AppPicture
          label="Round 31 of an office pool, as an example"
          start={<Brand logo={<Logo side={24} />} name="Kini" size="sm" />}
          end={<Avatar name="Ana Ruiz" size="sm" />}
          title="Round 31"
        >
          <Card label="Today, 21:00" title="Spain – Italy" end={<Pill>2–1</Pill>} />
          <Card label="Tomorrow, 20:45" title="Portugal – Chile" end={<Pill>1–1</Pill>} />
        </AppPicture>
      }
      title="A football pool for your friends"
      description="Pick the scores together, and see who knows best."
      actions={
        <>
          <Button size="lg" onPress={() => router.push('/sign-up')}>
            Create an account
          </Button>
          <Button
            size="lg"
            variant="outline"
            tone="neutral"
            onPress={() => router.push('/sign-in')}
          >
            Sign in
          </Button>
        </>
      }
    />
  );
}
```

```tsx
<SignInFrame
  title="Sign in"
  foot={
    <TextLink before="No account yet?" align="center" onPress={() => router.replace('/sign-up')}>
      Create one
    </TextLink>
  }
>
  <TextField label="Email" keyboardType="email-address" autoComplete="email" />
  <TextField label="Password" secureTextEntry autoComplete="current-password" />
  <Button size="lg" onPress={signIn}>
    Sign in
  </Button>
  <Divider>or</Divider>
  <GoogleButton size="lg" onPress={withGoogle}>
    Continue with Google
  </GoogleButton>
</SignInFrame>;
```

- **The start screen.** `StartFrame` is the whole screen, so its route hides the header. The words and the buttons stand at the bottom, in a column at most 400 points wide. The panel over them, in `color-accent-soft`, takes the height they leave, and at least 256 points. When large text needs more than the screen has, the screen scrolls. The `logo` stands as high as the header of the other screens, 44 points on the iPhone and 56 on Android, so it stays where it is when the next screen opens.
- **The picture of the app.** `AppPicture` takes the web's props and, as there, it is no image file: it follows the product's colours, light and dark, and changes when the parts change. It holds a phone's screen of 390 points, drawn 300 points wide, and ends where its panel ends. The names and the numbers in it are made up, so its `label` says that it is an example. The screen reader hears that label and nothing inside, and a finger presses nothing in it.
- **The sign-in screens.** `SignInFrame` takes the web's `title`, `description`, `foot` and content. It draws no card, and it takes no `logo`, which stays in the header of the screen. It scrolls with the screen that holds it. On the web, Google comes before the fields. On a phone it comes after them, so that the button of the form stays in view over the keyboard.
- **From one field to the next.** A field takes a `ref`. With `returnKeyType="next"`, `submitBehavior="submit"` and `onSubmitEditing={() => password.current?.focus()}` on the email, the keyboard's next key leads on to the password, and the keyboard stays open.
- **The button for Google.** Its fill, its line and its words take the colours of [Google's page for such buttons](https://developers.google.com/identity/branding-guidelines), read on 2026-12-31, in light and in dark, and a product never changes them. In every size its mark is half as high as the button, and the space before the words a quarter, as in Google's drawing. Its words are Google's too, such as "Continue with Google", and may be translated. Beside other ways to sign in, it is as large as they are.
- **The text link.** The screen reader hears one link, with the muted words before it. It is as high as its line and takes a touch 48 points high: it leaves that room above and below itself and takes it back with a negative margin, so nothing moves. The view that holds it cuts nothing off, or the touch ends there.

### The progress bar and the meter

`ProgressBar` takes the web's `value` and `max`, which is 100 unless said, and `Meter` takes the same and `target`. Each needs a name, from `accessibilityLabel`:

```tsx
<>
  <ProgressBar value={62} accessibilityLabel="Filling in history" />
  <Meter
    value={30}
    max={60}
    target={40}
    accessibilityLabel="Your points this week"
    aria-valuetext="30 points"
  />
</>;
```

- **Their look.** As on the web: a bar 8 points high on a rounded sunken track, filled from its start in the charts' highlight colour. A value below 0 fills nothing, and one past `max` fills the whole bar. A meter's `target` is a line 2 points thick in the text's colour, which reaches 4 points past the track above and below. Beside words in a row, such as a percentage, the bar takes the room they leave.
- **Their motion.** When the value changes, the fill and the mark move to it over 320 milliseconds, on the standard curve, and at once when the phone is set to reduce motion.
- **What the screen reader hears.** Each is one stop, with its name and its value. The value read out is the share of `max` that the bar fills, in whole percent, so 62 of 100 and 0.62 of 1 both read "Filling in history, 62%". When the number is not a share, such as 30 points, `aria-valuetext` says it in words. TalkBack on Android says that it is a progress bar. VoiceOver on iOS says no role word, as React Native has none to give a bar there. Neither phone has a role for a meter, so TalkBack calls a meter a progress bar too, where the web says meter. Words beside a bar that repeat its value, such as 42 %, hide from the screen reader with `accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`, as `aria-hidden` hides them on the web.

## How to check that it works

- `pnpm exec vitest run --project ui-native` tests every component's look, in each variant, tone, size and state.
- `pnpm --dir template/apps/template-mobile run ios`, or `run android`, shows the components in the template's app. A person who is not signed in sees the start screen and the sign-in screens. When the API cannot be reached, the notes show the danger alert and a soft button.
- When a component shows the wrong colours, check that `ThemeProvider` sits above it, and which mode the phone is in.
- **The parts screen.** The mobile app of toolkit's template shows every component on a screen of its own, `app/parts.tsx`, in its main variants and states, one section each, in light or in dark. Only toolkit has it: a product made from the template has none, as [record 0088](../../docs/adr/0088-only-toolkits-template-photographs-the-phone-parts.md) says. The pipeline's Screens jobs open it on every pull request that changes the app, and take one picture of each component in light and one in dark, named by mode, place and component, such as `parts-light-03-checkbox.png`. The [template's README](../../template/README.md#the-mobile-app) says how the screen opens and why store builds never reach it.
- **A new component joins the screen** in two steps, in `template/apps/template-mobile/src/parts/`: a module `<component>.native.tsx` that exports a `Part`, with the component's `name` and a `Sample` that draws its variants and states, and one line in `all.native.ts` that exports it, in alphabetical order. The flow then photographs it with no change of its own. Keep the samples shorter than the phone's screen, about 600 points, or the picture is cut. A component that opens over the screen, such as the sheet, cannot be photographed inside its section. Its sample gives the control that opens it the test id `<name>-open`, and a control inside it the test id `<name>-close`, with the name in kebab case, such as `sheet-open`. Its name also joins the list `output.opens` at the top of `maestro/flows/steps/photograph-parts.yaml`, and the flow then photographs the whole screen with it open, in a picture whose name ends in `-open`. It closes the sheet's own sample with a swipe down from its title, which tests that swipe on both phones, and every other one with the control named `<name>-close`.
- **Its pictures.** Each job keeps them for seven days as an artifact of the run, `parts-ios` or `parts-android`, even when a flow fails. `gh run list --repo zigordev/toolkit --workflow ci.yml --branch <branch> --limit 1` gives the run's id, then `gh run download <run-id> --repo zigordev/toolkit -n parts-ios -D parts-ios` fetches the iPhone's into the folder `parts-ios`, and `-n parts-android` the Android emulator's. Maestro keeps them in the folders of its run, so `find parts-ios -name 'parts-*.png'` lists them.
