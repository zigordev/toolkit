# 0071. Apps get 120 seconds to start before their health check counts

- Status: accepted
- Date: 2026-12-07
- Supersedes: none

## Context

Each app that the ingress routes has a health check in its product's `compose.yaml`. The template's gave an app 30 seconds to start, then called it unhealthy after three failed checks 10 seconds apart. So an app that had not answered after about 50 seconds was unhealthy.

On 2026-12-07 the host was replaced, because platform's [record 0032](https://github.com/zigordev/platform/blob/main/docs/adr/0032-each-deploy-removes-its-old-images-and-refuses-below-a-floor.md) changed its deploy script. When the new host booted, `platform-redeploy` brought every product back at once, as platform's [record 0031](https://github.com/zigordev/platform/blob/main/docs/adr/0031-a-rebuilt-host-keeps-its-images-and-brings-products-back-side-by-side.md) says. Its journal shows:

- notifications was back 57 seconds after its API started.
- playground's API started at 14:58:37 UTC and was unhealthy at 14:59:34. It said it was listening at 14:59:41, 64 seconds after it started. On a warm host it starts in about 6 seconds.
- `docker compose up --wait` stops at the first container that turns unhealthy, so the 180 seconds that the deploy script waits never came into play. The bring-back logged `result=failed reason=health` and stopped before playground's web app.
- The bring-back leaves alone a product that still has a container, so it never tried playground again. Its web app stayed down until 15:11 UTC, when its deploy job ran again.

A host that has just booted starts every app at once, with nothing in its page cache. Its first starts can be ten times slower than usual.

Docker's rules for a health check, in its Dockerfile reference and in Compose's workload specification, read on 2026-12-07:

- A check that fails during the start period does not count towards the retries.
- During the start period, the checks run at the start interval instead of the interval. The start interval needs Docker Engine 25.0 or later.
- The first check that passes ends the start period. The container counts as started, and from then on every failure counts.

On 2026-12-07 the owner chose, in their words, "A: more start time".

## Decision

- Each app that the ingress routes has `start_period: 120s` and `start_interval: 2s` in its health check. Its interval stays 10 seconds, its timeout 5 seconds and its retries 3.
- Databases keep `start_period: 30s` and `start_interval: 1s`.
- The template's API and web app follow this rule, and so do the apps of playground and notifications from 2026-12-07.

## Consequences

- An app that starts well is healthy as soon as before: at its first check that passes, and the checks come 2 seconds apart.
- An app that never answers is unhealthy after about 140 seconds: the start period, then three failures 10 seconds apart. That is more than twice the 64 seconds that playground's API needed, and still within the 180 seconds that the deploy script and docker-rollout wait.
- A version that cannot start now fails a first start after about 140 seconds instead of about 50. A first start happens on the bring-back and on a deploy that adds a service. A deploy that replaces a running app goes through docker-rollout, which already waited its full 180 seconds for a version that never turned healthy, so it takes as long as before.
- On the laptop, `pnpm local:up` with a broken app waits about 140 seconds before it names the container.
- The drain does not change. A container that has passed a check counts every failure, so it still leaves the ingress within 30 seconds of the pre-stop hook.
- The template's `compose.test.ts` holds both apps to the rule, and so does each product's copy of that test. Compose prints 120 seconds as `2m0s`, which is the value the test reads. The contract of `zigordev check` does not read the start period.
- The bring-back still never tries a product again. A first start of more than about 140 seconds would leave a product half up, as on 2026-12-07.

## Alternatives considered

- **A bring-back that tries again.** `platform-redeploy` would try a product again until each of its services runs, so it would mend a product left half up for any reason. But the script reaches the host only in its user data, so the change would rebuild the host, and the user data has 516 characters left of the 21,848 that EC2 takes. It would also hide a slow start rather than allow for it.
- **Both.** The most cover, at the price of the bring-back above.
- **A runbook step only.** After a rebuild, someone checks each product's `/health` and runs the deploy job of a product left half up. No code changes, but it takes a person after every rebuild.
- **A longer start period, such as 300 seconds.** It would allow for a slower host still. But Docker would then judge a broken app only after the deploy had stopped waiting at 180 seconds.
- **A startup probe, as Kubernetes has.** This is how an enterprise runs it: a separate probe gives a container as long as it needs to start, and the cluster restarts a container whose probes fail. Compose has neither. Its start period is the nearest thing on a single host.
