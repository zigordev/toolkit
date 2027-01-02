---
name: new-product
description: Make a new product from the template in toolkit, and take it live. Asks the owner for the name, the apps, the first language, the logo and the colours, creates the repo, makes the copy with one command, opens the first pull request, prepares the one change in platform and the line in notifications, and later goes through what is left before the first deploy. Use when a new product starts, and when one is about to go live.
---

# Make a new product

The handbook page "New products" of toolkit explains this path and its order. `docs/cloud-first-deploy.md` in the product's repo lists what is still missing until it is live: each pull request that brings a step writes its date there.

In the workspace folder, these steps come from the toolkit folder on this Mac, which may be behind. When it stands on a clean `main`, run `git pull --ff-only` in it, and read this skill again if it changed.

## Before anything: the owner's yes

Creating a repo waits for the owner. Settle these first, one at a time, with a proposal for each. What the product's plan has settled already is only read back:

1. **The names:** the technical one, in lower case letters, digits and dashes, and the one that people read. Neither may hold the word "template".
2. **One line** that says what the product is.
3. **The apps:** an API and a web app, with or without a phone app.
4. **The first language:** English or Spanish. Its pages have no prefix in their address, and the other language's start with its code. Every product speaks both, and a later change would turn every saved link around.
5. **The logo:** the file `mark.svg` with the shape that the owner chose. The template's sample is refused, so without a shape the product does not start.
6. **The colours:** whether `products` in toolkit's `packages/tokens/src/index.ts` names the product. If not, its colours come first, in a toolkit change and its release, as `packages/tokens/README.md` says.
7. **Room on the server.** Platform's `docs/catalog.md` says how much of the memory is free, and a product with the template's limits takes 896 MiB. When it does not fit, put the ways out to the owner: smaller limits, the next size of the server with its price, or, for a product that is not about to go live, its place on the server later. The owner chose the last one for Kini on 2027-01-01.
8. **The repo:** `zigordev/<name>`, public like all of them.

## The repo and the copy

1. **The account.** `gh config get user -h github.com` must print `zigordev`. If it does not, say so, then run `gh auth switch -u zigordev`.
2. **The repo.** `gh repo create zigordev/<name> --public --add-readme --description "<the line>"`. The README gives `main` its first commit, so the first pull request has a base. Note its id, `gh api repos/zigordev/<name> --jq .id`, for platform.
3. **The clone,** in the workspace folder, beside toolkit. Set `git config user.name zigordev` and `git config user.email zigordev@gmail.com` in it, and read both back in a command of their own. Then `git switch -c feat/<name>-from-the-template origin/main` and `git branch --unset-upstream`: the repo has no ruleset and no hooks yet, so a bare `git push` could reach `main`.
4. **The release.** `gh release list --repo zigordev/toolkit --limit 1` names the newest one. npm lags up to ten minutes behind it. While npm lacks the file of a package, the command below names the package and writes nothing: run it again a few minutes later.
5. **The copy.** Clone toolkit at that release into the scratchpad, never into the workspace. Run the command inside that clone, because `mise x` takes the version of Node.js from there, and write the product's folder and the shape as full paths. Add `--phone` for a phone app, and `--first-language es` when Spanish is the first language:

   ```bash
   git clone --depth 1 --branch vX.Y.Z https://github.com/zigordev/toolkit.git <scratchpad>/toolkit
   cd <scratchpad>/toolkit
   mise x -- node packages/dev/bin/zigordev.js new-product <workspace>/<name> --shown-name "<Name>" --description "<the line>" --logo <mark.svg>
   ```

