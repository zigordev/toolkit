# 0099. The top bar stays at the top of the screen

- Status: accepted
- Date: 2026-12-23
- Supersedes: the part of [0090](0090-a-sites-links-sit-in-the-top-bar-when-wide-and-in-a-floating-bar-when-narrow.md) that puts a site's links in a floating bar when narrow

## Context

`AppShell` kept the main places in view: a bar at the bottom of a phone, and a rail beside the content from 600 px. The top bar scrolled away with the page, and with it the product's name, its language and its actions.

Record 0090 put a site's links in the top bar when wide, and in a floating bar at the bottom when narrow, which marks the part of the page in view. On the CV, a long page, a computer showed no links past the first screen, and nothing said which part was in view. On an iPhone, Safari keeps its own address bar at the bottom by default, so the two bars stack, and the floating bar covers about a tenth of the screen.

On 2026-12-23 the owner compared both on the CV's mockups, scrolled into Experience, and chose a top bar that stays, with the part in view marked. Asked whether that belongs to each app or to the design system, the owner chose "Default for all": every product's top bar stays.

## Decision

- `AppShell` pins its top bar for every product, with no switch: sticky at the top of the screen, in the page's colour, above the content at z-index 2, and below menus, sheets and toasts at 3 and 4.
- The page keeps a scroll padding at its top: the biggest control, 48 px, the bar's padding, 24 px, and 16 px more. A link to a part of the page, and a control that gets the focus, land below the bar.
- On a screen lower than 480 px, 30 rem, such as a phone turned sideways, the bar scrolls with the page and the padding goes.
- The skip link sits above the bar, at z-index 3.
- `HeaderNav` takes `inView`, the address of the part of the page in view, as `AppNav` does. That link says `aria-current="location"` and wears the current page's fill, in the row and in the menu sheet.
- A site's links sit in the pinned top bar at every width: in the row from the switch point, and in the menu sheet below it. The floating `AppNav` stays in the design system for a product that wants it. The CV moves from it to the menu in its own pull request.

## Consequences

- The product's name, its links, its language and its account menu are one tap away from any point of every page, in every product.
- The bar covers the top of the screen: 65 px with medium controls, 73 px with the menu button. A page that needs the whole height, such as a full-screen map, will need a way out, decided when one comes.
- The padding fits a bar on one line. A bar that wraps is taller, so a top bar keeps to one line, and `HeaderNav` folds its links into the menu when they do not fit.
- The focus never hides under the bar, as success criterion 2.4.11 of WCAG 2.2 asks.
- The bar is solid, not see-through as the mockup drew it. The tokens hold no page colour with transparency, and a see-through bar needs one for every product and mode in `@zigordev/tokens`.
- The template's user manual says that the bar stays. Every product gets the change with its next update of `@zigordev/ui`.
- The stories test the pinned bar on a phone and on a computer, the bar that scrolls away on a phone turned sideways, a link and the focus landing below it, the skip link above it, and `inView` in the row and in the menu, in every product's colours and both modes, with axe.
- The rest of record 0090 holds: `switchAt`, `HeaderNav` without its menu, and `AppNav`'s `floating` and `inView`.

## Alternatives considered

- **Pinned only in the apps that ask for it**, through an option on `AppShell`. No product changes until it asks. But products drift apart, each app has to remember it, and each would carry the padding and the focus rule itself. The owner chose the default on 2026-12-23.
- **The floating bar below 900 px, and a pinned top bar on computers only.** The smallest change for the CV. But a site keeps two navigations in step, and the bar still stacks over Safari's own bar on an iPhone.
- **A bar that hides while the page scrolls down and comes back when it scrolls up**, as many phone apps do. More room for the content. But it needs a script, it moves under the reader's eyes, and a page read from top to bottom gains little.
- **A script that measures the bar to set the padding.** Exact for every bar. But `AppShell` holds no state and renders on the server, and a bar on one line is never taller than its biggest control and its padding.
