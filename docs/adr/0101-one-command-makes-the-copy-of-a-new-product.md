# 0101. One command makes the copy of a new product

- Status: accepted
- Date: 2026-12-26
- Supersedes: none

## Context

Every new product starts as a copy of the template, as [record 0006](0006-new-products-start-from-a-template.md) says. Until now a session made that copy by hand, from a skill that listed every rename and every root file. The CV was made so on 2026-12-22, with about 60 commands in 20 minutes.

The time was fine. The mistakes were not, and most of them showed days later:

- The CV went live on 2026-12-23 with the template's sample logo, because no step named the logo.
- Its README said that its images are built from toolkit's root. They are built from its own folder.
- Links into toolkit broke where a file name of toolkit holds the word `template`, and no check reads such links.
- Tests that compared a sorted list failed under the new name.
- The steps for the first emails, the update bot and the first deploy were missing or contradicted each other.

The skill was a second description of the template. When the template changed and the skill did not, nothing failed.

On 2026-12-26, with five more products planned, the owner asked for this: "I would like to fix the issues before building another project, so after CV every product goes live as smooth as possible".

## Decision

- `zigordev new-product` makes the whole copy in one step, from a toolkit checkout that stands at a release: the names, the root files, the pipeline's pins, the docs and the shape of the logo. No part of the copy is made by hand.
- The copy starts from toolkit's lockfile, so the product's first install takes the versions that toolkit has tested. Without it, a trial copy with a phone app took 263 of its 1,364 packages at newer versions on 2026-12-26, and one of them broke the iPhone build.
- It refuses, and never guesses. A line that names the template in a way it does not know stops it before it writes anything.
- What holds only in toolkit says so: its paragraph in the template's docs starts with "In toolkit,", and the copy drops it.
- A test makes both kinds of copy, with and without a phone app, from the template of the same checkout at every check. A change that would break the next product fails there.
- What the command cannot do, because it lies outside the repo or belongs to the owner, is one ordered list in each product's `docs/cloud-first-deploy.md`.

## Consequences

- **Easier:** on 2026-12-26 two trial products, one with a phone app and one without, went from nothing to a formatted copy in 11 seconds. Both passed `pnpm check` with no change by hand.
- **Harder:** the template's texts have to hold in a copy. Whoever writes "the template" in its docs gets a failing test, and words it another way.
- The command ships in `@zigordev/dev`, but it works only from a checkout, because the package on npm holds no template.
- A product with only an API still needs the edits by hand that the handbook page [New products](../handbook/new-products.md) lists. None of the five planned products is one.
- A product gets later changes of the template as before: the packages and the pipeline through Renovate, and the rest in a pull request that copies it in.

## Alternatives considered

- **Keep the list in the skill,** with the missing steps added. There is nothing to build. But no test reads a list, and every product repeats the work and its slips.
- **A template repository on GitHub,** which a button copies. It is free. It copies the files as they are, so every name would still change by hand, and the template would leave toolkit, where it proves each change of a package.
- **Copier or cookiecutter,** two free tools that fill in placeholders, under the MIT and the BSD licence. The template would hold placeholders in place of its names, so it could no longer be built, tested and opened as a real product. Both also bring Python, one more language to keep.
- **Backstage,** the developer portal that enterprises run, free under the Apache licence. It makes a repo from a form. It is also a service with a database of its own to host and update, which pays off with many teams and not with one owner and a few products a year.
