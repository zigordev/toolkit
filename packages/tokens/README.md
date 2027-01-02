# @zigordev/tokens

The design tokens of every zigordev app: the colours, the type, the spacing, the corners and the motion, built into CSS custom properties. Every app shares them, and each product wears its own colours. Dark is the default, and light is the other mode.

## What it is

A design token is one named design value, such as `--ds-color-accent-solid` or `--ds-radius-button`. A component and an app's own CSS use the name, never the value, so the value can change in one place.

| Export                    | What it is                                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.css`              | Every token as a CSS custom property, in the layer `ds.tokens`                                                                      |
| `modes`                   | `['light', 'dark']`                                                                                                                 |
| `products`                | `['gpool', 'trading-bot', 'cv', 'kini', 'mustache', 'co-live']`, the products that wear their own colours                           |
| `defaultTheme`            | `{ mode: 'dark' }`: dark, in the template's colours                                                                                 |
| `themeAttributes`         | `{ mode: 'data-mode', product: 'data-product' }`, the attributes on the page's root that choose the mode and the colours            |
| `@zigordev/tokens/native` | The same tokens as JavaScript values for React Native: `nativeTokens`, `nativeTheme({ mode, product })` and the type `NativeTokens` |

[`@zigordev/ui`](../ui/README.md) bundles `tokens.css` into its own stylesheet, so an app that loads `@zigordev/ui/ui.css` has every token.

## Why we have it

Every app shares one set of components, with the same type, spacing and corners: 4 px on buttons and fields, 6 px on cards, and Mona Sans as the typeface. Each product has its own colours, the owner's decision of 2026-11-27 in [record 0058](../../docs/adr/0058-each-product-wears-its-own-colours.md):

| Product                  | Background                    | Accent                |
| ------------------------ | ----------------------------- | --------------------- |
| The template, by default | Anthracite, a blue-grey slate | Lavender              |
| gpool                    | Pine, a dark green-grey       | Mint                  |
| trading-bot              | Plum, an aubergine grey       | Copper                |
| cv                       | Graphite, a near-black grey   | Cobalt, a strong blue |
| kini                     | Ash, a plain grey             | Scarlet, a strong red |
| mustache                 | Ivory, a warm grey            | Baize, a deep green   |
| co-live                  | Umber, a warm brown-grey      | Apricot               |

Cobalt is the owner's choice of 2026-12-29 for the CV. It took the place of an ink without colour. Ash and scarlet are the owner's choice of 2026-12-15 for Kini, a product that is planned and not built yet. Ivory and baize are the owner's choice of 2026-12-16 for Mustache: the green is that of the tapete, the cloth on which the card game Mus is played. Umber and apricot are the owner's choice of 2026-12-15 for Co-Live, a game about sharing the housework.

Without the tokens, each app would copy the values, and the copies would drift.

The mobile apps' native components cannot read CSS variables, so the same values also ship as JavaScript, from the same files, as [record 0061](../../docs/adr/0061-react-native-reads-the-tokens-as-javascript-values.md) says.

## How it works here

The source is a set of JSON files in the format of the W3C's design tokens group, under `src/tokens`:

| Folder            | What it holds                                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `base`            | The tokens that do not change with the product or the mode: type, spacing, corners, motion, layout, control sizes and the colour roles                                                   |
| `color/<product>` | The colour ramps of one product, `default` for the template: its background, its accent and the four states, each with a light and a dark half                                           |
| `color/scale-*`   | Which half of each ramp a mode reads                                                                                                                                                     |
| `mode`            | The surfaces and the elevation of each mode, the accent's lines and sides in a drawing, the colour of another company's logo, black or white, and the colours of Google's sign-in button |

`resolver.json` says which files form the base, which belong to each product and which to each mode. Terrazzo builds them into `dist/tokens.css`:

- the template's colours in the dark mode at `:root`, so a page with no attribute is dark and in the template's colours;
- the light mode at `:root[data-mode="light"]`, at `:root[data-mode="system"]` when the system prefers light, and on every printed page, whatever the mode;
- each product's colour ramps at `:root[data-product="<product>"]`.

Only the tokens that a product or a mode owns are written again, so a radius or a font is set once. A colour role, such as `--ds-color-accent-solid`, points at a step of a ramp; the product decides the ramp, and the mode decides which half of it that step reads. Components use roles, never the ramps themselves.

### The generator

The colour files under `color/` are generated, never written by hand. Each product has two seeds in `src/palette/seeds.ts`, a background and an accent, as colours in OKLCH, a colour space whose lightness looks even across hues. `pnpm --dir packages/tokens run generate` builds twelve steps per ramp from each seed and writes the files:

| Steps  | Job                              | Placed by                                                                                                                                              |
| ------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 to 3 | Page, raised and sunken surfaces | A fixed lightness curve                                                                                                                                |
| 4 to 7 | Hover, pressed and border tints  | A fixed lightness curve                                                                                                                                |
| 8      | Strong border                    | 3.1:1 against the surfaces                                                                                                                             |
| 9, 10  | Solid fill and its hover         | 4.6:1 with their label, white or near-black                                                                                                            |
| 11     | Text                             | 4.6:1 against the surfaces and against step 4 of its own ramp, so muted text stays readable on a row under the pointer, and a soft button when hovered |
| 12     | Strong text                      | 7.5:1 against the surfaces                                                                                                                             |

A drawing takes two more roles of the accent, and each mode points them at a step of its own:

- `--ds-color-accent-line` is a line on the page or on a card, such as an arrow, at 3:1 or more against both. In light it is step 11, because step 9 of a pale accent such as mint gets lost on a white page. In dark it is step 9.
- `--ds-color-accent-solid-side` is the side of a solid shape that has a thickness, such as a layer of `LayerStack`. It is step 11 in light and step 7 in dark.

So contrast holds by construction. Where an accent sits close to a status colour, that status colour moves for that product: gpool's success is a leaf green, trading-bot's danger leans toward crimson, and kini's danger is a raspberry, so an error there does not look like something a person chose. Mustache's success is a sea blue, because a green one would look like its accent, and its info moves to violet to stay apart from that blue. Co-Live's warning is a lemon yellow, because an amber one would look like its apricot. The generator does its colour maths itself, with no library, and makes November's colours exactly.

In the dark, steps 1 to 7 of the backgrounds sit on a lighter curve than those of the accents and the states. A soft fill of an accent or a state shows there because of its colour. The CV's graphite starts lower on that curve than the other six, so its pages are closer to black.

Google decides the colours of its sign-in button, so they are the same in every product and follow the mode only: `--ds-color-google-bg`, `--ds-color-google-border` and `--ds-color-google-fg`. A test holds the three to the exact values of [Google's page](https://developers.google.com/identity/branding-guidelines). `--ds-color-google-bg-hover` is the fill under the mouse: the 8% veil that Google's own button tool lays over it, as one flat colour.

## How to use it

An app loads the stylesheet of `@zigordev/ui`, which holds the tokens, and writes its own CSS Modules with token names only:

```css
.card {
  padding: var(--ds-space-4);
  border-radius: var(--ds-radius-card);
  background-color: var(--ds-color-bg-raised);
  color: var(--ds-color-fg-default);
}
```

The app sets the attributes on the root: the mode, to follow the system's light or dark, and the product, to wear its colours. A name with no colours of its own, such as the template's, wears the default ones:

```tsx
import { themeAttributes } from '@zigordev/tokens';

