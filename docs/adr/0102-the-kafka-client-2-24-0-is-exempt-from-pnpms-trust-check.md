# 0102. The Kafka client 2.24.0 is exempt from pnpm's trust check

- Status: accepted
- Date: 2026-12-29
- Supersedes: none

## Context

`pnpm-workspace.yaml` sets `trustPolicy: no-downgrade`. pnpm then refuses a version when "any earlier-published version had stronger trust evidence", judged by the date of publishing (pnpm's settings page, read on 2026-12-29). [Record 0055](0055-browser-monitoring-carries-over-novembers-rum.md) exempted `ua-parser-js@1.0.41` the same way.

Renovate's weekly batch of 2026-12-28, toolkit#404, could not update the lockfile. pnpm refused `@platformatic/kafka@2.24.0` as a "High-risk trust downgrade", a possible package takeover. Every job of the batch failed, so none of its updates could merge. `@zigordev/events` alone imports the client, as [record 0040](0040-apps-use-kafka-only-through-zigordev-events.md) says, and `@zigordev/test` uses it for the real Kafka of the tests.

What was checked on npm and on GitHub, on 2026-12-29:

- Each version from 2.2.0 to 2.23.0 was published by GitHub Actions, through npm's trusted publishing, and a maintainer approved each publish on npm. 2.24.0, published on 2026-12-22 at 14:58 UTC, carries no such approval.
- The rest matches 2.23.0: the same trusted publisher, and signed provenance from `platformatic/kafka`, its branch `v2.x` and its workflow `release.yml`. It was built from [platformatic/kafka#696](https://github.com/platformatic/kafka/pull/696), a fix to the consumer that a maintainer merged at 14:41 UTC that day.
- pnpm's docs do not name its levels of trust, so the missing approval as the cause is our reading.

The owner was asked, with three options: skip 2.24.0 and stay on 2.23.0, exempt 2.24.0 by name, or wait. They chose, in their words: "B: Allow 2.24.0".

## Decision

- **One exempt version.** `pnpm-workspace.yaml` exempts exactly `@platformatic/kafka@2.24.0` from the trust policy, with `trustPolicyExclude`, beside `ua-parser-js@1.0.41`.
- **In every repo that installs it.** A new product gets the line with its copy, because `zigordev new-product` keeps toolkit's settings. cv, gpool and notifications, which install the client through our packages, add the same line in a pull request of their own.
- **A later release comes back to the owner.** A version published without the approval still stops at the policy, because 2.23.0, published before it, was approved.

## Consequences

- The weekly batch can write its lockfile once Renovate builds it again, and then merge.
- `@zigordev/events` and `@zigordev/test` then ship with 2.24.0, and each product takes it with its next update of our packages. A repo without the line fails that update, with Renovate's note that the lockfile could not be updated.
- The trust check stays on for every other version and every other package.
- Until the maintainers approve their publishes again, each release of the client asks the owner again.

## Alternatives considered

- **Skip 2.24.0 and stay on 2.23.0**, with a Renovate rule. No exception and no change in the products, but the fix to the consumer waits, and a next release without the approval brings the same choice back.
- **Wait.** Nothing changes, but the whole batch stays red, and so does the next Monday's, which holds the same version.
- **Ignore the check for versions older than a set time**, with pnpm's `trustPolicyIgnoreAfter`. It lets this version in after a while, but also every weaker version of every package after the same time. It was not offered, because it weakens the check far more than one line does.
