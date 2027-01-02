# New products

## What it is

A new product starts as a copy of the [product template](../../template/README.md): a small, complete product that lives in toolkit, with an API, a web app and a phone app. One command, `zigordev new-product`, makes the copy under the product's own name. The rest of this page is what happens around that command, from the owner's yes to the live site.

Six terms come up throughout:

- **The name** is the product's one technical name, such as `trading-bot`. Its repo, its folder, its apps, its address and its secrets all carry it.
- **The shown name** is what people read, such as "Trading bot".
- **The first language** is the one whose pages have no prefix in their address, English or Spanish. With Spanish first, `/notes` is in Spanish and `/en/notes` in English. Every product speaks both.
- **A release** is one numbered version of toolkit, such as v1.113.1. A copy is made from a release, never from work in progress.
- **The examples** are the template's own small features: the words and the picture of the front page and of the phone app's start screen, notes, a greeting and a test push. They prove that everything is wired, and a product takes them out once it has pages of its own.
- **Live** means that anyone on the internet can open the product.

## Why we have it, and what we would lose without it

- Without the template, each product would choose its tools, its safeguards and its docs again, and each would differ.
- Without the command, the copy is about 60 steps by hand. The CV was made that way on 2026-12-22. It took 20 minutes, and left mistakes that nobody saw at first: the site went live wearing the template's logo, and its README described another repo's build.
- Without one list of what every repo needs, the parts arrive one by one. The CV needed four changes in `platform`, and each one waited for the owner.

An enterprise has a developer portal for this, such as Backstage, where a form makes the repo and everything around it. Here a command and a list do the same for one owner and a few products.

## How it works here, on the laptop and in production

The path has nine steps, and each one needs those before it:

```mermaid
flowchart TD
  yes["1. The owner says yes: name, apps, first language, logo, colours, room on the server"] --> colours["2. toolkit: the product's colours, when they are new"]
  colours --> copy["3. The repo, with the copy in its first pull request"]
  copy --> sitting["4. The owner stores the passwords, in one sitting"]
  sitting --> platform["5. platform: settings, Kafka and deploy target, in one change"]
  platform --> merge["6. The first merge"]
  platform --> emails["7. notifications: the product may send email"]
  merge --> build["8. The product's own pages, in pull requests of its own"]
  emails --> build
  build --> live["9. Going live"]
```

Five places change on the way:

| Place               | What it gets                                                                                                                                                                                                                                                                  | Who                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `toolkit`           | The product's colours in [`@zigordev/tokens`](../../packages/tokens/README.md), as [record 0058](../adr/0058-each-product-wears-its-own-colours.md) says, and a release with them. Without colours of its own, a product wears the template's                                 | A session                                   |
| GitHub              | The public repo `zigordev/<name>`                                                                                                                                                                                                                                             | A session, after the owner's yes            |
| AWS Parameter Store | The product's passwords. The repo gets the secret `AWS_ACCOUNT_ID` in the same sitting                                                                                                                                                                                        | The owner, at the Mac                       |
| `platform`          | One change with the repo's settings, the Kafka user with its topics, and the deploy target with its address and its share of the server's memory, as platform's [A new product](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#a-new-product) says | A session. The owner approves its plan once |
| `notifications`     | The product's line in `producers.json`, so that it may send email and push                                                                                                                                                                                                    | A session                                   |

