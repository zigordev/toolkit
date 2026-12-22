# The pipeline

## What it is

The pipeline is the set of checks that every change passes on GitHub: on its pull request, before it can reach `main`, and once more on `main` after the merge. GitHub Actions runs it.

It is written once, in `toolkit`, as the file `.github/workflows/check.yml`. GitHub calls such a file a reusable workflow, because the workflow of another repo can call it. Every repo's own workflow is a short caller, and holds no check of its own.

| Job                              | What it checks                                                                                                                                                                                                                                                                         | Runs on                                                              |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Quality                          | `pnpm check`, exactly as on a laptop: lint, build, type check and tests with coverage                                                                                                                                                                                                  | Every pull request and every merge                                   |
| Title                            | The pull request's title is a Conventional Commit                                                                                                                                                                                                                                      | Pull requests                                                        |
| Dependencies                     | No package the pull request adds has a known flaw                                                                                                                                                                                                                                      | Pull requests                                                        |
| Code scan                        | CodeQL finds no vulnerable pattern in our own code or in the workflows                                                                                                                                                                                                                 | Every pull request and every merge                                   |
| Contract                         | Each app of a product keeps promises 1 to 7 of [the contract](the-platform.md), on its built images, and its compose files keep the rules of the deploy and the backup                                                                                                                 | Every pull request and every merge, in a repo that has a product     |
| Browser                          | The browser tests pass in Chromium and cover 90% of the code they test: the design system's stories, in light and in dark, with no accessibility finding, and a web app's forms. Then every page of the web app passes the same accessibility check, under its content security policy | Every pull request and every merge, in a repo that has browser tests |
| Journeys                         | A product's journeys get through its containers in Chromium, started with the shared services as on a laptop, and each page they load keeps within the speed budget                                                                                                                    | Every pull request and every merge, in a repo that has journeys      |
| Mobile changes                   | Whether the pull request changes the mobile app or what it is built from. Its answer starts the two Screens jobs, or skips them                                                                                                                                                        | Pull requests, in a repo that has a mobile app                       |
| Screens (iOS), Screens (Android) | The mobile app's screen tests pass with Maestro, on its release build, on the iOS simulator and on the Android emulator, against the API                                                                                                                                               | Pull requests that change the mobile app                             |
| `check`                          | Every job above passed. It is the gate, and the one check that `main` requires                                                                                                                                                                                                         | Every pull request and every merge                                   |

The gate sits in the caller, not in `check.yml`. It is the same few lines in every repo.

## Why we have it, and what we would lose without it

Without one shared pipeline, each repo would write its own. A check added in one repo would be missing in the others, and nobody would notice until it mattered.

Without the gate, the rule on `main` would have to name every job. A new job would then mean a change to the settings of every repo. With the gate, the rule names `check` and nothing else, and the jobs behind it can change in one place.

Without `pnpm check` as the heart of it, GitHub would run something the laptop does not. A change would pass on the laptop and fail on GitHub, and the reason would be the setup, not the change.

## How it works here, on the laptop and in production

```mermaid
flowchart LR
  pr["Pull request"] --> caller["The repo's own ci.yml"]
  caller -->|"calls, pinned to a commit"| pipeline["check.yml in toolkit"]
  pipeline --> quality["Quality"]
  pipeline --> title["Title"]
  pipeline --> deps["Dependencies"]
  pipeline --> scan["Code scan"]
  pipeline --> contract["Contract"]
  pipeline --> browser["Browser"]
  pipeline --> mobile["Mobile changes"]
  mobile -->|"affected=true"| ios["Screens (iOS)"]
  mobile -->|"affected=true"| android["Screens (Android)"]
  quality --> gate{check}
  title --> gate
  deps --> gate
  scan --> gate
  contract --> gate
  browser --> gate
  ios --> gate
  android --> gate
  gate -->|"green, and marked ready"| merge["Squash merge to main"]
  merge --> again["The same pipeline on main"]
```