6. **The first check.** Run the commands it prints, in the product's folder. When Testcontainers finds no Docker, set `DOCKER_HOST` on the command: on OrbStack it is `unix://$HOME/.orbstack/run/docker.sock`. Nothing should need a change by hand. When something does, the template or the command is at fault: fix it there, not only here.
7. **Try it.** `docker compose --file compose.yaml --file compose.local.yaml up --detach --wait`, beside the shared services that already run, and open `http://<name>.localhost`. It shows the product's name, logo and colours. Until platform knows its Kafka user, its emails wait. Then run the same with `down --volumes`, and remove the two images. Do not use `pnpm local:up`, which also starts the shared services.
8. **Read** the README, the user manual and `docs/cloud-first-deploy.md` once, as a newcomer would.
9. **The first pull request,** a draft with `--repo` and `--head`, with the output of the contract in it. Its Dependencies job fails with a 403 until platform's change is applied. With a phone app, Screens (iOS) may end as cancelled after 15 minutes because GitHub had no Mac free. The workflow that runs such a job again works only once it is on `main`, so this time ask the owner, and then run `gh run rerun <run> --repo zigordev/<name> --failed`.

A product with only an API makes the edits by hand that the handbook page lists.

## Around the repo

1. **The owner's sitting.** Take them through "What the owner stores" of `docs/cloud-first-deploy.md`, one command at a time. A session never runs these, and no value goes through the chat. Then check that the names are there, with the last command of that part.
2. **platform,** in one change, as "A new product" of its `docs/cloud-first-deploy.md` says. It waits for the owner's yes, and then for their approval of the plan. It comes after the sitting, because the deploy of the shared services reads the product's `KAFKA_PASSWORD`. When the place on the server comes later, that page says what the change leaves out. The product's own `docs/cloud-first-deploy.md` then says so in step 2, and gets a step for the place before the Deploy job.
3. **The first merge.** The apply has landed when `gh api repos/zigordev/<name>/rules/branches/main` names `check` and `gh api repos/zigordev/<name>/dependency-graph/sbom` answers. Then edit the pull request's description, which runs the pipeline again, and merge on green.
4. **notifications.** The product's line in `producers.json`, with its test and its line in the user manual, once the shared services have deployed with the new topics. Its emails work on the laptop once platform's pin of the notifications image has moved, and the product has taken the `@zigordev/stack` that came with it.
5. **The day after the first merge,** look at two things. `gh api users/zigordev/packages/container/<name>-api --jq .visibility` prints `public`, and the same for `<name>-web`: a private one is the owner's to change. The repo's issues hold a Dependency Dashboard: if not, the update bot is still silent there, and the owner does the two steps of "A new repo" on toolkit's page "Dependency updates".

## The product itself

1. **Its own pages** replace the examples, each in a pull request of its own.
2. **Its front page** tells its own story as soon as the page that people come for exists. Put a draft to the owner: the label, the title, the description and the three points, in English and in Spanish, and a picture of that page with made-up content. "What the front page needs from the product" on the handbook page says how much of each. The pages around sign-in need nothing, because they take the product's name, logo and colours.
3. **The examples go** before the product goes live. "Taking the examples out" on the handbook page says which files belong to each. Dropping their tables waits for the owner's label `destructive-migration`.
4. **Sign-in** is the owner's decision: switched on in production, or taken out.

## Going live, when the owner says that the product may be seen

1. Go through the list in `docs/cloud-first-deploy.md`. Every step before the Deploy job has its date.
2. A product without a place on the server gets it now, in a change of its own in platform. The owner first chooses between smaller limits and the next size of the server, and then approves the plan.
3. Any secret that came later is stored by the owner before the merge that needs it.
4. The Deploy job joins `ci.yml`, as that page shows. Its merge is the first deploy, so it waits for the owner's word.
5. Look at the live site: `version` on `/health` is the commit, every page answers in each language, the front page says the product's own words, the tab shows the product's logo, Grafana shows the logs of both apps, and an email arrives.
6. platform's outside check, `"live": true` with `"answeredBy": "<name>-web"`, wakes the owner when the product is down. It is a change of its own, after the first deploy, and its plan waits for the owner too.
