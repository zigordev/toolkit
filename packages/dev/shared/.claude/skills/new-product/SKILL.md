---
name: new-product
description: Make a new product, or a new shared service, from the template in toolkit. Gets the owner's yes, creates the repo, copies the template at one release with every name changed, makes the hand edits for a product without a phone app or with only an API, installs the shared files, writes the docs, checks it and opens the first pull request. Use when a new product starts.
---

# Make a new product

A product starts as a copy of `template/` in toolkit at one release, with every `template` renamed to the product's name. The section "Making a product from it" of the template's README holds the background: the packages to check, the slices and how to leave one out, and the hand edits for a product without a phone app and for one with only an API. `zigordev/playground` and `zigordev/notifications` were made this way, and the first pull request of each shows the result.

## Before anything

1. **The owner's yes.** Creating a repo waits for the owner. Ask once, with the product's name, in lower case letters, digits and dashes, and its apps: an API, a web app and a phone app; an API and a web app; or an API only.
2. **The account.** `gh config get user -h github.com` must print `zigordev`. If it does not, say so, then run `gh auth switch -u zigordev`.
3. **The release.** Take the newest one, `gh release list --repo zigordev/toolkit --limit 1`, and its commit, `git ls-remote https://github.com/zigordev/toolkit refs/tags/vX.Y.Z`.
4. **The packages.** npm must hold a real version of every `@zigordev` package that the copied apps import, not only the empty 0.0.0 of a first publish: `npm view @zigordev/<package> version`. npm lags a few minutes behind a release, so read `https://registry.npmjs.org/@zigordev%2f<package>/<version>` until it answers 200. A package that npm lacks waits for the owner's first publish, so ask for it. Leave its slice out only when the product cannot wait.
5. **A laptop port** for its PostgreSQL that no other product uses. 5433 is the template's. `grep -h ':5432$' */compose.local.yaml`, in the workspace folder, lists the ports of the other products, and `lsof -nP -iTCP:<port> -sTCP:LISTEN` shows one in use.

## The repo

1. **Create it:** `gh repo create zigordev/<name> --public --add-readme --description "<one line>"`. The README gives `main` its first commit, so the first pull request has a base, and nothing is pushed to `main`.
2. **Hand it to the platform.** A repo's settings live as code in `platform/infra/github`. Send the repo's id, `gh api repos/zigordev/<name> --jq .id`, to the session that works in `platform`, or to the owner when none runs. That change adds the settings, the ruleset with `check` required, and the alerts that switch on the dependency graph. Its apply waits for the owner, and until it lands the Dependencies job fails with a 403.
3. **Clone it** into the workspace folder, beside toolkit. Set `git config user.name zigordev` and `git config user.email zigordev@gmail.com` in it, and read both back in a command of their own.
4. **Branch:** `git fetch origin`, `git switch -c feat/<name>-from-template origin/main`, then `git branch --unset-upstream`. The repo has no ruleset and no hooks yet, so a bare `git push` could otherwise reach `main`.

## The copy