On the laptop, `pnpm check` runs what the Quality job runs, and the push hook runs `pnpm check:quick` before a branch leaves. In a product's folder, `pnpm check:contract` runs what the Contract job runs, and it needs Docker running. The other three jobs need GitHub: they read the pull request, GitHub's list of known flaws, and GitHub's code scanner.

The Contract job has a machine of its own, one of GitHub's arm64 runners, because an app's image is built for arm64 only. It builds the product's images from the pull request's code, starts them, and runs `zigordev contract`. [The developer setup](../../packages/dev/README.md) says what that command does for each promise. A repo without a product does not name a product folder, and the job is skipped there.

The Browser job runs on the same Ubuntu as every other job. After the install, it downloads the Chromium of the Playwright version that the product folder installs, with the same command as the Journeys job, so a repo's own `playwright` is the one version that decides its browser, and Renovate's update of it is all a new version needs. A browser download hung November's pipeline for 30 minutes on 2026-11-20, so the download stops after 3 minutes, and a re-run of the job is the fix. [Record 0081](../adr/0081-the-browser-job-downloads-the-chromium-of-the-repos-own-playwright.md) says why the job left Playwright's image. Both jobs download the browser alone, without the Ubuntu packages that Playwright can add, so Chromium runs on the libraries and fonts of GitHub's image. Ubuntu's server sent those packages so slowly on 3 of the Browser job's 54 runs from 2026-12-14 to 2026-12-17 that the step ran out of its 3 minutes, as [record 0086](../adr/0086-the-browser-jobs-install-chromium-without-ubuntus-packages.md) says. The job builds, then runs the script `test:browser`, which runs the script of the same name in every package that has one. In toolkit, those are the design system's stories, and the template web app's browser tests and page check, as [Web apps](web-apps.md) says. In a product, they are its web app's. On the laptop, `pnpm test:browser` runs the same, after `pnpm build`, and after `pnpm exec playwright install chromium` once. A repo without browser tests leaves `browser` out, and the job is skipped there.

The Screens jobs test a mobile app's screens. They take up to 40 minutes on Android and up to 70 on iOS, most of it for the app's release build, so they run only on a pull request that changes the app. The Mobile changes job decides that first, on a Linux machine, with `zigordev affected`. It compares the pull request with its base. The changes reach the app when they touch its folder, a workspace package it ships with, a file it imports from outside its folder, `mise.toml`, the packages it resolves to in the lockfile, or the workflow files. [The developer setup](../../packages/dev/README.md) says how the command finds each of these. Its last line, `affected=true` or `affected=false`, starts both Screens jobs or skips them. Then each Screens job:

- starts a phone: the iPhone 17 Pro simulator on macOS, or an Android 15 emulator on Linux
- installs the workspace and builds it
- starts a PostgreSQL of its own, which only the job can reach
- on Android, switches the phone's Wi-Fi off and waits until the phone reaches the API's address, as the next paragraph but one says
- makes a release build of the app with Expo, with `EXPO_PUBLIC_PARTS_SCREEN=1`, which switches on the parts screen of toolkit's template and does nothing in a product, and installs it on the phone
- on iOS, raises the priority of PostgreSQL and the API, and stops the simulator's live log, as the paragraph after next says
- runs the script `test:screens` with `--with-api`, which migrates the API's database, starts the API, makes the test accounts and runs every flow

On iOS, Expo builds the app for any simulator, with `--device generic`, and `xcrun simctl install` puts it on the phone. Nothing opens the app before the flows, because each flow opens it itself. When Expo's `run:ios` is given the phone, it also opens the app right after the install, with `xcrun simctl openurl`. On the busy runner that call sometimes timed out, and the job failed before any flow ran: in 2 of the 10 iPhone jobs that ran to the end from 2026-12-07 to 2026-12-11. After the install, the job opens the Simulator window, as Expo did, so that nothing else changes for the flows.

