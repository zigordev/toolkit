# 0090. A site's links sit in the top bar when wide, and in a floating bar when narrow

- Status: accepted
- Date: 2026-12-21
- Supersedes: [0067](0067-sites-with-a-few-pages-put-their-links-in-the-top-bar.md)

## Context

[Record 0067](0067-sites-with-a-few-pages-put-their-links-in-the-top-bar.md) gave a site with a few pages, such as the CV, its links in the top bar from 600 px. Below 600 px, a menu button opens a sheet as big as the screen. [Record 0080](0080-a-sites-links-sit-in-the-middle-of-the-top-bar.md) put the row of links in the middle of the bar.

The CV's plan, which the owner agreed on 2026-12-14, draws something else:

- Below 900 px, a floating bar at the bottom: centred, at most 440 px wide, with round ends and a solid background over the content. It marks the current page, and the part of a page in view, such as Contact at the end of the home page.
- From 900 px, the links in the top bar, and no floating bar.
- No menu button at any width, since the floating bar holds the links.

The owner chose 900 px on 2026-12-14, in answer A to question 17. Measured that day, the four links in Spanish leave 4 px of room on each side of the top bar at 760 px wide, 22 px at 820 px and 62 px at 900 px.

The design system could not draw this. `AppNav` became a rail from 600 px, `HeaderNav` needed its menu button, and both switched at 600 px only.

## Decision

- `AppNav` takes `floating`. A floating bar is fixed at the bottom of the screen, centred, at most `--ds-size-nav-floating` (440 px) wide, with round ends, a border, a shadow and a solid background. It never becomes a rail. The shell drops the bar's column, and keeps room at the end of `main` so that the bar covers nothing.
- A floating `AppNav` and `HeaderNav` take `switchAt`, 600 or 900 px, as the product picks. The floating bar shows below it, and `HeaderNav`'s links from it.
- `HeaderNav` leaves out its menu button and its sheet when the app passes no `menuLabel`. It then never folds, so the product picks a switch point where its links fit in every language.
- With its menu, `HeaderNav` keeps record 0067's sheet, and shows its button below the switch point and whenever its links do not fit.
- `AppNav` takes `inView`, the address of the part of the page in view. That place gets `aria-current="location"`, with the same mark as the current page.
- Record 0080 holds from the switch point: the row of links sits in the middle of the bar.
- The rest of record 0067 still holds: the `nav` slot of `TopBar`, plain links with `aria-current="page"`, the menu sheet and how it closes, and one shared hook for the width.

## Consequences

- The CV draws its navigation from the design system at every width, as its mockups show.
- A site with a floating bar has one main navigation at every width: the bar below the switch point, the top bar's links from it.
- 900 px, `56.25rem`, joins 600 and 1200 px among the widths the design system's stylesheets use.
- With no fold, a label too long for the top bar at the switch point is cut. The CV's page check tests every width from 320 to 1440 px, in all three languages.
- The stories test the floating bar on a phone and on a tablet, the links from 900 px, the switch at 600 px and the menu until 900 px, in every product's colours and both modes, with axe.
- An app whose `AppNav` is a bar and a rail, such as the template, does not change.

## Alternatives considered

- **One switch at 600 px.** One width for every part. But the CV's four links in Spanish need about 760 px, so on a tablet they would fold into a menu, which the mockups do not draw.
- **The menu button on a phone, as record 0067 has it.** One way for every site. But a phone would show the same links twice, in the bar and in the sheet.
- **The floating bar in the CV's own stylesheet.** No change to the design system. But the owner's rule of 2026-12-16 adds every part the mockups need to the design system, so that each product can use it.