1. **Export the template** at the release into the scratchpad, from a toolkit checkout: `git archive vX.Y.Z template | tar -x -C <scratch>`. To leave a slice out, put the files of its pull request back as they were at the release before it, and delete the files it added.
2. **Copy and rename.** Copy it into the repo without the template's README. A product without a phone app leaves out `apps/template-mobile`, and one with only an API leaves out `apps/template-web` as well. Leave the phone app's parts screen out of every product, as toolkit's record 0088 says: `app/parts.tsx`, the folder `src/parts/`, the flow `maestro/flows/parts.yaml` and its steps file `maestro/flows/steps/photograph-parts.yaml`, and the line of `app/_layout.tsx` that names the screen `parts`. Rename in paths and in text, in this order:
   - `template/apps/` to `apps/`, and `pnpm --dir template run local:up` to `pnpm local:up`;
   - `createTemplateApiClient` and `TemplateApiClient` to the name in PascalCase, such as `createMyShopApiClient` for `my-shop`, and `Template API` to the name's API;
   - the descriptions "The API of the product template", "The web app of the product template", "The mobile app of the product template" and "the template's API", and the test names that say "the template’s typed client" and "the package the template depends on", to the name;
   - `template.localhost`, `template.zigordev.com`, `template.greetings`, and the cookies `template.session_token` and `template.mode`;
   - the phone app's id `com.zigordev.template`, in its `app.json`, in the `appId` of every flow in `maestro/flows` and in its tests, to the name without its dashes, such as `com.zigordev.myshop` for `my-shop`, because Android's package takes no dash and iOS's bundle identifier no underscore;
   - the phone app's `slug` and `scheme` in its `app.json`, the bare `'template'` in its tests, and `template://` in the API's `sign-in.db.test.ts`, to the name as it is: the API trusts only the scheme that is the product's name, and sign-in takes it as the prefix of the phone's cookies and stored keys;
   - the Compose project `name: template` and its network `template`, in `compose.yaml`, and the same names in `compose.test.ts`: there `'template'` becomes `'my-shop'`, `networks.template` becomes `networks['my-shop']`, or `networks.cv` for a name without a dash, and the network's full name `template_template` becomes `my-shop_my-shop`;
   - then `template-`, and `template_` and `TEMPLATE_` with the name's dashes as underscores, such as `my_shop_` and `MY_SHOP_`;
   - then the display name `Template`, in the web app's `messages/en.json` and `messages/es.json`, as `name` in the phone app's `app.json`, in `docs/user-manual.md`, and in the tests of every app, as the API makes it from the name: the first letter in upper case, such as `My-shop` for `my-shop`.

   Never rename `templateUrl` or `postgresTemplateUrl`, which belong to `@zigordev/test`, nor the key `template` that names the kind of an email or a push, which `notifications` reads: it stays in the API's `plugins/sign-in.ts` and `features/devices`, and in their tests, which also name variables after it.

3. **Write the root files:**
   - every `@zigordev` dependency of the apps and packages as `catalog:`, in place of `workspace:*`;
   - `package.json`: toolkit's `packageManager`, `engines` and scripts, `test:browser` among them; the lint line `biome ci . && markdownlint-cli2 && zizmor --offline . && zigordev check`; the template's `local:up`, `local:down`, `local:reset`, `dev` and `check:contract`, renamed; and as `catalog:` devDependencies Biome, commitlint, `@vitest/coverage-v8`, lefthook, markdownlint-cli2, `@types/node`, `@zigordev/dev`, `@zigordev/stack`, TypeScript and Vitest;
   - `pnpm-workspace.yaml`: the packages `apps/*` and `packages/*`; toolkit's catalog entries for exactly the dependencies in use, in the default catalog and in the named ones such as `shipped` and `openapi-typescript`; every `@zigordev` package at npm's newest version; `catalogMode: strict`; toolkit's overrides; `minimumReleaseAge` with `@zigordev/*` excluded; `trustPolicy`; and `allowBuilds`;
   - `mise.toml`, `biome.json` and `.gitignore` as toolkit has them;
   - a `tsconfig.json` that extends `@zigordev/dev/tsconfig/base.json`, and a `vitest.config.ts` whose projects are the configs of the apps and the packages and the root tests, with coverage of their `src` at the floor of 90%, leaving out `**/*.client.{ts,tsx}`, which the web app's browser tests count. `notifications` has both files.
