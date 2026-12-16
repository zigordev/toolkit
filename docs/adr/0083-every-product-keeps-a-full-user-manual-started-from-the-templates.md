# 0083. Every product keeps a full user manual, started from the template's

- Status: accepted
- Date: 2026-12-16
- Supersedes: none

## Context

Record 0026 gave every repo five documents, among them `docs/user-manual.md`, and the `docs` rule of `zigordev check` fails when one is missing. The docs rule asked the manual for "what can a user do, flow by flow", and the core rules asked that the docs describing a behaviour change in the same pull request. Neither said plainly that the manual changes with each change a person can notice, nor how much it holds. The template had no manual of its own, so each product wrote its manual from nothing. The playground's manual was the fullest one.

On 2026-12-16 the owner asked for "an entry so whenever a change is done, we adapt a user manual for each product". The manual is to be created when a product starts, and to keep "all the detail on how every part of the apps work".

## Decision

- Every product keeps `docs/user-manual.md`. It says how every part of the app works, screen by screen and flow by flow, in full detail, for the people who use it.
- The template holds its own manual, `template/docs/user-manual.md`, for every part a product gets. The `new-product` skill copies it with the rest of the template and renames it, so a product's manual exists from its first pull request.
- A pull request that changes what a person can see or do changes the manual in the same pull request. The "Done" list of the core rules, the docs rule and the `finish-work` skill say so.

## Consequences

- A reader, the owner included, finds how any part of a product works in one page per product, and that page matches what runs.
- Every visible change costs a few lines of the manual, in the same pull request.
- Nothing checks this by machine yet: the `finish-work` skill asks for it, and the review reads it.

## Alternatives considered

- **Keep the rules as they were.** The manual changes only when someone remembers, and a product's first manual starts empty.
- **A manual site, such as Docusaurus or a wiki.** It is a second place to keep in step with the code, and a tool that the handbook does not list. Markdown in the repo, as record 0026 decided, is enough at this size.
- **A machine check now.** A rule of `zigordev check` could fail a pull request that changes an app's pages, screens or texts without changing the manual. It would need a way to say that nothing a person can see changed, for refactors and dependency updates. It waits until the owner has used this rule for a while.
