# @zigordev/ui-native

The design system's components for React Native: the Button, the form fields, the checkbox and the alert. They wear the design tokens of `@zigordev/tokens/native`, in light and in dark, so a product's mobile app looks like its web app.

## What it is

| Export                                 | What it is                                                                                                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeProvider`                        | Picks the tokens for the phone's light or dark setting, or a mode the app sets, and a product's colours. Every component needs it above                                         |
| `useTokens()`                          | The tokens of the nearest `ThemeProvider`, for a screen's own styles                                                                                                            |
| `Button`                               | A button in four variants (`solid`, `soft`, `outline`, `ghost`), three tones (`accent`, `neutral`, `danger`) and three sizes, with icons, an icon-only form and a loading state |
| `TextField`, `TextArea`                | A labelled input, with an optional description and an error, and the same with four lines                                                                                       |
| `Checkbox`                             | A labelled checkbox, with an optional description                                                                                                                               |
| `Alert`                                | A message in four tones (`info`, `success`, `warning`, `danger`), with an optional title                                                                                        |
| `Pill`                                 | A state in a small rounded label, in six tones (`accent`, `neutral`, `info`, `success`, `warning`, `danger`). Its words stay on one line and end in an ellipsis                 |
| `Avatar`                               | A person's initials or photo in a circle, in one colour for everyone: the product's soft accent. In three sizes, and square for a group such as a team                          |
| `AvatarGroup`                          | Two or more avatars that overlap, such as a pair, which the screen reader reads as one picture with one name                                                                    |
| `Badge`                                | A count, such as 3 picks missing, or a dot for something new, on an icon button. The screen reader skips it, so its words go into the button's label                            |
| `buttonStyles` and the other `…Styles` | What each component looks like in each state, as a pure function from the tokens to React Native's style objects                                                                |
| `lineHeight`, `resolveMode`            | Turn a line-height ratio of the tokens into whole pixels, and pick light or dark from a mode and the phone's setting                                                            |
| `initialsOf`                           | The initials an avatar shows: the first letters of the first and the last word of a name, as on the web                                                                         |

## Why we have it

`@zigordev/ui` draws the web's components with Base UI and CSS, which React Native cannot use. A mobile app still needs the same buttons and fields, in the same colours, and each product would otherwise draw its own. [Record 0062](../../docs/adr/0062-native-components-ship-as-their-own-package.md) holds why this is a package of its own.

## How it works here

- **The tokens.** `ThemeProvider` reads `nativeTheme` from `@zigordev/tokens/native`: every token as a value React Native takes, with colours as `#rrggbb` and sizes as numbers. A press uses the tokens the web uses for a hover.
- **Logic apart from the view.** Each component's look is a pure function, such as `buttonStyles(tokens, look)`, which Vitest tests with the real tokens. The component itself, in a file named `*.native.tsx`, only lays out React Native's views and passes them those styles.
- **Coverage.** `pnpm check` leaves `*.native.tsx` out of coverage, as it leaves `*.client.tsx` out. The template's mobile app runs the components on the simulator and the emulator, and Maestro will test its screens.
- **Accessibility.** Each component gives the screen reader its role and state: a button, a busy or disabled button, a checkbox that is checked, an alert, an avatar with a `label` as a picture, and a group of avatars as one picture named by its `label`. A badge, and an avatar without a label, are only drawn, and the screen reader skips them. Their words go on the control or sit beside them, as on the web.
- **Touch.** A finger reaches every button across at least 48 points, the height of the large button, which is more than the 44 points Apple asks for and as much as Android asks for. A smaller button keeps its look and takes a wider touch through `hitSlop`: 8 points around a small one, 4 around a medium one. React Native never lets a touch reach past the view that holds the button, so a row of small buttons needs 8 points of room above and below it for the full 48.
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

A badge goes inside an icon-only `Button`, after its icon, and its words go into the button's `accessibilityLabel`. For 99+, write "more than 99". A count of 0 or less shows nothing, so the app can pass the number it has. Avatars that overlap go in an `AvatarGroup`, which names them once:

```tsx
import { Avatar, AvatarGroup, Badge, Button } from '@zigordev/ui-native';

export function Requests({ icon, openAccount }: RequestsProps) {
  return (
    <>
      <Button
        iconOnly
        variant="ghost"
        tone="neutral"
        accessibilityLabel="Account, 2 requests to join"
        onPress={openAccount}
      >
        {icon}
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

## How to check that it works

- `pnpm exec vitest run --project ui-native` tests every component's look, in each variant, tone, size and state.
- `pnpm --dir template/apps/template-mobile run ios`, or `run android`, shows the components in the template's app. When the API cannot be reached, its start screen shows the danger alert and a soft button.
- When a component shows the wrong colours, check that `ThemeProvider` sits above it, and which mode the phone is in.