4. **The port, the build and the pins.** The laptop port takes the place of every 5433: in `compose.local.yaml` and `compose.test.ts`, in the API's `.env.development` and `src/config.test.ts`, in the web app's `journeys/notes.test.ts`, and in the phone app's screen runner, `maestro/run.ts`. `grep -rn 5433 .` then finds none. The build context in `compose.local.yaml` becomes `.` in place of `..`. In `.github/workflows/ci.yml`, every pin of toolkit takes the release's commit, with the version after it, and the Deploy job's `target: template` takes the name.
5. **Hand edits.** A product without a phone app makes the changes that the template's README lists under "A product without a phone app", and one with only an API those under "A product with only an API".
6. **What is left.** `grep -rni template --exclude-dir=.git .` shows it. Only `templateUrl`, `postgresTemplateUrl`, and the key `template` of an email's or a push's kind with the test variables named after it, stay.

## Install, docs and check

1. **Install:** `mise trust` and `mise install`, then `pnpm install --ignore-scripts`, `pnpm exec zigordev sync` and `pnpm run prepare`. The hooks' file arrives with the sync, so `prepare`, which installs the hooks, runs after it.
2. **Regenerate** what the new titles change: `pnpm --dir apps/<name>-api run openapi`, then `pnpm --dir packages/<name>-api-client run generate`.
3. **The docs** that the `docs` rule asks for: `README.md`, adapted from the template's, without its paragraphs about the phone app's parts screen, `docs/local-first-start.md`, `docs/cloud-first-deploy.md`, and record 0001 with the owner's yes, beside its index in `docs/adr/`. `docs/user-manual.md` comes with the copy: read it through, and take out the parts of any slice or app the product left out. It is the start of the product's manual, which grows with each of its features. Add a `CLAUDE.md`. A link into toolkit is absolute, because the `links` rule follows relative ones.
4. **Check:** `pnpm format`, `git add -A`, then `pnpm check`. When Testcontainers finds no Docker, set `DOCKER_HOST` on the command: on OrbStack it is `unix://$HOME/.orbstack/run/docker.sock`. Then `pnpm check:contract`. It leaves its image and an untagged image of the build stage, whose history names `<name>-api deploy --prod /out`. Remove those two, and only those.
5. **Try it:** `docker compose --file compose.yaml --file compose.local.yaml up --detach --wait`, beside the shared services that already run. Ask its routes at `http://<name>.localhost`, then run `down --volumes` and remove the images. Do not use `pnpm local:up`, which also starts the shared services.

## The pull request

1. **Open it.** Commit with the message in a file and `git commit -F`. commitlint refuses a body line longer than 100 characters. Push with `git push -u origin <branch>`, and open the pull request as a draft with `--repo` and `--head`. Put the contract's output in it.
2. **Wait for the platform's apply.** It has landed when `gh api repos/zigordev/<name>/rules/branches/main` names `check` and `gh api repos/zigordev/<name>/dependency-graph/sbom` answers. Then edit the description, which runs the pipeline again, because a run started by hand waits for the owner.
3. **Merge on green:** `gh pr ready`, then `gh pr merge --auto --squash`. Never poll the pipeline. Read the pull request once when you come back to it.
4. **After the merge,** `gh api users/zigordev/packages/container/<name>-api --jq .visibility` prints `public`. If it does not, the owner makes the image public before the first deploy. Renovate finds the new repo by itself: within minutes it opens its Dependency Dashboard issue and its first pull requests, among them the `zigordev` group's. If none comes, say so in the report.

The deploy target, its secrets and the Deploy job come later, in a step with the platform session.

## A slice that was left out

When its package reaches npm, the slice comes in a pull request of its own:

1. Make the copy again from the new release into the scratchpad, with the same name and port.
2. `diff -rq <scratch>/apps apps` lists the slice's files and the parts screen's, which stay out, and nothing else. Copy the slice's files over the repo's, then run `pnpm format`.
3. Take the catalog lines from the scratch `pnpm-workspace.yaml`. A package's peers can lift the other `@zigordev` packages to its version.
4. Read Renovate's pull request for the `zigordev` group first. If it has merged, cut the branch after it. If not, the slice's pull request carries the versions, and Renovate's is no longer needed.
