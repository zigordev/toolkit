# 0096. The screen tests run once more when the phone stops answering

- Status: accepted
- Date: 2026-12-23
- Supersedes: none

## Context

- From 2026-12-17 to 2026-12-23, Screens (Android) failed 4 times in the sign-in flow, after 29 to 36 seconds, on pull requests that could not cause it. Maestro's line named the flow and no reason. Each re-run waited for the owner's yes, and passed.
- The step "Show why each flow failed" read Maestro's record of the failure of 2026-12-23: a tap was still running when the flow stopped. In 2 of the 4 runs the next flow failed in under a second, and on 2026-12-22 adb said `device offline`. In both, the job's next step reached the phone again 6 to 9 seconds later.
- A trial on the laptop's emulator on 2026-12-23 brought both back. Cutting adb's link during a tap left the tap running, with no reason, and the next flow failed at once on adb's `device 'emulator-5554' not found`, with no screenshot. Stopping Maestro's driver on the phone left the tap running too. A failed check, and a tap after the app crashed, failed with Maestro's own explanation and a screenshot.
- On 2026-12-23 the owner chose to run the flows once more when no failure has a reason.

## Decision

- When `maestro test` fails, `maestro/run.ts` reads the record of each flow of that run, `commands.json` in `~/.maestro/tests/<run>/<flow>/`.
- A failed step that holds Maestro's explanation, `debugMessage`, or a screenshot failed on one of Maestro's checks, because the phone answered.
- A flow lost the phone when it has no such step, and a step was still running when it stopped, or a step failed with neither.
- The runner runs every flow once more, once, when at least one flow lost the phone, no flow failed on a check, and it could read every record. It names those flows, waits 10 seconds, makes the test account anew and runs. On GitHub it adds a warning note to the checks that says how the second attempt ended.
- A run with a failed check, a record it cannot read or no record at all fails at once, as before.
- When the second attempt fails too, the step "Show why each flow failed" names the failed step of each attempt, in the order they ran.

## Consequences

- **Easier:** a dropped link costs one more attempt, about 2 minutes on Android and 3 to 5 on iOS, and no re-run by hand.
- **Harder:** a crash of Maestro's driver looks the same as a dropped link, so an app that brings the driver down now and then gets a second chance. The warning note keeps it in sight. When the same step stops again and again, read the app's log.
- **Pictures:** the second attempt runs every flow, so the artifact `parts-ios` or `parts-android` holds the pictures of both attempts, in two folders named by their start time.
- **Maestro's format:** the rule reads Maestro's record, which a new version can change. A record it cannot read stops the second attempt and never adds one. `maestro/records.test.ts` holds the shapes found with Maestro 2.14.0.
- **Rollout:** toolkit's template changes here. The playground's phone app copies it in a pull request of its own.

## Alternatives considered

- **Find the cause first**, such as more memory for the emulator:
  - Against: proving a fix takes weeks of runs, and GitHub's Linux runners have no graphics chip, so the emulator draws in software anyway.
- **Re-run by hand:**
  - Against: every hit waits for the owner, about 20 minutes each, 4 times in 6 days.
- **Run once more only when no step failed:**
  - Against: it misses the next flow that fails at once on adb's error, in 2 of the 4 hits.
- **Maestro's `retry` command around the flows:**
  - Against: it repeats every failure, real ones included, inside the same run, while the link is still down.
- **Run again only the flows that lost the phone:**
  - For: a little shorter.
  - Against: Maestro runs a single file in another mode than a folder, and the time saved is under a minute.
