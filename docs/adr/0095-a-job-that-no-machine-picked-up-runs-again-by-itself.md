# 0095. A job that no machine picked up runs again by itself

- Status: accepted
- Date: 2026-12-22
- Supersedes: none

## Context

GitHub cancels a job when none of its machines picks the job up within 15 minutes. The job runs no step, its annotation says that it "was not acquired by Runner of type hosted even after multiple attempts", and `check` fails.

It happens to Screens (iOS), whose runner `macos-26` is a Mac with Apple's own chip:

- From 2026-12-14 to 2026-12-22, 39 of the 68 iPhone jobs of toolkit and the playground got a Mac. On 2026-12-22, 6 of 19 did.
- Each re-run waited for the owner's yes, as a pipeline job run by hand. toolkit#336 needed five tries, and toolkit#320 missed three times in a row on 2026-12-22.
- A Renovate update that the iPhone job tests cannot merge by itself while the job finds no Mac.
- GitHub tracks it in [actions/runner-images#15291](https://github.com/actions/runner-images/issues/15291), open since 2026-11-10. On 2026-11-20 GitHub's staff called it a capacity limit of their macOS machines, seen now and then on Intel Macs too. They wrote that a re-run does not reliably help, and gave no date for a fix.

On 2026-12-22 the owner chose that such a job runs again by itself.

## Decision

- toolkit and the template hold the same `.github/workflows/rerun.yml`, so every product made from the template has it. GitHub starts it when a run of the workflow `CI` ends.
- It acts only on a failed run of a pull request, before the run's sixth attempt. It asks GitHub to run the run's failed jobs again when all of this holds:
  - at least one job was cancelled before it ran a single step;
  - no other job failed, ran out of time or was cancelled after it started, the gate `check` aside;
  - the pull request is open, its head is still the run's commit, and that commit has no newer run of `CI`.
- So a run gets at most six attempts, the re-runs by hand included. After that, a re-run waits for the owner's yes, as before.
- Its job may only write to Actions, `actions: write`. It checks out no code and reads no secret.
- It never runs a run on `main` again, because there the re-run would also release, publish and deploy.

## Consequences

- **Easier:** the owner taps nothing for a job that GitHub never started, and a Renovate update can merge by itself once a Mac comes.
- **Time:** a miss still costs 15 minutes. With five re-runs, an iPhone job can start about 75 minutes later than it would with a Mac at once.
- **Proof:** GitHub starts a `workflow_run` workflow only from the default branch, so the workflow works from its merge on and cannot run on its own pull request. `packages/dev/src/pipeline.test.ts` runs its script against recorded answers of GitHub instead.
- **zizmor:** it calls `workflow_run` a dangerous trigger, because such a workflow gets write rights even for a pull request from a fork. This one runs no code of the pull request and reads no secret, so its trigger carries `# zizmor: ignore[dangerous-triggers]`.
- **Newer runs:** a re-run takes the run's place in its concurrency group again, so it could cancel a newer run of the same commit or wait behind it, as [record 0092](0092-a-pull-requests-run-is-cancelled-only-by-a-new-push.md) sets the group. It acts on the newest run of the commit alone for that reason.
- **Rollout:** toolkit and the template change here. The playground, whose phone jobs miss Macs too, copies the file in a pull request of its own. cv and notifications, whose jobs all run on Linux, can copy it later.

## Alternatives considered

- **GitHub's Intel Macs, `macos-26-intel`:**
  - For: free in a public repo, with 14 GB of memory against 7, and the same Xcode 26.6 and iPhone simulator.
  - Against: GitHub's staff see the shortage there too. No new Intel image was deployed from August 2026 until at least 2026-12-07 ([actions/runner-images#15465](https://github.com/actions/runner-images/issues/15465)). Xcode 27 is only on runners with Apple's chip, so the job would move back when Expo needs it. It can still come on top of this record later.
- **Run the iPhone job after the merge, not on the pull request:**
  - For: no pull request waits for a Mac.
  - Against: a phone bug reaches `main` first, and a red `main` stops every other change.
- **Paid Macs:**
  - For: GitHub's larger Macs and other services' Macs come from other pools.
  - Against: GitHub's larger Macs cost $0.102 a minute and only organizations on GitHub Team or Enterprise get them. Codemagic gives 250 free Mac minutes a month, then charges $0.095 a minute. The iPhone jobs take about 4,400 minutes a month, so either costs about $400 a month, and nothing says that those Macs are free of the shortage.
- **A Mac of the owner's as a runner of its own:**
  - Against: GitHub's guide to secure use says that self-hosted runners should almost never serve a public repo, since any pull request could run code on them.
- **Keep re-running by hand:**
  - For: nothing changes.
  - Against: every miss waits for the owner, as on 2026-12-22.
