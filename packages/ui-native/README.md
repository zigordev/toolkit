# @zigordev/ui-native

The design system's components for React Native: the Button, the form fields, the checkbox and the alert. They wear the design tokens of `@zigordev/tokens/native`, in light and in dark, so a product's mobile app looks like its web app.

## What it is

| Export                                 | What it is                                                                                                                                                                                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeProvider`                        | Picks the tokens for the phone's light or dark setting, or a mode the app sets, and a product's colours. Every component needs it above                                                                                                                                                     |
| `useTokens()`                          | The tokens of the nearest `ThemeProvider`, for a screen's own styles                                                                                                                                                                                                                        |
| `Button`                               | A button in four variants (`solid`, `soft`, `outline`, `ghost`), three tones (`accent`, `neutral`, `danger`) and three sizes, with icons, an icon-only form and a loading state                                                                                                             |
| `TextField`, `TextArea`                | A labelled input, with an optional description and an error, and the same with four lines                                                                                                                                                                                                   |
| `CodeInput`                            | One field for the six-digit code from an email, drawn as six boxes, with the phone's own code autofill, an optional description and an error                                                                                                                                                |
| `Checkbox`                             | A labelled checkbox, with an optional description, in a row 48 points high                                                                                                                                                                                                                  |
| `CheckboxGroup`                        | Checkboxes under one label, with an optional description and an error, in one column, or two where each is at least 256 points wide                                                                                                                                                         |
| `SegmentedControl`, `Segment`          | Two or more options side by side on a sunken track, the chosen one raised with a hairline ring, under one label for the screen reader                                                                                                                                                       |
| `List`, `ListRow`                      | Rows of one kind with a hairline between them. A row holds an optional place number and lead, the title in semibold with an optional muted detail under it, an optional bold value and an end. With `onPress` the whole row is a button, and `current` tints it with the accent's soft fill |
| `Alert`                                | A message in four tones (`info`, `success`, `warning`, `danger`), with an optional title                                                                                                                                                                                                    |
| `buttonStyles` and the other `…Styles` | What each component looks like in each state, as a pure function from the tokens to React Native's style objects                                                                                                                                                                            |
| `lineHeight`, `resolveMode`            | Turn a line-height ratio of the tokens into whole pixels, and pick light or dark from a mode and the phone's setting                                                                                                                                                                        |

## Why we have it

`@zigordev/ui` draws the web's components with Base UI and CSS, which React Native cannot use. A mobile app still needs the same buttons and fields, in the same colours, and each product would otherwise draw its own. [Record 0062](../../docs/adr/0062-native-components-ship-as-their-own-package.md) holds why this is a package of its own.

## How it works here

- **The tokens.** `ThemeProvider` reads `nativeTheme` from `@zigordev/tokens/native`: every token as a value React Native takes, with colours as `#rrggbb` and sizes as numbers. A press uses the tokens the web uses for a hover.
- **Logic apart from the view.** Each component's look is a pure function, such as `buttonStyles(tokens, look)`, which Vitest tests with the real tokens. The component itself, in a file named `*.native.tsx`, only lays out React Native's views and passes them those styles.
- **Coverage.** `pnpm check` leaves `*.native.tsx` out of coverage, as it leaves `*.client.tsx` out. The template's mobile app runs the components on the simulator and the emulator, and Maestro will test its screens.
- **Accessibility.** Each component gives the screen reader its role and state: a button, a busy or disabled button, a checkbox that is checked, a segment or a row that is selected, a list, an alert. A field's error is read out when it appears.
- **Touch targets.** Everything a finger presses is at least 44 points high and wide, the floor Apple sets. Rows and checkboxes are 48 points high, the large control size, and a segment reaches 48 points through `hitSlop`, which widens where a press lands without changing the look.
- **The code input.** The web lines its digits up with its boxes through a font of one width, and the phones show the system font. So `CodeInput` lays one field the screen does not show over six boxes it draws, each with its digit. The one field keeps the phone's own code autofill, paste and delete. It keeps digits only, up to six, and a code the phone fills in twice stays one code. With no cursor to see, the box the next digit goes into takes the focus ring.
- **What the phone leaves out.** A `Segment` and a `ListRow` are buttons with `onPress`, with no link form, because the app does its own navigation. A plain `ListRow`, without `onPress`, can hold a small button at its end, and a row that is a button holds none.
- **The font.** The phones show the system font for now. Loading the font that the tokens name comes with a later part.

## How to use it

Add the package with the tokens it draws from. A mobile app has `react` and `react-native` already:

```bash
pnpm add @zigordev/ui-native @zigordev/tokens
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

## How to check that it works

- `pnpm exec vitest run --project ui-native` tests every component's look, in each variant, tone, size and state.
- `pnpm --dir template/apps/template-mobile run ios`, or `run android`, shows the components in the template's app. When the API cannot be reached, its start screen shows the danger alert and a soft button.
- When a component shows the wrong colours, check that `ThemeProvider` sits above it, and which mode the phone is in.