On Android the build asks the API at `http://10.0.2.2:3000`, the address that the emulator keeps for the machine it runs on. It needs no rule of `adb reverse`, which lasts only as long as adb's link to the emulator, and that link can drop. The emulator also starts a Wi-Fi network on the phone, and on some starts that network becomes the phone's default with no route, so nothing the app sends leaves the phone. Once the phone has started, the job switches its Wi-Fi off, and the phone uses its mobile network, which has the route. The job then waits up to 2 minutes until the phone answers a ping to the API's address. When it does not, the job prints the phone's networks and routes and fails before the build, as [record 0091](../adr/0091-the-android-screen-tests-switch-the-phones-wi-fi-off.md) says.

On iOS the runner itself is the limit. It has three CPUs and 7 GB of memory, and during the flows the simulator, Maestro, the API and PostgreSQL keep the CPUs about 90% busy, with the memory full. On 2026-12-10 the API waited so long for a CPU that sign-ins answered after 11 to 25 seconds, past the app's limit of 10. GitHub's runner already starts every step at a raised priority, and the API and Maestro inherit it, so the API shared the CPUs with Maestro, which can take all three at once, and with the simulator. Now the job gives PostgreSQL and the API, the process that listens on port 3000, the highest priority, nice -20, with `renice -20`, and they get a CPU before Maestro and the simulator. They need little CPU, so the others lose almost nothing. The step prints its own nice value beside the API's, and Maestro keeps the step's. Before the flows the job also stops `diagnosticd`, the simulator's daemon that sends its log live to the Mac and to every `log stream`. Maestro streams the simulator's whole log during every flow, and that stream and the daemon took about half a CPU. With both changes, the slowest sign-in of the trial run took 2.2 seconds.

