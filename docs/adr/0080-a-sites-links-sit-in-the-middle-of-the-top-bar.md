# 0080. A site's links sit in the middle of the top bar

- Status: accepted
- Date: 2026-12-13
- Supersedes: the line of [0067](0067-sites-with-a-few-pages-put-their-links-in-the-top-bar.md) that gives the links the room left between the product's name and the actions

## Context

[Record 0067](0067-sites-with-a-few-pages-put-their-links-in-the-top-bar.md) put the links of a site with a few pages, such as the CV, in the `nav` slot of `TopBar`, which takes the room between the product's name and the actions. `HeaderNav` drew them at the start of that room, right after the name. The CV's mockups showed them at the end, beside the language selector.

On 2026-12-13, while planning the CV, the owner asked whether the links would be better in the middle of the top bar, and to change the design system if so. The CV's home page stands on one centred line: the photo, the statement, the text and the search bar.

On the same day, twelve sites were measured at 1440 px wide. Seven put their links right after the logo: Vercel, Stripe, GitHub, Framer, Notion, Figma and Shopify. Linear and Atlassian's design system put them at the end, Apple spreads them across the bar, and two could not be read. Those sites start their pages on the left, and the CV starts in the middle.

## Decision

- From 600 px wide, when `TopBar` holds `HeaderNav` and an `end` slot, the row of links sits in the middle of the bar, with the name at the start and the actions at the end.
- When the room runs short, the row moves off the middle by a few pixels at most, and then folds into the menu button at the same width as before.
- Folded, and below 600 px, nothing changes: the menu button sits at the end, beside the actions.
- A top bar without an `end` slot keeps the links after the name, since nothing balances the name on the other side.

## Consequences

- The CV's top bar matches its centred home page. No product shows `HeaderNav` yet, so nothing else moves, and the template, which has no links in its top bar, does not change.
- It is CSS only: `TopBar` and `HeaderNav` keep their props. The style uses `:has()`, as the command palette's style already does.
- The stories test that the row is centred on a computer, that the folded menu button stays at the end, and that a bar without actions keeps the links after the name.

## Alternatives considered

- **After the name, as before**: the place most of the measured sites use, and the first the eye reads, but it leaves the CV's centred page under a bar that is empty in the middle.
- **At the end, beside the language selector, as in the mockups**: common on personal sites, but it mixes the links with a setting, and the eye reaches them last.
- **A prop that chooses the place**: one more choice for every product, where the rule is one way for everyone.
