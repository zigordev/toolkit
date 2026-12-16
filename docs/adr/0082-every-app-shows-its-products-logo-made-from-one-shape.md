# 0082. Every app shows its product's logo, made from one shape

- Status: accepted
- Date: 2026-12-16
- Supersedes: none

## Context

On 2026-12-15 the owner asked that every app can show a logo, by default, perhaps through the template. No app showed one. The template held no picture at all. Its web app had no icon for the browser tab, so `/favicon.ico` answered 404. Its phone app set no icon and no splash, so Expo's placeholder showed. The email layout of `@zigordev/email` had no header mark.

A product needs its logo in about eleven files, each with rules of its own. iOS wants a square icon of 1,024 pixels with no transparency, and rounds the corners itself. Android crops its icon to a shape the phone chooses, and shows only the middle 72 of the icon's 108 units. Since Android 13 it also tints a one-colour layer to match the wallpaper, and it shows a notification icon as a white silhouette. Browsers want an icon for the tab, a 180-pixel icon for a phone's home screen, and a picture of 1,200 by 630 pixels for a shared link. Made by hand, these files drift from each other and from the product's colours.

Six products are planned: the playground, the CV, Gpool, Kini, Co-Live and Mustache. On 2026-12-16 the owner compared three styles for them, drawn for all six. The contrast read that day ruled out the two styles that put the product's colour on a fixed background. Mustache's green reaches 2.2:1 on its dark page. On white, the template's lavender reaches 2.2:1, Gpool's mint 1.7:1 and Co-Live's apricot 1.8:1, under the 3:1 that a shape needs. The two colours of each product's main button already reach from 4.8:1, for Kini, to 13.4:1, for the CV.

## Decision

The owner answered four questions on 2026-12-16.

1. **No default logo.** A product starts with its own logo. The `new-product` skill asks for it first. The template holds a sample shape for its own tests, and a product may not keep it.
2. **One shape per product, and sharp makes every size.** A product draws one shape in `logo/mark.svg`: one colour, on a grid of 48 by 48 units, inside 6 to 42, with no text. `zigordev logo` makes every file from it with sharp. Each web app gets the tab icon as SVG and as ICO, the home-screen icon, the shared-link picture and the email header. Each phone app gets its icon, Android's adaptive, themed and notification icons, and the splash. The command records the hash of the shape, the colours and the hash of each file in `logo/made.json`, and the files are committed.
3. **Each product's planning session drafts the logo.** It draws two or three shapes in the shared style, and the owner picks one.
4. **The colour tile.** The tile is the product's `color-accent-solid` from `@zigordev/tokens`, and the shape is drawn in its `color-accent-on`: the two colours of its main button. `logo/logo.json` names the product. Without it, the template's colours apply.

A product lists sharp and `@zigordev/tokens` among its dev dependencies, and the command loads both from the product's own folder. `@zigordev/dev` does not ship sharp, so the repos that draw no logo, such as platform and notifications, never download it. [Logos](../handbook/logos.md) holds the drawing rules and the list of files.

## Consequences

- One small file holds each product's logo. When the product's colours change in the tokens, one run of the command brings every size along.
- The products look related: the same tile, the same proportions and the same corners, each in its own colours.
- The made files sit in git, about 61 KB for a web app and a phone app with the sample shape. A shape changed without a run of the command leaves them stale. A rule of `zigordev check`, in a later pull request, fails on a missing logo, on stale files and on the template's sample outside toolkit.
- sharp brings libvips, a native image library, about 19 MB on disk on this Mac. sharp is under the Apache-2.0 licence and its prebuilt libvips under LGPL-3.0-or-later. Both are free, with no paid plan.
- The template's apps, the `new-product` skill and the planning sessions change to match, each in its own pull request or session.

## Alternatives considered

- **Before a product has its own logo.** A, a monogram made from the product's name and colours, and C, one shared zigordev mark. Both let a product ship with a logo nobody chose. The owner wants each product to have its own from the start.
- **How the sizes are made.** B, the same command on @resvg/resvg-js 2.6.2, under MPL-2.0, last changed on 2026-06-30, while sharp changes every day and was already in the lockfile through Next.js. C, pictures exported by hand and checked by a test, which leaves eleven exports per product to a person.
- **Who designs each logo.** B, the owner brings each one. The planning sessions already hold each product's colours and mockups.
- **The shared style.** B, a dark tile in the app's own page colour, where Mustache's green falls to 2.2:1. C, no tile, the shape alone on white, where lavender, mint and apricot fall under 3:1. Both need other shades of each product's colour.
- **sharp shipped inside `@zigordev/dev`,** as the first plan said. Every repo that installs the package would download libvips, though only the products draw a logo.