On every run that is not cancelled, the job keeps the pictures of the parts flow for seven days, as the artifact `parts-ios` or `parts-android`: one picture of each component of `@zigordev/ui-native`, in light and in dark, as [its README](../../packages/ui-native/README.md#how-to-check-that-it-works) says. Only toolkit's template has that flow, as [record 0088](../adr/0088-only-toolkits-template-photographs-the-phone-parts.md) says, so a product's jobs keep no pictures, and the step passes. When a flow fails, the job keeps its screenshots too, for seven days, as an artifact of the run. It also prints, in its own log, the texts on the phone's last screen and the app's log. On Android that log holds the crash buffer and React Native's lines, and the job prints the emulator's log too. On iOS it holds React Native's lines and the app's requests: a summary of each, with its status and the time it took, and the error of one that failed, with its address. It leaves out the other errors in the app's own process, most of which Maestro's driver and the simulator write. The iOS job reads those lines with `log show`, from the log the simulator keeps, once the flows have ended, because its live log is stopped. No job keeps Maestro's logs, because they hold the test passwords, and the runner hides those in the job's log. [The template's README](../../template/README.md#the-mobile-app) says how to run the same on the laptop. [Record 0069](../adr/0069-the-screen-tests-run-on-pull-requests-that-change-the-mobile-app.md) holds the decision. A repo without a mobile app leaves `mobile-app` out, and the three jobs are skipped there.

Nothing of the pipeline runs on the host. In a repo that publishes packages, the release follows a green `check` on `main`. In a product, two more reusable workflows follow it: `publish.yml` builds and attests the images, and `deploy.yml` asks the host to run them. [Delivery](delivery.md) explains both. They are files of their own, apart from `check.yml`, because GitHub checks every job of a called workflow against the caller's permissions when the run starts, even a job that would be skipped, and a pull request must never be granted the right to push an image.

### The caller

A repo calls the pipeline by its repo, its file and one commit:

```yaml
uses: zigordev/toolkit/.github/workflows/check.yml@59bfb39019ea676693dde99c0b0a01dc600cad8a # v1.1.0
```

The commit is the one that a version tag of `toolkit` points at, and the version stands beside it. A repo therefore runs the pipeline of one known version, and a change to `check.yml` reaches it as an update, like any dependency. Renovate proposes that update together with the new `@zigordev/*` packages, in one pull request. [Dependency updates](dependency-updates.md) says when it merges.

`toolkit` is the one exception. Its caller names the file in the same repo, so a pull request that changes `check.yml` is checked by its own change.

### When it runs

The caller starts on six events of a pull request: it was opened, its commits changed, it was reopened, its title or description was edited, or a label was added or removed. The edits are there because the pipeline reads both texts: the Title job reads the title, and the Quality job refuses an attribution line in either. The labels are there for the `migrations` rule, as the worked example below says.

Only a new push cancels the run in progress, whose commit it replaces. The run of any other event waits until the run in progress ends, and then runs in full. GitHub keeps one waiting run per pull request, and a newer one takes its place. So when Renovate pushes and edits its description 2 seconds later, both runs finish and no check on the commit fails, and Renovate can merge by itself. [Record 0092](../adr/0092-a-pull-requests-run-is-cancelled-only-by-a-new-push.md) says why.

On `main`, the caller starts on every push, which is every merge. A run in progress there is never cancelled, and the run of a second merge waits for it.

### What each job may do

`check.yml` starts with no permission at all, and each job asks for the least it needs. A reusable workflow can never get more than the job that calls it gives, so the caller grants two: `contents: read`, to read the repo, and `security-events: write`, so the code scan can store what it finds. Every action is pinned to a commit, and no value of a pull request is ever placed inside a shell command.

### The machines it runs on

Every job names the machine it runs on exactly: `ubuntu-26.04`, and `ubuntu-26.04-arm` for the Contract job, because an app's image is built for arm64. No job names `ubuntu-latest`. The one job off Ubuntu is Screens (iOS), on `macos-26`, because an iOS simulator runs only on macOS. It never names `macos-latest`, as [record 0069](../adr/0069-the-screen-tests-run-on-pull-requests-that-change-the-mobile-app.md) says. GitHub runs at most 5 macOS jobs at once on the Free plan, so a sixth waits in its queue.

GitHub moves `ubuntu-latest` by itself, with no pull request. On 2026-11-23 the jobs on it already ran on Ubuntu 26.04, while GitHub's own list still gave the label as 24.04. A named version moves only through Renovate's pull request, and as a major version that waits a month and for a person. The host of phase 3 runs the same version, so a build and the machine that runs it share one system. [Record 0034](../adr/0034-the-pipeline-and-the-host-run-one-named-ubuntu-lts.md) holds the decision, and `packages/dev/src/pipeline.test.ts` holds every job of `toolkit` to its label.

A repo's own jobs, such as the gate in its caller, name their machine the same way.

Screens (Android) runs on `ubuntu-26.04`, an x86_64 machine, and its emulator runs an x86_64 system image. So its build step sets `ORG_GRADLE_PROJECT_reactNativeArchitectures` to `x86_64`, and the native code of the app and of every library is compiled for that ABI alone. An ABI is the kind of processor that native code is built for. Without the variable, a release build compiles all the native code four times, for arm64-v8a, armeabi-v7a, x86 and x86_64: the app's `gradle.properties` lists all four, and Expo narrows the list to the phone's only in a debug build. Gradle puts a variable that starts with `ORG_GRADLE_PROJECT_` above every `gradle.properties` file. Only that step sets it, so the app's project and a build on the laptop keep all four.

The macOS runner is an arm64 machine, as the name of its image says, `macos-26-arm64`, and its iPhone simulator runs the app's arm64 code. So Screens (iOS) builds the app for arm64 alone. Its build step points `XCODE_XCCONFIG_FILE` at a settings file of Xcode with one line, `ARCHS = arm64`, the processors to build for. xcodebuild puts that file above every other setting, in every target, the libraries included. Without it, a release build compiles every file twice: once more for x86_64, the processor of Intel Macs, which the simulator on the runner does not use. Only that step sets the variable, so nothing else changes: the app's project, a build on the laptop and the later steps keep their settings.

### When no machine picks up a job

GitHub cancels a job when none of its machines picks it up within 15 minutes. The job runs no step, and its annotation says that it was not acquired. It happens often to Screens (iOS), because GitHub lacks Macs with Apple's chip, as [actions/runner-images#15291](https://github.com/actions/runner-images/issues/15291) has tracked since 2026-11-10: on 2026-12-22, 6 of 19 iPhone jobs got one.

So toolkit and the template have a second workflow, `rerun.yml`, and each product made from the template has it too. GitHub starts it when a run of `CI` ends. It asks GitHub to run the failed jobs again when the run belongs to an open pull request, is the newest run of the pull request's head, and failed only because one or more of its jobs never started. A job that failed after it started is never run again by it, because there the code ran. It stops at the run's sixth attempt, the re-runs by hand included, and it never acts on `main`, where a re-run would also release, publish or deploy. Its job may only write to Actions, and it reads no code and no secret. Its run's summary says what it did, and why.

GitHub starts such a workflow only from `main`, so it cannot run on its own pull request. `packages/dev/src/pipeline.test.ts` runs its script against recorded answers of GitHub instead, and holds the template's copy equal to toolkit's. [Record 0095](../adr/0095-a-job-that-no-machine-picked-up-runs-again-by-itself.md) says why.

### What a repo has to bring

| The job                 | Needs from the repo                                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quality                 | `mise.toml` with the pinned tools, the lockfile, and the script `check` in `package.json`                                                                                                                                                                                             |
| Title                   | `@commitlint/cli` among the dev dependencies, and the shared `.commitlintrc.json`                                                                                                                                                                                                     |
| Dependencies            | The dependency graph, switched on in the repo's settings. It is off in a new repo                                                                                                                                                                                                     |
| Code scan               | Nothing. It scans the JavaScript, the TypeScript and the workflows it finds                                                                                                                                                                                                           |
| Contract                | The folder of its product, named in the caller. In that folder: `compose.yaml`, and the script `check:contract` in `package.json`                                                                                                                                                     |
| Browser                 | `browser: true` in the caller, and the script `test:browser` in `package.json`, which runs every package's browser tests                                                                                                                                                              |
| Journeys                | `journeys: true` in the caller, beside the folder of its product. In that folder: the script `local:up`, which starts the shared services and the product in containers, and the script `test:journeys`                                                                               |
| Mobile changes, Screens | The folder of its mobile app, named in the caller as `mobile-app`. In that folder: an Expo app, Maestro in its `mise.toml` by the name of its release, such as `cli-2.13.0`, and the script `test:screens`, which takes `--with-api`. The app asks the API at `http://localhost:3000` |

## How to use it, with one worked example

The worked example is the whole `.github/workflows/ci.yml` of a repo that calls the pipeline, in the shape that `platform` has. It is the model for every repo but `toolkit`:

```yaml
name: CI

on:
  pull_request:
    types: [opened, edited, synchronize, reopened, labeled, unlabeled]
  push:
    branches: [main]

permissions: {}

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' && github.event.action == 'synchronize' }}

jobs:
  pipeline:
    name: Pipeline
    uses: zigordev/toolkit/.github/workflows/check.yml@59bfb39019ea676693dde99c0b0a01dc600cad8a # v1.1.0
    permissions:
      contents: read
      security-events: write

  check:
    name: check
    needs: [pipeline]
    if: always()
    runs-on: ubuntu-26.04
    timeout-minutes: 5
    permissions: {}
    steps:
      - name: Pass only when every job passed
        env:
          RESULT: ${{ needs.pipeline.result }}
        run: |
          echo "The pipeline ended with: $RESULT"
          test "$RESULT" = "success"
```

The pull request runs the pipeline again when a label is added or removed, because the `migrations` rule of `zigordev check` reads one: a migration that deletes data passes only with the owner's label `destructive-migration`.

A new repo takes it in three steps:

1. Copy the file, and put the newest version in the `uses` line. This command prints the commit of a version:

   ```bash
   git ls-remote https://github.com/zigordev/toolkit refs/tags/v1.2.0
   ```

2. The owner switches on the dependency graph, and makes `check` the one required check on `main`. Settings wait for the owner.
3. Open the first pull request. The `actions` rule of `zigordev check` accepts the `uses` line as it is, because it is a commit with its version beside it.

A repo that publishes packages adds a third job, the release. [Packages](packages.md) and [this repo's caller](../../.github/workflows/ci.yml) show it.

A repo that holds a product names the product's folder, with two more lines under `uses`. A product repo's folder is the repo itself:

```yaml
with:
  product-folder: .
```

`toolkit` names `template`, where the product template lives. The script that the job runs builds the images and runs the command. A product with a database or a Kafka user gives the run throwaway passwords, because the contract starts the product from `compose.yaml` alone, where the passwords of production are left empty:

```json
"check:contract": "docker compose --file compose.yaml --file compose.local.yaml build && POSTGRES_PASSWORD=contract-only TEMPLATE_API_DATABASE_PASSWORD=contract-only KAFKA_PASSWORD=contract-only zigordev contract"
```

To add a check for every repo, add a job to `check.yml` in `toolkit`. It reaches the others with the next version. A check that a laptop can run belongs inside `pnpm check` instead, where the Quality job already runs it.

## How to check that it works, and what to do when it does not

| Try this                                         | What must happen                                                                                               |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Open a draft pull request                        | Four jobs and `check` appear on it, or five in a repo with a product, and `check` turns green after the others |
| Push a file that holds a comment                 | Quality turns red, `check` turns red, and the pull request cannot merge                                        |
| Title a pull request `added things`              | Title turns red                                                                                                |
| Add a package that has a known flaw              | Dependencies turns red, and its summary names the package and the flaw                                         |
| Make an app print a line of plain text           | Contract turns red, and its log says which app broke promise 4, and quotes the line                            |
| Change a screen of the mobile app                | Mobile changes ends with `affected=true` and names the file, and both Screens jobs run                         |
| Change only a page of the docs                   | Mobile changes ends with `affected=false`, and both Screens jobs are skipped                                   |
| Mark a green pull request ready, with auto-merge | It merges by itself, as one commit, and the same pipeline starts on `main`                                     |

| What you see                                                                                                                                                  | What it means                                                                                                                                                                                                                                                                   | What to do                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check` is red, and every job of the newest run is green or still running                                                                                     | The red `check` belongs to an older run of the same commit, one that failed or whose job GitHub cancelled, such as an iPhone job that no Mac picked up. Since record 0092 an edit no longer cancels a run, and a push leaves its red `check` on the old commit                  | Wait for the newest run. The link of each check names its run                                                                                                                                                                                                                                                                                                                                        |
| Quality is red on GitHub and green on the laptop                                                                                                              | The laptop runs other tool versions, or a test leans on something only the laptop has                                                                                                                                                                                           | Run `mise install` and `pnpm install`, then `pnpm check`. If it still passes, read the job's log for the test                                                                                                                                                                                                                                                                                        |
| Dependencies fails with a 403 in a new repo                                                                                                                   | The dependency graph is off                                                                                                                                                                                                                                                     | The owner switches it on in the repo's settings                                                                                                                                                                                                                                                                                                                                                      |
| Contract is red, and its log has a line that says `broken`                                                                                                    | An app does not keep one of the first six promises                                                                                                                                                                                                                              | The line names the app, the promise and what was seen. `pnpm check:contract` in the product's folder shows the same on the laptop                                                                                                                                                                                                                                                                    |
| Contract is red before any line says `kept` or `broken`                                                                                                       | An image did not build, or the product did not start and get healthy                                                                                                                                                                                                            | The lines above the failure name the step. `docker compose --file compose.yaml --file compose.local.yaml build` repeats the build                                                                                                                                                                                                                                                                    |
| Journeys is red in its step that starts the containers                                                                                                        | An image did not build, or a container did not get healthy                                                                                                                                                                                                                      | Read the lines above the error: they name the container. Run `pnpm local:up` in the product's folder on the laptop                                                                                                                                                                                                                                                                                   |
| Journeys is red, and its log names LCP, CLS or INP                                                                                                            | A page got slower than the budget                                                                                                                                                                                                                                               | The log lists the three numbers of each page the journey loaded. Find what the pull request added to that page                                                                                                                                                                                                                                                                                       |
| Journeys is red on a step of the journey                                                                                                                      | The page did not show what the journey waits for                                                                                                                                                                                                                                | The log shows the page the journey was on, as its accessibility tree, and the last lines of the product's containers below it                                                                                                                                                                                                                                                                        |
| Browser or Journeys is red when Chromium starts, and the log says the host system is missing dependencies                                                     | GitHub's image no longer holds a library that Chromium needs. The step Install Chromium warned about it first, under `Playwright Host validation warning`                                                                                                                       | The message names the Ubuntu packages. Add them to both steps that install Chromium, in `check.yml` in `toolkit`, with `sudo apt-get install --yes --no-install-recommends`                                                                                                                                                                                                                          |
| Dependencies names a package that the pull request did not add by name                                                                                        | Another package brought it in. In a new repo that is katex, which markdownlint brings                                                                                                                                                                                           | `pnpm why <name> -r` shows what brings it in. For katex, add `katex: 0.19.1` under `overrides` in `pnpm-workspace.yaml`                                                                                                                                                                                                                                                                              |
| `zigordev check` refuses the `uses` line                                                                                                                      | It is not a 40-character commit with its version beside it                                                                                                                                                                                                                      | Take the commit from the command above, and write the version after `#`                                                                                                                                                                                                                                                                                                                              |
| A Screens job is red in a flow, and the same flow passes on the laptop                                                                                        | The phone of the job differs: another iOS or Android version, or a slower machine                                                                                                                                                                                               | Maestro's lines name the step that failed, and the run's artifact `screens-ios` or `screens-android` holds a screenshot of that moment. Make the flow wait for what it looks for, and never skip the flow                                                                                                                                                                                            |
| A Screens job is red before the flows, and its log quotes the API                                                                                             | The API did not start: its migration failed, or it stopped                                                                                                                                                                                                                      | The runner prints the API's last lines. `pnpm --dir template/apps/template-mobile run test:screens -- --with-api` repeats it on the laptop                                                                                                                                                                                                                                                           |
| Screens (iOS) is red in "Build the app and put it on the simulator", after the install, with "Operation timed out" from `xcrun simctl openurl`                | Expo's `run:ios` opened the app right after it installed it, and the busy runner did not answer in time. The build and the install had worked. No flow needs that launch, because each flow opens the app itself                                                                | Move the caller to a commit of toolkit whose `check.yml` builds with `--device generic` and installs with `xcrun simctl install`. Never add a retry of the launch, which no flow needs                                                                                                                                                                                                               |
| A Screens job is red at its first step, and mise cannot find Maestro's release                                                                                | The app's `mise.toml` names Maestro without `cli-`, as Renovate writes an update                                                                                                                                                                                                | Write the version as `mise ls-remote maestro` lists it, such as `cli-2.13.0`. `packages/dev/src/pipeline.test.ts` holds that form, so Renovate's pull request turns red first                                                                                                                                                                                                                        |
| Screens (Android) is red after a tap near the bottom of a screen, and its screenshot shows the phone's home screen, its list of apps, or the screen as it was | The tap landed on the navigation bar, which Android draws over the app. The job's emulator shows three buttons there, and the middle one is Home. Maestro counts the strip under the bar as part of the screen, so it stops scrolling as soon as the element reaches that strip | In the flow, scroll to the element with `centerElement: true`. Keep the screen inside `Screen` from `src/screen.native.tsx`, or end it with `spaceBelow` from `src/insets.ts`, so that the end of the list stays above the bar. On the laptop, `adb shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton` shows the same three buttons                     |
| A Screens job is red with "No visible element found" for a button at the end of a list, and its screenshot shows the button                                   | `centerElement: true` can never bring the last item of a list to the middle. Maestro then swipes five more times and takes the button where it is. On a slow machine, such as GitHub's iOS simulator, those swipes take longer than the step's default of 20 seconds            | Give the step `timeout: 60000`, as the list flow does                                                                                                                                                                                                                                                                                                                                                |
| Screens (Android) shows "Sign-in did not work" in every flow, and the API's last lines hold no request from the app                                           | The app cannot reach the API. A build that asks `localhost` needs `adb reverse`, and that rule goes away when adb's link to the emulator drops. Or the phone's default network has no route, as when the emulator starts its Wi-Fi with none                                    | Build the app with `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`, as the job does. `packages/dev/src/pipeline.test.ts` holds that address. On the laptop, run `adb reverse tcp:3000 tcp:3000` again after the emulator restarts, or build with the same address. `adb shell ip route show table all` shows the phone's routes, and `adb shell svc wifi disable` switches its Wi-Fi off, as the job does |
| Screens (Android) is red in "Wait for the emulator", and its log says the phone could not reach `10.0.2.2`                                                    | No network of the phone reached the runner within 2 minutes. The step printed the phone's default network, each network with its state, and the routes                                                                                                                          | Look in the log for the default network, and for a route to `10.0.2.2` in its table. A re-run starts a new phone, and it waits for the owner's yes                                                                                                                                                                                                                                                   |
| Screens (iOS) shows "Sign-in did not work. Try again." or fails after a sign-in, and the app's log shows the request ending at 10,000 ms with no answer       | The runner is overloaded. Its three CPUs run the simulator, Maestro, the API and PostgreSQL, so the API waits for a CPU, and the app gives up after 10 seconds, as [record 0065](../adr/0065-the-mobile-app-signs-in-with-better-auths-expo-client.md) decides                  | Check that the step "Run the screen tests" printed the API's process with `NI` -20, and that the step "Stop the simulator's log streaming" ran. Keep the app's limit and the flows as they are: a longer limit or a retry would hide the next slowdown                                                                                                                                               |
| Screens (Android) is red, a flow failed one to four seconds after it started or after `stopApp`, and the log may end with `device offline`                    | adb lost its link to the emulator for a few seconds. At a `launchApp` that names no permissions, Maestro copies the whole app off the phone to read which ones it declares, then grants each one. On some of GitHub's runners that copy drops the link                          | Name the permissions in every `launchApp`, such as `notifications: allow`. The mobile app's `src/flows.test.ts` fails on a launch without them, and on `all`, which copies the app too. A flow that fails in its first 100 ms, after one that passed, lost the link between flows, where Maestro copies the phone's log, which no setting stops: run the job again                                   |
| Screens (iOS) is cancelled after 15 minutes, ran no step, and its annotation says that the job was not acquired                                               | GitHub had no Mac free for it, as [actions/runner-images#15291](https://github.com/actions/runner-images/issues/15291) tracks. The pull request did not cause it                                                                                                                | Nothing at first: the workflow Re-run runs the job again by itself, up to the run's sixth attempt, and its run's summary says so. After the sixth attempt, a re-run waits for the owner's yes                                                                                                                                                                                                        |
| Screens (iOS) waits a long time before it starts                                                                                                              | Five macOS jobs of the account already run                                                                                                                                                                                                                                      | Wait. It starts when one of them ends                                                                                                                                                                                                                                                                                                                                                                |

[How toolkit reaches the other repos](../cloud-first-deploy.md) lists every other case, the release included.
