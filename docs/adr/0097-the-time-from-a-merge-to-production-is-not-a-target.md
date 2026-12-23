# 0097. The time from a merge to production is not a target

- Status: accepted
- Date: 2026-12-23
- Supersedes: the line of [0010](0010-every-green-merge-deploys.md) that sets a target of under 10 minutes from merge to production

## Context

Record 0010 makes every green merge of a product deploy it. Among its consequences it set a target: under 10 minutes from merge to production. [The plan](../handbook/the-platform.md) listed that target first of ten, and platform's dashboard Measures showed it as a number.

The number was the median of one product's last 20 deploys. On 2026-12-10 a product with a web app took 13.6 minutes, and 9 of its 20 deploys took under 10 minutes. The notifications service, which has no web app, took 4.6 minutes. Most of the time went to the wait before a run's first job started, from 0 to 11 minutes over 8 deploys. That wait is set by GitHub's free runners, not by our pipeline.

On 2026-12-23 the product it was measured on was retired, and the owner was asked which product to measure it on. The owner dropped the target instead: holding every deploy to 10 minutes is not worth enforcing.

## Decision

The time from a merge to production is not a target of the plan. The plan has nine targets, and the dashboard Measures shows those nine.

The rest of 0010 stands: every green merge deploys, one deploy at a time and in merge order.

## Consequences

- The platform counts as done when the nine targets hold.
- A slow deploy turns nothing red, and nobody measures deploy times again each month. Each run in GitHub Actions still shows how long it took.
- A deploy that fails or hangs still fails its run. A version that fails its health gate still never receives traffic.
- Platform's [Measure the nine targets](https://github.com/zigordev/platform/blob/main/docs/measures.md) drops the target's section and its command.

## Alternatives considered

- **Measure it on the CV.** The CV is made from the template's web and API, as the next products will be. It had deployed once by 2026-12-23, so a median of 20 deploys would take weeks. It would also keep a monthly measurement of a number the owner does not want to enforce.
- **Measure it on the notifications service.** It has more than 20 deploys, with a median of 266 s on 2026-12-15. But it has no web app, so it skips the slowest part of a deploy, and the target would look met before a real product shows it.
- **Keep the target with a looser limit, such as 20 minutes.** It would still be a number to take again every month, with nothing anyone does when it turns red.
