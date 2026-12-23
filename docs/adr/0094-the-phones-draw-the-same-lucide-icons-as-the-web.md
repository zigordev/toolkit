# 0094. The phones draw the same Lucide icons as the web

- Status: accepted
- Date: 2026-12-21
- Supersedes: none

## Context

The web draws its icons from Lucide, through `lucide-react`, as [record 0060](0060-every-app-navigates-from-one-list-of-places.md) says. `@zigordev/ui` offers 91 of them by Lucide's own names, in one list, and a product names each icon once, in its list of places.

The phone versions of the design system's parts, which the owner asked for on 2026-12-18, need the same icons: the bottom bar's places, the group switcher's actions, the sheet's close button, the toasts' marks, the chips' check mark and the stepper's minus and plus. Until now `@zigordev/ui-native` drew text marks in their place, such as ✕, hidden from the screen reader.

On npm, on 2026-12-21:

- `lucide-react-native` 1.94.0 is the same release of Lucide as the web's `lucide-react` 1.94.0, which Renovate's batch brought that day, with the same names and shapes, under the ISC licence. It draws through `react-native-svg`, versions 12 to 15, and offers each icon as a file of its own, `lucide-react-native/icons/<name>`.
- `react-native-svg` 15.16.0, under the MIT licence, is the version that Expo SDK 58 names. It is a native library, which `expo prebuild` links into both apps.

The owner chose Lucide for the phones on 2026-12-21.

## Decision

- `@zigordev/ui-native` draws its icons with `lucide-react-native`, from the catalog named `shipped`, at the version of the web's `lucide-react`. A test in `packages/dev/src/workspace.test.ts` fails while the two versions differ.
- `react-native-svg` is a peer dependency of `@zigordev/ui-native`. Each phone app lists it at the version that its Expo SDK names.
- The phone's `Icon` takes the web's names. A test in `packages/ui-native/src/icon/names.test.ts` fails while the two lists differ, so a new icon joins both in one pull request.
- Each icon comes from its own file, never from the package's main entry. Metro, which bundles the phone apps, keeps every icon that the main entry lists, so the template's iOS bundle measured 6.74 MB with it and 4.21 MB without it on 2026-12-22. A test in `packages/ui-native/src/icon/imports.test.ts` fails on any other import of Lucide.

## Consequences

- A product names an icon once, and its web app and its phone app draw the same shape.
- Renovate's weekly batch of minor and patch updates moves both Lucide packages in one pull request, so the test holds. A new major version of Lucide moves both by hand, as every major version does. `react-native-svg` moves with Expo's group, as the other `react-native-*` libraries do.
- Every phone app carries all 91 icons, as every web page that shows an `Icon` does, because `Icon` imports its whole list. Each one is a few SVG paths.
- The parts that drew text marks switch to `Icon`: the sheet and the toasts with their next change, and the chips and the stepper once `Icon` is in main.

## Alternatives considered

- **Expo's `@expo/vector-icons`.** It comes with Expo, so nothing new is added. It has no Lucide set, so the phone's shapes would differ from the web's, house-heart, cooking-pot and chart-candlestick would be missing, and a product would name each icon twice.
- **No icons on the phones for now.** Nothing new is added, but the bottom bar and the group switcher wait, and the parts that draw text marks are reworked later.