<html lang="en" {...{ [themeAttributes.mode]: 'system', [themeAttributes.product]: 'gpool' }}>
```

A new product's colours start in toolkit: add its name to `products` in `src/index.ts`, its seeds to `src/palette/seeds.ts`, its context to `src/tokens/resolver.json`, then run `pnpm --dir packages/tokens run generate`, and `pnpm --dir packages/email run generate` for its emails. Until a release carries them, the product wears the default ones.

### In a React Native app

React Native reads no CSS, no `oklch()` and no `rem`, so `@zigordev/tokens/native` gives every token as a value it can use, under the name of its CSS variable without `--ds-`:

| Kind of token            | In CSS                                 | In `@zigordev/tokens/native`                            |
| ------------------------ | -------------------------------------- | ------------------------------------------------------- |
| Colour                   | `oklch(76% 0.12 295)`                  | `'#b7a1f5'`, or `'rgba(0, 0, 0, 0.6)'` when see-through |
| Length                   | `1rem`, `2px`                          | `16`, `2`: pixels, at 16 pixels a rem                   |
| Duration                 | `120ms`                                | `120`: milliseconds                                     |
| Font weight              | `600`                                  | `'600'`, the string React Native takes                  |
| Easing                   | `cubic-bezier(0.2, 0, 0, 1)`           | `[0.2, 0, 0, 1]`, for `Easing.bezier`                   |
| Line height and tracking | `1.5`, `-0.02`                         | The same numbers: multiply by the font size             |
| Font family              | `"Mona Sans Variable", "Mona Sans", …` | `'Mona Sans'`: the first family a phone can load        |
| Shadow                   | `0px 1px 2px oklch(…)`                 | The same, with its colours in `rgba()`                  |

Every value is resolved for each product and mode: `nativeTokens.gpool.dark['color-accent-solid']`, or `nativeTheme({ mode: 'dark', product: 'gpool' })`. The palettes behind the colour scales stay out: a component uses the roles, and a scale step where no role fits. The type `NativeTokens` names every token, so a renamed token fails the type check of the code that uses it.

`src/generated/native.ts` holds the values. `pnpm --dir packages/tokens run generate` writes it from `dist/tokens.css`, after the colour files and the build, and a test fails while it differs from what the generator writes.

## How to check that it works

- `pnpm exec vitest run --project tokens` in `toolkit` reads `dist/tokens.css`, so build first with `pnpm --dir packages/tokens run build`. The tests check that dark is the default, that light changes the colours and nothing else, that each product block changes only its colours, that the committed colour files are what the generator writes, and that every colour pair the components draw meets WCAG 2.2 AA in every product and mode: 4.5:1 for text, 3:1 for field borders and the focus ring.
- A test that says a colour file does not match the generator means the file was edited by hand, or a seed changed without `generate`. Run it, and commit both.
- A colour that looks wrong in one product or mode usually points at a seed in `src/palette/seeds.ts`. Storybook shows every product and mode, with the Product and Mode switches in its toolbar: `pnpm --dir packages/ui run storybook`.
