# 0098. The playground is retired, and new work is built in the products

- Status: accepted
- Date: 2026-12-23
- Supersedes: none

## Context

The playground was a public product made from the whole template: a web app, an API and a phone app, at `playground.zigordev.com`. On 2026-11-24 the owner chose it as the test product of step 3.9, and it became the first product deployed to the host. On 2026-11-26 it became the first app to send email through notifications, in step 5.5. From 2026-12-11 to 2026-12-14 it gained the lab: a page for each capability of the template and the platform, with dummy flows to try them. The plan also measured on it how long a merge took to reach production.

By 2026-12-23 that work was done. The CV was being built as the first real product, and the next products were planned. The playground had to be copied from the template again to stay current, and it held about 216 MB of the host's memory, at a time when the host had 1.84 GiB free at the week's lowest. The merge target was dropped that day, as [record 0097](0097-the-time-from-a-merge-to-production-is-not-a-target.md) says.

On 2026-12-16 the owner had asked to remove the playground, then kept it the same evening as still valuable. On 2026-12-23 they asked again, to remove every trace of it, because from then on they build things in the products themselves.

## Decision

- The playground is retired. Its repo, address, deploy target, database, Kafka user and topics, images, phone apps and parameters are removed, wherever they were. The docs name it only as history: in the decision records, which are never edited, and in the runbook's line for its retirement.
- New work is built and tried in the product that needs it. A change to the template is proven by the template's own tests, then by the first product that takes it. No product exists only to try things.
- A product leaves the platform the way platform's runbook [Retire a product](https://github.com/zigordev/platform/blob/main/docs/runbooks/retire-a-product.md) says, step by step, with the owner's yes for each merge, apply and deletion.

## Consequences

- One product less to copy from the template, deploy, update and keep green. The host got back about 216 MB of memory and 1.7 GB of disk, and notifications has one sender less.
- No copy of the whole template runs in production any more. A change to the template reaches production first in a real product, so the template's own tests have to catch what the playground used to show. The template's phone app runs only in its screen tests until a product with a phone app ships, because the CV has none.
- The retirement merged as [notifications#82](https://github.com/zigordev/notifications/pull/82), [platform#168](https://github.com/zigordev/platform/pull/168), [platform#171](https://github.com/zigordev/platform/pull/171), [platform#169](https://github.com/zigordev/platform/pull/169) and [toolkit#357](https://github.com/zigordev/toolkit/pull/357), with the host, the Kafka broker, GitHub and the laptop cleaned by hand. [platform#172](https://github.com/zigordev/platform/pull/172) stopped measuring it.
- What stays: git history, the records that name it, its dumps until 2027-01-23, and its logs, metrics and traces until Grafana Cloud's retention drops them. GitHub can restore the repo until 2027-03-23 and the images until 2027-01-22.

## Alternatives considered

- **Keep it as the lab.** It showed every capability in one place. It also cost a copy of each template change, a share of the host's memory, and work done twice, while the owner now tries things in the products.
- **Archive the repo and stop its deploys, but keep its data.** It would still hold a database, a Kafka user and an address. The owner asked for no trace left.
- **Keep the address, with a page that says it is gone.** It would keep a deploy, a container and an outside check, for a page with nothing to offer.
