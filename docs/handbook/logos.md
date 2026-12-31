# Logos

Every product has its own logo, and every app of the product shows it: on the browser tab, on the phone's home screen, on the splash, in a notification, on a shared link and in the emails. The owner chose how on 2026-12-16, and [record 0082](../adr/0082-every-app-shows-its-products-logo-made-from-one-shape.md) keeps the decision.

## What it is

A product's logo is one shape, drawn in one file: `logo/mark.svg`, at the root of the product's repo. The command `zigordev logo` puts the shape on a tile in the colours of the product's main button, and makes from it every file that the browsers, the phones and the email need.

![The files the command makes, drawn from the template's sample shape in the template's colours: the iPhone and Android icons, Android's themed icon, the splash, a notification, the browser tab at 16, 32 and 48 pixels, the home-screen icon, the email header and the shared-link picture](images/logos-files.png)

Each web app and each phone app of the repo gets its own copies:

| File                                       | Where it shows                                                      | Size                   |
| ------------------------------------------ | ------------------------------------------------------------------- | ---------------------- |
| Web: `src/app/icon.svg`                    | The browser tab, in browsers that read SVG                          | Any                    |
| Web: `src/app/favicon.ico`                 | The browser tab in the others, and bookmarks                        | 16, 32 and 48 px       |
| Web: `src/app/apple-icon.png`              | An iPhone's home screen, when someone adds the site to it           | 180 px                 |
| Web: `src/app/opengraph-image.png`         | The picture beside a shared link                                    | 1,200 by 630 px        |
| Web: `public/logo/email.png`               | The header of the product's emails                                  | 144 px, shown at 48 px |
| Phone: `assets/logo/icon.png`              | The app's icon on an iPhone, and on Android before version 8        | 1,024 px               |
| Phone: `assets/logo/adaptive-icon.png`     | The front layer of Android's icon, on the tile colour               | 1,024 px               |
| Phone: `assets/logo/monochrome-icon.png`   | Android's themed icon, which the phone tints to match the wallpaper | 1,024 px               |
| Phone: `assets/logo/splash-icon.png`       | The splash, on the tile colour, while the app starts                | 1,024 px               |
| Phone: `assets/logo/notification-icon.png` | A push on Android, as a white silhouette                            | 96 px                  |
| Phone: `assets/logo/colours.json`          | The tile and ink colours, for the app's settings                    | None                   |

The web files use the names that Next.js looks for in the app folder. Next.js adds the matching tags to the head of every page by itself.

## Why we have it

People find an app among others by its icon. Without a logo, a product shows a blank tab in the browser, Expo's placeholder on the phone and nothing in its emails.

Eleven files in four formats, each with its platform's rules, drift apart when they are made by hand. One shape and one command keep them in step. A change of the product's colours in `@zigordev/tokens` needs one run of the command, and every file follows.

## How it works here

**The shape** follows six drawing rules, so that it reads in every place:

1. It sits in `logo/mark.svg`, with `viewBox="0 0 48 48"`.
2. It has one colour: black or `currentColor`. The command paints it. A hole is cut with `fill-rule="evenodd"`, or with a second path drawn the other way round.
3. It stays inside 6 to 42 on both axes, so it fits every tile and Android's crop. The command measures the drawing and refuses one that reaches more than a quarter of a unit further.
4. It holds no text, picture, script or style, links to no other file, and uses no gradient and no transparency.
5. Its details and gaps are at least 2.5 units wide, so it still reads at 16 pixels, in a browser tab. The command cannot judge this: look at the smallest tab icon.
6. It reads as a flat silhouette, because Android shows the notification and themed icons that way.

**The colours** come from `@zigordev/tokens`. The tile is the product's `color-accent-solid`, and the shape is drawn in its `color-accent-on`, as on the product's main button. The product is the `name` in the repo's `package.json`, such as `gpool`. While the tokens hold no colours for that name, the default ones apply, and the command says so. A repo whose name is not the product's names it in `logo/logo.json`, as in `{ "product": "gpool" }`.

**The proportions** are the same for every product:

- The tab icon draws the shape at 74% of the tile, with corners of 22.5%, so that it reads at 16 pixels.
- The home-screen icons draw it at 64%, on a square tile that the phone rounds.
- Android's layers draw it at 64% of the part that Android always shows, so it matches the iPhone icon.
- The shared-link picture fills 1,200 by 630 pixels with the tile colour and draws the shape at four sevenths of the height.
- The splash and the notification icon draw the shape alone. The splash sits on the tile colour.

**The record.** `logo/made.json` holds the version of these rules, the hash of the shape, the product, the colours and the hash of each file. The `logo` rule of `zigordev check` reads it, with no need of sharp, in `pnpm check` and in CI. It fails when a product has no shape, when its shape is still the template's sample, and when a file is missing, changed by hand or older than the shape. It does not compare the colours with the tokens, because a new version of them would then stop every update of the packages. When another version of the command made the files, it only warns.

**Where the apps show it.** The template's two apps show every file, and a product made from it keeps the same wiring:

- The web app shows the tab icon before the product's name, in its top bar and on its front page, and larger above the title of the pages around sign-in. The shared-link picture needs a full address, so the web app reads its own from `APP_URL`, such as `https://gpool.zigordev.com`, and does not start without it. Its proxy leaves the logo files out, and its image copies `public/`, which holds the email header.
- The phone app's `app.config.cjs` reads `assets/logo/colours.json` and hands the files and the tile colour to Expo: the icon, Android's adaptive and themed layers, the notification icon and its colour, and the splash, through `expo-splash-screen`.
- The emails show the logo at 48 pixels above the message, with the product's name beside it, through [`@zigordev/email`](../../packages/email/README.md). The picture comes from the product's own address each time somebody opens the email, also years later, so `/logo/email.png` never moves. A mail app that blocks pictures shows the name alone.

**Where it runs.** The command runs on the laptop, when the shape or the colours change. The files it makes are committed, so the pipeline and the builds need no sharp. It loads sharp and `@zigordev/tokens` from the product's own `node_modules`, never from a copy elsewhere, so the product lists both among its dev dependencies.

## How to use it

Gpool, for example, draws its shape and saves it as `logo/mark.svg`. Then, at the root of its repo:

```bash
pnpm exec zigordev logo
```

The command says what it painted and lists each file it wrote:

```text
zigordev logo: logo/mark.svg in #0d1914, on #6fd7bd
  apps/gpool-mobile/assets/logo/icon.png
  apps/gpool-mobile/assets/logo/adaptive-icon.png
  apps/gpool-mobile/assets/logo/monochrome-icon.png
  apps/gpool-mobile/assets/logo/splash-icon.png
  apps/gpool-mobile/assets/logo/notification-icon.png
  apps/gpool-mobile/assets/logo/colours.json
  apps/gpool-web/src/app/icon.svg
  apps/gpool-web/src/app/favicon.ico
  apps/gpool-web/src/app/apple-icon.png
  apps/gpool-web/src/app/opengraph-image.png
  apps/gpool-web/public/logo/email.png
zigordev logo: 11 files written, and logo/made.json records them
```

Commit the shape, `logo/made.json` and the files together.

## How to check that it works

| Try this                                                               | What must happen                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| Run `pnpm exec zigordev logo` twice                                    | The second run writes the same files, and git shows no change |
| Open the 16-pixel picture inside `favicon.ico`                         | The shape is still recognisable                               |
| Move a point of the shape to 3, and run the command                    | It refuses, and says how far the shape reaches                |
| Add a `<text>` element to the shape, and run the command               | It refuses, and names the element                             |
| Run the command in a repo without sharp in its dev dependencies        | It says which package the folder lacks, and ends with code 1  |
| Change a file it made by hand, and run `pnpm exec zigordev check logo` | It names the file, and ends with code 1                       |
| Sign up on the laptop, and open the email at `http://mail.localhost`   | It shows the logo and the product's name above the message    |
| Read the head of a page of the web app                                 | It names the three icons, and a picture on the app's address  |
| Build the phone app and start it                                       | The splash and the home screen show the shape on its tile     |

When the command refuses, its message names the rule that the shape breaks or the file that is missing. Fix the shape or the settings, and run it again. When the colours look wrong, check the name in `package.json`, or in `logo/logo.json` when the repo has one, against the products of `@zigordev/tokens`.
