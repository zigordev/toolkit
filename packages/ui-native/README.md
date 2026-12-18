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
| `Sheet`                                | A short task or a choice over the screen: a panel that rises from the bottom of a phone, and a card in the middle from 600 points wide                                          |
| `ToastProvider`                        | The place for toasts, around the whole app: short messages after an action, such as Note saved, at the bottom of the screen. Some hold one button, such as Undo                 |
| `useToast`                             | Shows a toast from any screen with `show`, and closes one with `close`. `ToastOptions` is what one toast says and does                                                          |
| `buttonStyles` and the other `…Styles` | What each component looks like in each state, as a pure function from the tokens to React Native's style objects                                                                |
| `lineHeight`, `resolveMode`            | Turn a line-height ratio of the tokens into whole pixels, and pick light or dark from a mode and the phone's setting                                                            |

## Why we have it

`@zigordev/ui` draws the web's components with Base UI and CSS, which React Native cannot use. A mobile app still needs the same buttons and fields, in the same colours, and each product would otherwise draw its own. [Record 0062](../../docs/adr/0062-native-components-ship-as-their-own-package.md) holds why this is a package of its own.

## How it works here

- **The tokens.** `ThemeProvider` reads `nativeTheme` from `@zigordev/tokens/native`: every token as a value React Native takes, with colours as `#rrggbb` and sizes as numbers. A press uses the tokens the web uses for a hover.
- **Logic apart from the view.** Each component's look is a pure function, such as `buttonStyles(tokens, look)`, which Vitest tests with the real tokens. The component itself, in a file named `*.native.tsx`, only lays out React Native's views and passes them those styles.
- **Coverage.** `pnpm check` leaves `*.native.tsx` out of coverage, as it leaves `*.client.tsx` out. The template's mobile app runs the components on the simulator and the emulator, and Maestro will test its screens.
- **Accessibility.** Each component gives the screen reader its role and state: a button, a busy or disabled button, a checkbox that is checked, an alert.
- **The font.** The phones show the system font for now. Loading the font that the tokens name comes with a later part.
- **The safe area.** The sheet and the toasts sit outside the screen's scroll view, so they read the room that the phone's own bars take from `react-native-safe-area-context`, on both phones. Every Expo Router app has it, with its provider at the root.

## How to use it

Add the package with the tokens it draws from. A mobile app has `react` and `react-native` already, and an Expo Router app has `react-native-safe-area-context`:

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

### The sheet

`Sheet` takes the web's props: `title`, `closeLabel`, an optional `label` above the title, a `description`, the content, and optional buttons in `footer`. It opens from a `trigger`, such as a `Button`, or through `open` and `onOpenChange`, and `defaultOpen` opens it at once.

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
- **How it closes.** The close button, a tap on the scrim, the back button on Android, and a swipe down on the grab bar or the title close it. A swipe of more than a quarter of its height, or a quick flick, closes it, and a shorter one springs back.
- **What the screen reader hears.** The title is a heading, and the close button reads `closeLabel`. While the sheet is open, VoiceOver stays inside it, and the escape gesture closes it. The grab bar is only drawn.
- **Motion.** It slides up with the emphasized curve in 200 ms, and a card fades in from a little smaller. When the phone asks for less motion, it shows and hides at once.

Until the icons come, the close button draws ✕ as text, and the screen reader hears its label instead.

### The toast

`ToastProvider` goes once around the app, inside `ThemeProvider`, and `useToast` shows a toast from any screen:

```tsx
const toast = useToast();
toast.show({ message: 'Note deleted', action: { label: 'Undo', onPress: restore } });
```

| Option        | What it does                                                                           |
| ------------- | -------------------------------------------------------------------------------------- |
| `message`     | What happened, in a few words, such as Note saved                                      |
| `description` | A second line, in smaller type                                                         |
| `tone`        | `neutral` by default, `success` with a check, or `danger` with an exclamation mark     |
| `action`      | One button, with its `label` and what runs on `onPress`. A press also closes the toast |
| `timeout`     | How long this toast stays, in milliseconds, in place of the provider's                 |

- **Where it shows.** On a phone, the toasts fill the width at the bottom of the screen, 16 points from its edges, above the home indicator or the navigation bar. From 600 points they sit 384 points wide in the bottom corner, 24 points from the edges. A new toast comes in below the others. At most three show at once, and a fourth hides the oldest. A toast shows over the screen, not over an open sheet.
- **How long it stays.** A toast closes by itself, after 5 seconds unless the app says otherwise. It waits while the app is in the background, and gets its full time again when the app comes back. On Android the phone's own setting for the time to take action can make it longer. A swipe to the side or down closes it. A timeout of 0 or less throws an error, because a message that has to stay belongs in an `Alert`.
- **What the screen reader hears.** Each new toast is read politely, once the screen reader finishes what it is saying: Android reads the toasts' live region, and iOS gets an announcement in its queue. The check and the exclamation mark are only drawn.

`ToastProvider` takes `label`, the name of the toasts' region in the app's language, such as Notifications, `timeout`, 5,000 milliseconds by default, and `limit`, 3 by default.

## How to check that it works

- `pnpm exec vitest run --project ui-native` tests every component's look, in each variant, tone, size and state.
- `pnpm --dir template/apps/template-mobile run ios`, or `run android`, shows the components in the template's app. When the API cannot be reached, its start screen shows the danger alert and a soft button.
- When a component shows the wrong colours, check that `ThemeProvider` sits above it, and which mode the phone is in.
