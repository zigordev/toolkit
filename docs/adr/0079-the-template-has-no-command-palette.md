# 0079. The template has no command palette

- Status: accepted
- Date: 2026-12-13
- Supersedes: the lines of [0063](0063-every-app-opens-a-command-palette-with-ctrl-k.md) that put a command palette in every app

## Context

On 2026-11-27 the owner chose to build a command palette for every app made from the template, as [record 0063](0063-every-app-opens-a-command-palette-with-ctrl-k.md) says. Since then the template's top bar has shown its button: a magnifier on a phone, and from 600 px wide a button shaped like a field, with ⌘K or Ctrl K. The button, Ctrl+K and ⌘K open a search that finds the app's three places, Home, Notes and Account, and the language the page is not in.

On 2026-12-13, while planning the CV, the owner asked what that search is for. In the template it finds nothing that is not already one tap away: the places sit in the bottom bar on a phone and in the rail beside the content on a wider screen, and the language sits in the selector beside the button, as [record 0078](0078-every-app-chooses-its-language-from-one-selector-in-the-top-bar.md) says. The owner chose to remove it completely, from the template and from the CV.

## Decision

- The template has no command palette. Its top bar holds the product's name, the language selector and, for someone signed in, the account menu. Ctrl+K and ⌘K open nothing.
- `CommandPalette` stays in `@zigordev/ui`, as record 0063 built it. A product that needs a search of its own adds it with a record of its own.

## Consequences

- The top bar has one control less, and each place and the language are reached in one place only.
- A keyboard user reaches the places with the skip link and the Tab key, as before, but no longer jumps to one by its name.
- The palette's texts leave both languages, since the `texts` rule fails on a text no code uses.
- The playground, an older copy of the template, keeps its palette until it takes this change.
- Taking `CommandPalette` out of `@zigordev/ui` would be a new major version of the package, so it waits for the owner as a choice of its own.

## Alternatives considered

- **Keep the palette in the template, as before:** one way to jump by name in every app, but in the template it only repeats what the bar, the rail and the selector already show.
- **Keep Ctrl+K and ⌘K without the button:** no room taken in the top bar, but few people find a search they cannot see.
- **Take `CommandPalette` out of `@zigordev/ui` too:** no component left without a user, but a new major version of the package, and the playground uses it.
