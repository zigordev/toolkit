# 0084. The group switcher opens a sheet on a phone and a menu on a computer

- Status: accepted
- Date: 2026-12-16
- Supersedes: none

## Context

Four planned products move a person between groups: Kini's teams, Co-Live's homes, Mustache's groups and Gpool's pools. On 2026-12-16 their mockups were redrawn on the design system, and the owner asked that every part they miss be added to it. All four put a switcher in the top bar, right after the home link. On a phone it opens a sheet from the bottom with the groups and two actions: join with a code, and create a group. The mockups draw only the phone.

`@zigordev/ui` had no switcher, so it gets `GroupSwitcher`, built on the sheet of the pull request before this one. A sheet from the bottom suits a thumb, but on a wide screen a list drops from the button that opened it. The language selector and the account menu already open Base UI's menu from the top bar, as records [0066](0066-the-account-menu-holds-the-persons-own-choices.md) and [0078](0078-every-app-chooses-its-language-from-one-selector-in-the-top-bar.md) say.

## Decision

On 2026-12-16 the owner chose the menu for computers:

- Below 600 px wide, `GroupSwitcher` opens the sheet, with the groups edge to edge and the actions as buttons at the bottom.
- From 600 px wide, it opens Base UI's menu under the button, lined up with its start. The title heads the menu and names it, every group and every action is a link item, and a line divides the groups from the actions.
- The switcher holds no field in either form. Joining with a code is a link to the app's own page, which holds the field.

## Consequences

- On a computer the switcher works like the other menus of the top bar: the arrow keys move through it, a letter jumps to a row, and Escape puts the focus back on the button.
- Every group and action stays a link in both forms, so it opens in a new tab and goes through the app's router.
- Each product that offers joining with a code needs a page for it.
- The stories test both forms in every product's colours, in light and in dark, with axe.

## Alternatives considered

- **A small panel with the code field inside, on Base UI's popover.** Joining takes one step less. But a form inside a popup is harder to use with a keyboard and a screen reader, its errors need room the panel does not have, and the panel would be a look that only this switcher has.
- **The sheet on every screen, as a dialog in the middle of a computer's screen.** One form to keep. But a dialog darkens the whole page for a quick choice, and it looks unlike the other menus of the top bar.
