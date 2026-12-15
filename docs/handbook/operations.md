# Operations

## What it is

Operations keeps the platform running once it is live. It has four parts, all in `platform`, built in phase 7 of the Build plan:

| Part                | What it holds                                                                                                                  | Where it lives                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Alerts and runbooks | A rule for each fault a person has to act on, and for each rule a page that says what it means, how to check and how to fix it | [The runbooks](https://github.com/zigordev/platform/blob/main/docs/runbooks/README.md), with the rules in `observability/src/alerts.ts`         |
| Drills              | Four repairs, each run once on purpose in production, so their steps were tried before anyone needs them                       | The same index, under "Drills"                                                                                                                  |
| Measures            | The ten targets of the plan as numbers, on the dashboard Measures                                                              | [Measure the ten targets](https://github.com/zigordev/platform/blob/main/docs/measures.md), with the numbers in `observability/src/measures.ts` |
| The catalog         | Every piece of the platform: where it runs, what it does, how to reach it and what it costs                                    | [What runs where](https://github.com/zigordev/platform/blob/main/docs/catalog.md)                                                               |

Three words come up on this page:

- **A loud alert** sounds on the owner's phone even when the phone is on silent. **A quiet alert** arrives as a push without a sound. Both also arrive by email.
- **A drill** runs a repair once on purpose, in production, and writes down what happened, so the next run can follow the same steps.
- **A target** is a promise the plan makes about the platform, such as "a merge reaches production in under 10 minutes", with a number that says whether it holds.

## Why we have it, and what we would lose without it

- Without the alerts, a user would find a fault before we did.
- Without the runbooks, the person an alert reaches at night would have to work out the fix from nothing.
- Without the drills, a restore, a rollback or a new password would run for the first time during an outage.
- Without the measures, nobody could say whether the platform keeps the promises the plan made for it.
- Without the catalog, nobody could see in one place what runs where, and what each piece costs.

## How it works here, on the laptop and in production

On the laptop the same alert rules and dashboards run in the local Grafana, at `http://grafana.localhost`, once `pnpm local:up` in `platform` or `zigordev-stack up` in a product has started the shared services. The rules fire there too, but they notify nobody. The dashboard Measures is there as well.

In production the host's agent sends the numbers, logs and traces of every app to Grafana Cloud, and Grafana Cloud runs the rules. A rule that fires reaches the owner in two ways at once:

```mermaid
flowchart LR
  Rule[A rule fires in Grafana Cloud] --> Label{Its label severity}
  Label -- critical --> Wake[Contact point wake]
  Label -- warning --> Quiet[Contact point quiet]
  Wake --> Loud[Grafana IRM: a loud push]
  Quiet --> Soft[Grafana IRM: a quiet push]
  Wake --> Mail[An email]
  Quiet --> Mail
```

Six alerts are loud: an app answers with errors, the host is filling up, a backup is too old, telemetry went silent, the Kafka broker is down, and an app cannot be reached from outside. Every other alert is quiet. [Platform's record 0038](https://github.com/zigordev/platform/blob/main/docs/adr/0038-every-alert-reaches-the-owners-phone-and-six-sound-through-silent-mode.md) says why. Two warnings come from outside Grafana, by email only: AWS's budget alarm, as "Spending is unusual", and GitHub's email about a failed run on `main`, as "A deploy failed".

Grafana Cloud also checks each live product's `/health` from outside, from Frankfurt and from London, every 5 minutes. A check fails when the product does not answer, and also when another app answers at its address, as [platform's record 0041](https://github.com/zigordev/platform/blob/main/docs/adr/0041-the-outside-check-fails-when-another-app-answers-a-products-address.md) says. "An app cannot be reached from outside" fires when the latest check has failed from every place for 5 minutes.

The dashboard Measures shows the ten targets. Two of them read the platform's numbers live: the worst data loss of the last 7 days, and the age of the last restore test. Seven show their last measurement, under the date it was taken. One, a new product from the template within an hour, waits for CV, the first product made after the platform is finished. Green means a target holds, and red means it does not.

The drills ran on the notifications service, because it has a real database in production. Each one passed on 2026-12-11:

| Drill                                                     | Its page                                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| A test alert reaches the owner's phone                    | [Phone alerts](https://github.com/zigordev/platform/blob/main/docs/runbooks/phone-alerts.md)               |
| A failed deploy rolls back by itself                      | [Rollbacks](https://github.com/zigordev/platform/blob/main/docs/runbooks/rollback.md)                      |
| A secret is replaced, and its service takes the new value | [Secret rotation](https://github.com/zigordev/platform/blob/main/docs/runbooks/secret-rotation.md)         |
| A product's database is brought back from a dump          | [Restore from backup](https://github.com/zigordev/platform/blob/main/docs/runbooks/restore-from-backup.md) |

## How to use it, with one worked example

When an alert reaches the phone, open it. Every alert names the app, links its runbook, and opens the dashboard panel that shows the problem. Follow the runbook's three parts in order: what it means, how to check, how to fix. A drill's page is followed the same way when its repair is needed for real.

To see each capability work, alerts included, the owner's account has the lab in the playground, at `/lab`. [The playground's user manual](https://github.com/zigordev/playground/blob/main/docs/user-manual.md) lists its cards, and each card says where its result shows.

The worked example takes a target again. On 2026-12-15 the dashboard still showed a merge reaching production in 13.6 minutes, the reading of 2026-12-10:

1. Run the command under "1. Merge to production" in [Measure the ten targets](https://github.com/zigordev/platform/blob/main/docs/measures.md), with `playground` as the product. It printed `20 deploys, median 562 s, 13 under 600 s`.
2. In `platform`, set the target's `value` to `562` and its `on` to `2026-12-15` in `observability/src/measures.ts`, and write the new numbers into its `how`.
3. Open the pull request with a title that starts with `fix(observability)`, because a change to the dashboards has to release `@zigordev/stack`, which carries them to the laptops. It was [platform#155](https://github.com/zigordev/platform/pull/155).
4. After the merge, the owner approves the push to Grafana Cloud in the run, in the environment `infrastructure`. The panel then shows 9.4 minutes, in green.

## How to check that it works, and what to do when it does not

- Tests in `platform` hold the parts together. `observability/src/alerts.test.ts` fails when an alert has no runbook, or opens a panel that does not exist. `observability/src/measures.test.ts` holds every target to its panel. `test/catalog.test.ts` fails when a shared service, a product, a unit of the host or a stack in `infra/` is missing from the catalog.
- The way to the phone is checked by its drill: in Grafana Cloud, the button "Test" of each contact point sends a loud and a quiet push, which arrive within seconds. [Phone alerts](https://github.com/zigordev/platform/blob/main/docs/runbooks/phone-alerts.md) says how, and what to check when nothing arrives.
- The alerting watches itself. "Telemetry went silent" fires when the agent stops reporting, and "Container logs stopped" when the heartbeat's lines stop reaching the logs, so a silent platform is not taken for a healthy one.
- A target that turns red says what to do in its own section of [Measure the ten targets](https://github.com/zigordev/platform/blob/main/docs/measures.md).
