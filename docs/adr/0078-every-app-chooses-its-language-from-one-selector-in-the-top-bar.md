# 0078. Every app chooses its language from one selector in the top bar

- Status: accepted
- Date: 2026-12-11
- Supersedes: the language lines of [0066](0066-the-account-menu-holds-the-persons-own-choices.md)

## Context

On 2026-12-11 the owner said the playground's way of changing the language, two buttons side by side, looks like two menu entries. They asked for one language selector in the design system, which every product reuses with its own languages, and which looks like a language selector.

Until then the language had three shapes. The playground, an older copy of the template, showed two buttons. The template showed a visitor a segmented control, and a signed-in person two entries in the account menu, as [record 0066](0066-the-account-menu-holds-the-persons-own-choices.md) decided. The command palette also finds the language the page is not in, as [record 0063](0063-every-app-opens-a-command-palette-with-ctrl-k.md) says.

Base UI's select renders its hidden input with an inline `style` attribute, which the strict content security policy of the web apps blocks, as it blocks Base UI's radio. Its menu, which the account menu uses, has no such attribute. The template's phone app follows the phone's language and offers no choice of its own.

## Decision

The owner took four choices on 2026-12-11:

- **The look:** `@zigordev/ui` has a `LanguageSelector`, a menu button. It shows a languages icon, the current language and an arrow, and opens Base UI's menu with the app's languages, the current one ticked. The app passes the label and its own languages, and what a choice does.
- **The place:** it sits in the top bar for everyone, signed in or not, before the account menu. Below 600 px wide it shows the icon and the arrow alone. The account menu no longer holds the language, and visitors no longer get the segmented control.
- **The names:** each language is named in its own language, such as English and Español, with no flag. Each name carries its own `lang`.
- **The phone app:** it keeps following the phone's language until a product's phone app needs a choice of its own.

## Consequences

- Every app shows the language in one place, with one look, where people look for it.
- A product lists the languages of its own translations. One more language is one more entry in its list and its texts.
- The selector needs the page's script to open, like the account menu. The segmented control it replaces worked before the script loaded.
- The stories test it in every product's colours and both modes, with axe. The template's page check opens it, runs axe on the open menu and changes the language, on a computer and on a phone, under the content security policy.
- The command palette still finds the other language.

## Alternatives considered

- **The segmented control, as before:** one tap, and it works without the script, but it reads as two buttons and fits two or three languages at most.
- **The browser's own select:** the phone's own picker, but it looks like a form field in the top bar, its open list does not wear the product's colours, and applying the choice needs the script or an extra button.
- **Visitors in the top bar, signed-in people in the account menu:** a lighter top bar once signed in, but two places and two looks for one setting.
- **At the foot of each page:** no room taken in the top bar, but people have to scroll to find it, and the template has no footer.
- **Other names:** the own name with the page's name for it makes every product write every name in every language; a flag names a country, not a language; a short code such as ES is unclear to many people.
- **A choice in the phone app, or the phone's own setting per app through Expo's localization package:** not now, while no product has a phone app.