The server's memory is shared out, and each product takes its part: 896 MiB with the template's limits. [Platform's catalog](https://github.com/zigordev/platform/blob/main/docs/catalog.md#the-products) says how much is free. So the first yes also settles whether the product fits. When it does not, the owner chooses between smaller limits and the next size of the server, and `pnpm check` in `platform` refuses the product until one of them is there, as [its record 0044](https://github.com/zigordev/platform/blob/main/docs/adr/0044-the-memory-limits-of-everything-on-the-host-fit-its-memory.md) says.

A product that is not about to go live has a third way, which the owner chose for Kini on 2027-01-01: it joins `platform` without a place on the server. Its repo, its address and its Kafka user are there from the start, so it is built like any other. Its way to deploy and its share of the memory follow before its first deploy, in a second change that the owner approves. Only then does the owner choose between smaller limits and a bigger server, and a bigger server costs nothing until that day.

The passwords come before `platform`'s change, because the deploy of the shared services reads one of them, `/<name>/KAFKA_PASSWORD`. `notifications` comes after it, because the service stops while a topic it should read is missing.

### What the command makes

It runs from a toolkit checkout that stands at a release, and it writes nothing until every check has passed:

- **Every name.** It changes the template's name wherever it stands, in paths, code, texts, settings and docs. A line that names the template in a way it does not know stops it, with the file and the line.
- **The root files.** It derives them from toolkit's own at that release: the scripts, the tools, the exact version of each dependency, and the compiler's and the tests' settings. The `@zigordev` packages come from npm at the release's version.
- **The first language.** English, or Spanish with `--first-language es`, in the web app, the API, the phone app and the docs at once. [Web apps](web-apps.md#which-language-a-page-speaks) lists what follows from it. Nobody changes it lightly later, because every saved link would then open in the other language.
- **The lockfile.** The product starts from toolkit's `pnpm-lock.yaml`, and its first `pnpm install` cuts that down to what the product uses. So it begins with the versions that toolkit has tested, also of the libraries that no `package.json` names.
- **The pipeline.** Its calls of toolkit's workflows are pinned to the release. It has no Deploy job yet, so nothing goes live by accident.
- **The docs.** The README and the user manual describe the product as it is on its first day. New are record 0001, which says where the product comes from, and a `CLAUDE.md` for the sessions that build it. Links to toolkit's own pages become links to GitHub.
- **The logo's shape,** the owner's, checked against the [drawing rules](logos.md).
- **A free port** on the laptop for its PostgreSQL: the first one that no product beside the new folder uses, and that nothing listens on.

It leaves out what holds only in toolkit: the parts screen of the phone app, as [record 0088](../adr/0088-only-toolkits-template-photographs-the-phone-parts.md) says, the sample logo, and each paragraph of the docs that starts with "In toolkit". Without `--phone` it leaves out the phone app, its texts, which are the groups `home` and `push` in the web app's messages, and everything the docs say about it. The API keeps its routes for phones, so that a phone app can come later, and that app brings the groups back.

A test in toolkit makes three copies of the template at every check: without a phone app, with one, and with one and Spanish first. So a change to the template that would break the next product fails there, and not on the product's first day.

## How to use it

Ask Claude Code for a new product. The `new-product` skill holds the nine steps with their commands, and asks the owner for everything at the start. The logo and the colours are part of that first yes, because the first page should already look like the product. After the copy, the page `docs/cloud-first-deploy.md` in the product's repo lists what is still missing until it is live, and each pull request that brings a step writes its date there.

The copy itself is one command, run inside a clone of toolkit at a release, whose Node.js it uses. Here it makes a shop with no phone app, beside that clone:

```bash
mise x -- node packages/dev/bin/zigordev.js new-product ../my-shop --shown-name "My shop" --description "A shop for hand-made goods" --logo ../mark.svg
```

It ends with the commands that come next, from `pnpm install` to the first `pnpm check`. [Its part in the README of `@zigordev/dev`](../../packages/dev/README.md#the-new-product-command) explains each option.

### What the front page needs from the product

The front page is the first thing that a visitor sees, so its words and its picture are the product's own before anybody else may open it. Until then it shows the template's, about notes, under the product's name and in its colours. The owner agrees to them from a draft:

| What          | How much                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| A label       | A few words that say who the product is for or what it is about                                      |
| A title       | One short sentence, or two halves of one, that says what a person gets                               |
| A description | One or two sentences that say what the product does. Search engines and shared links show it too     |
| Three points  | For each an icon, two to four words and one sentence                                                 |
| A picture     | The page that people will come for, drawn small with the design system's parts, with made-up content |

All of it, in English and in Spanish, stands in one folder and one group of texts, which [the template's README](../../template/README.md#the-front-page) names. The pages around sign-in and the emails that sign-in sends need nothing: they take the product's name, its logo and its colours.

A product with a phone app says the same on the app's start screen: the title and the description are the same texts. The picture is drawn once more there, with the phone's parts, in the phone app's `src/picture.native.tsx`.

### Taking the examples out

A product takes every part of the template, and removes what it does not need in one pull request of its own, before it goes live. That is simpler than leaving parts out of the copy, because the tests then say what else leaned on them. [The CV did so](https://github.com/zigordev/cv/pull/2) on 2026-12-22.

| Part                               | Where it lives                                                                                                                                                                                                                                                                               | What stays behind it                                                                                              |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The greeting and its flag          | The API's `src/features/hello/` and the flag `friendly-greeting` in `flags.json`                                                                                                                                                                                                             | The flag file, for the product's first real flag. `friendly-greeting` has a removal date, so it has to go in time |
| Push on Android alone              | The flag `push-messages` in `flags.json`, and `pushMessages` in the API's `src/features/phone-app/`                                                                                                                                                                                          | The route, for the next part that is not ready. The flag has a removal date too                                   |
| The front page's words and picture | The web app's `src/app/[locale]/(site)/page.tsx` and `picture.tsx`, the group `front` of its texts, and the phone app's `src/picture.native.tsx`                                                                                                                                             | The page itself, with [what the product says](#what-the-front-page-needs-from-the-product)                        |
| The notes                          | The API's `src/features/notes/` and its table, the web app's `(app)/notes/` pages with the journey `journeys/notes.test.ts`, and the phone app's `app/notes/` with its smoke journey                                                                                                         | Live updates, `@zigordev/live`, once another feature sends notices                                                |
| The test push                      | The API's `src/features/devices/` and its table, and the button on the phone app's account screen                                                                                                                                                                                            | The devices, when the product sends pushes. Only the test push itself is an example                               |
| Sign-in                            | The API's `src/plugins/sign-in.ts`, `src/features/account/` and its tables, the web app's `(sign-in)/` pages and its `(app)/account/` page, and the same screens of the phone app. It is no example: a product whose people have accounts keeps it, and the notes and the devices lean on it | The email path through Kafka. `src/plugins/notifications.db.test.ts` proves it without sign-in                    |

Dropping a table deletes data, so the `migrations` rule stops that pull request until the owner adds the label `destructive-migration`. The typed client and its generator can go too while no page asks the API.

### A product with only an API

A product without pages, such as `notifications`, takes the copy without a phone app and drops the web app by hand:

| File                                                            | What changes                                                                                                                                                                                                                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/<name>-web`                                               | Goes                                                                                                                                                                                                                                                               |
| `README.md`, `CLAUDE.md`, `docs/`                               | Only the API's parts. In the user manual these are the caller of the API and the critical paths of the API                                                                                                                                                         |
| `logo/`                                                         | Goes, and `sharp` and `@zigordev/tokens` leave the dev dependencies of `package.json`: without a web app or a phone app, no logo shows anywhere                                                                                                                    |
| `compose.yaml`, `compose.local.yaml`, `compose.production.yaml` | The web service goes. The API's rule becomes the product's host alone, without `PathPrefix(/api)`, so `/health` at the product's address is the API's own: the deploy's outside check asks that address, and the contract needs only that each rule names the host |
| `.github/workflows/ci.yml`                                      | No `browser: true` and no `journeys: true`, because without a web app there are no browser tests                                                                                                                                                                   |
| `package.json`, `pnpm-workspace.yaml`                           | The hint of `pnpm dev` names only `api`, `test:journeys` goes, and the catalog loses what only the web app used                                                                                                                                                    |
| `compose.test.ts`                                               | The list of apps, the web image's block, the rules and the number of `tmpfs` mounts                                                                                                                                                                                |
| `first-language.test.ts`                                        | Goes, because it compares the API with the web app. `firstLanguage` in the API's `src/product.ts` then decides alone                                                                                                                                               |

Without the web app's code, the coverage of branches comes close to the floor of 90%: notifications started at 91.2%. [notifications#1](https://github.com/zigordev/notifications/pull/1) shows every change.

## How to check that it works, and what to do when it does not

| Try this                                                                                    | What must happen                                                                                                                                                   |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check` in the new folder                                                              | It passes with no change by hand                                                                                                                                   |
| `pnpm check:contract` in the new folder                                                     | Both images keep every promise of [the platform](the-platform.md)                                                                                                  |
| Open the product's page on the laptop                                                       | The front page shows the product's name, logo and colours                                                                                                          |
| Sign up on the laptop, once step 7 is done and the product has the newest `@zigordev/stack` | The email arrives in Mailpit, at `http://mail.localhost`, with the product's name, logo and colours. Before that the page works, and the email waits in the outbox |
| Look at the repo's issues the day after the first merge                                     | One of them is the "Dependency Dashboard" of [the update bot](dependency-updates.md)                                                                               |
| Open `https://<name>.zigordev.com/health` after the first deploy                            | `version` is the commit of the newest merge                                                                                                                        |

| What you see                                                                            | What it means                                                                                                                      | What to do                                                                                                             |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| "does not stand at a release"                                                           | The command runs from a checkout with other work in it                                                                             | Clone toolkit at its newest release into a folder of its own, as the skill shows                                       |
| "these lines still name the template"                                                   | The template gained a line that the command cannot rename                                                                          | Fix it in toolkit: word the line so that it holds in a copy, or teach the command the new place                        |
| `zigordev new-product` says that npm does not hand out a package yet                    | npm gets the packages of a release one by one, some minutes after GitHub shows the release. It may list one before it has the file | Wait, and run it again                                                                                                 |
| The job Dependencies fails with 403                                                     | `platform`'s change is not applied yet, so GitHub has no dependency graph of the repo                                              | Wait for the owner's approval of that change                                                                           |
| Screens (iOS) of the first pull request is cancelled after 15 minutes, and ran no step  | GitHub had no Mac free. The workflow that runs such a job again works only once it is on `main`                                    | With the owner's yes, run the failed jobs again: `gh run rerun <run> --repo zigordev/<name> --failed`                  |
| `pnpm check` in `platform` says that the memory limits come to more than the server has | There is no room for one more product with these limits                                                                            | The owner chooses: smaller limits in the product's `compose.yaml`, the next size of the server, or a place on it later |
| A deploy of the shared services ends with `missing-secrets`                             | `/<name>/KAFKA_PASSWORD` is not stored, and `platform`'s change already names it                                                   | The owner stores it, and runs the deploy again                                                                         |
| The product wears the template's colours                                                | `@zigordev/tokens` holds none for its name, or the product still has the release before them                                       | Add them in toolkit, take the release, and run `pnpm exec zigordev logo`                                               |
