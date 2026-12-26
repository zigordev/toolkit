# Infrastructure

## What it is

Infrastructure is everything the products run on that is not their own code: an AWS account with one server in it, the domain on Cloudflare, the settings of every GitHub repo, and Grafana Cloud. All of it is code in the repo `platform`, and only that repo can change these four places. Every change is a pull request there, and nothing is changed by hand. Phase 3 of the build plan built most of it, and the pipeline has planned and applied it since 2026-11-23.

Eight terms come up throughout this page:

- **OpenTofu** turns that code into real things. The code says what should exist, such as a server, a DNS record or a setting of a repo. OpenTofu compares it with what exists, using its state: its own record of what it made.
- **A stack** is one folder of that code in `platform/infra/`, with its own state and its own tests. There are nine.
- **A plan** lists what OpenTofu would add, change, replace or delete to make a stack match its code. It changes nothing.
- **An apply** carries a plan out. It is the only step that changes anything, and it waits for the owner.
- **Drift** is a difference between a stack's code and what really exists, such as a setting changed by hand.
- **Parameter Store** is AWS's store of named values. Every secret of production lives there, encrypted, under a name such as `/platform/CLOUDFLARE_API_TOKEN`, and nothing else holds a copy. It also keeps the record of each deployed version.
- **The host** is the one server in AWS. It runs every product and the shared services.
- **The tunnel** is a connection that the host opens outward to Cloudflare. Visitors reach the host through it, so the host opens no port to the internet.

| Place                       | What lives there                                                                                                                         | Stacks                                                                              | Cost a month                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| AWS, in Ireland (eu-west-1) | The host, the state of every stack, Parameter Store, the backups, the deploy commands, Amazon SES for email, and GitHub's sign-in to AWS | `bootstrap`, `host`, `deploy`, `backups` and `email`                                | About $37 to $38: the host about $34, the rest about $3 |
| Cloudflare                  | The domain `zigordev.com`: its records, its HTTPS settings and the tunnel                                                                | `cloudflare`                                                                        | Nothing, on the free plan                               |
| GitHub                      | The settings of every repo, and the gate in front of every apply                                                                         | `github`, and `bootstrap` for that gate                                             | Nothing, for public repos                               |
| Grafana Cloud               | The stores of metrics, logs and traces, the dashboards and alerts, the outside checks, and IRM, which pages the owner's phone            | `grafana-cloud` and `grafana`. The dashboards and alerts come from `observability/` | Nothing, on the free tier                               |

Everything in AWS sits in eu-west-1 but the daily spending check, which AWS keeps in us-east-1. The costs are AWS's own prices, read on 2026-11-26. The domain's registration is not in the code. [Toolkit's record 0001](../adr/0001-production-runs-on-aws-sized-small.md) chose AWS, sized small, and [What runs where](https://github.com/zigordev/platform/blob/main/docs/catalog.md) lists every piece of each place.

## Why we have it, and what we would lose without it

- Without the code, a setting lives only where someone clicked it. On the platform before this one, removed by 2026-11-21, GitHub's sign-in to AWS was made by hand, and the budget alarm never existed.
- Without the plan, a change would show what it does only once it is done. The plan shows it first, down to the words "must be replaced" when a change rebuilds the host.
- Without the owner's approval, a mistake in a merged change would reach AWS at once. An apply may change anything in the account, so the approval is the one control, and each approval shows the plan that will run. [Record 0006](https://github.com/zigordev/platform/blob/main/docs/adr/0006-the-apply-role-is-an-administrator-behind-the-owners-approval.md) says why.
- Without the drift check, a change made by hand would stay unseen.
- Without a host built from code, a broken host could not just be thrown away. The target is a host rebuilt from nothing, with every app running, within 1 hour.
- Without the tunnel, the host would face the internet, with open ports and certificates to renew. Now a port scan of it finds nothing, as [toolkit's record 0013](../adr/0013-cloudflare-tunnel-into-traefik.md) and [platform's record 0011](https://github.com/zigordev/platform/blob/main/docs/adr/0011-the-only-way-into-the-host-is-aws-systems-manager.md) say.
- Without one list of products, each place would keep its own. Now one entry in `infra/products.json` gives a product its address, its deploy command and its outside check.

## How it works here, on the laptop and in production

### The nine stacks

Each stack is a folder in `platform/infra/`. The script `infra/run.sh` finds every one by itself, and plans them, checks them for drift or applies them, the same way each time.

Every stack keeps its state in the bucket `zigordev-platform-opentofu-state`, so each one signs in to AWS first. The pipeline signs in with a token that GitHub signs, so no AWS key is stored anywhere. A plan runs as the role `platform-opentofu-plan`, which may only read. An apply runs as `platform-opentofu-apply`, an administrator. A role is a set of rights in AWS that a job takes on for a short time, here one hour at most. Only a job in the GitHub environment `infrastructure` can take on the apply role. An environment is a named gate in a repo. This one lets a job through only from `main` and only after the owner approves, and no administrator can skip it. The other providers take keys that the owner stores in Parameter Store. `infra/github` signs in as a GitHub App, as [record 0008](https://github.com/zigordev/platform/blob/main/docs/adr/0008-the-pipeline-changes-github-through-one-github-app.md) says. `infra/cloudflare` signs in with the owner's Cloudflare token. `infra/grafana-cloud` signs in with the owner's Grafana token, and makes every other Grafana token from it, as [record 0016](https://github.com/zigordev/platform/blob/main/docs/adr/0016-the-code-makes-grafanas-tokens-from-the-owners-one-token.md) says.

| Stack                 | What it holds                                                                                                                                                                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `infra/bootstrap`     | What an empty AWS account needs first: the state bucket and the key that encrypts it, GitHub's sign-in to AWS, the role that plans and the role that applies, the budget alarm at $45 a month, the daily spending check, and the GitHub environment `infrastructure` |
| `infra/github`        | The settings of every repo: merging, the ruleset on `main`, the environments `release` and `production`, the security settings, the workflow token and the label `destructive-migration`                                                                             |
| `infra/host`          | The host: its own network with no inbound rule, its role, the server, the data disk, and the files under `host/root` that the server gets at its first boot                                                                                                          |
| `infra/deploy`        | One command and one role per deploy target, and the host's right to read each target's secrets and to record its version                                                                                                                                             |
| `infra/cloudflare`    | `zigordev.com`: the tunnel and its one route to Traefik on the host, one record per product, the mail policy, and the HTTPS settings                                                                                                                                 |
| `infra/email`         | Amazon SES's identity `zigordev.com`, its three DKIM records in Cloudflare, which let mail servers check that the mail comes from `zigordev.com`, and the notifications service's mail password                                                                      |
| `infra/grafana-cloud` | Grafana Cloud's tokens, made from the owner's one token and stored in Parameter Store                                                                                                                                                                                |
| `infra/grafana`       | Inside the Grafana stack: the data sources, the contact points and their policy, IRM, which pages the owner's phone, and an outside check for every live product                                                                                                     |
| `infra/backups`       | The bucket for the database dumps, with its own key and its 30-day lock, and the daily snapshot of the data disk                                                                                                                                                     |

### How a change travels

```mermaid
flowchart LR
  pr["Pull request in platform"] --> plan["Infrastructure plan: every stack, read-only"]
  plan -->|"each plan in the run's summary"| merge["Squash merge to main"]
  merge --> wait["Infrastructure apply waits in the environment infrastructure"]
  wait -->|"the owner approves"| apply["Every stack but the bootstrap is applied"]
  apply --> places["AWS, Cloudflare, GitHub and Grafana Cloud"]
  drift["Drift, every Monday at 06:17 UTC"] -.->|"plans, and fails on a difference"| places
```

- On a pull request, the job "Infrastructure plan" plans every stack and writes each plan into the run's summary, which the pull request links to. Where an id would tell a reader which account to aim at, the summary shows `<account>`, `<stack id>` or `<access key>` instead. A plan that fails turns `check` red.
- After the merge, the plan runs again on `main`. When a stack other than the bootstrap has changes, the job "Infrastructure apply" waits in the environment `infrastructure`. Once the owner approves, it applies every stack but the bootstrap. An apply locks the state while it writes it. A plan never takes that lock, so a cancelled plan leaves nothing behind, as [record 0022](https://github.com/zigordev/platform/blob/main/docs/adr/0022-plans-read-the-state-without-locking-it.md) says.
- Runs on `main` go one at a time, so a run that waits for the owner holds back the merges after it. A newer merge replaces an older run that has not started, and its plan holds both changes.
- Every Monday at 06:17 UTC, the workflow Drift plans every stack, the bootstrap included. When one differs from its code, the run fails, and GitHub emails the owner.
- The dashboards and the alert rules are TypeScript in `observability/`, not OpenTofu. The job "Observability push" sends them to Grafana Cloud after the same approval, and the drift check does not cover them. [Telemetry](telemetry.md) shows what they hold.

### The host

| Part                      | What it is                                                                                                                                                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The server                | `platform-host`, a t4g.medium with 2 Arm processors and 4 GiB of memory, on Ubuntu 26.04 LTS. It stepped up from a t4g.small when the Kafka broker arrived, as [toolkit's record 0043](../adr/0043-the-host-steps-up-to-a-t4g-medium-when-the-broker-arrives.md) says           |
| The network               | Its own, with no inbound rule, so nothing can open a connection to the host                                                                                                                                                                                                     |
| The disks                 | A system disk of 20 GB, which goes with the server, and the data disk `platform-data` of 20 GB at `/srv/data`, which holds every Docker volume and Docker's images. The data disk outlives the server, and the code refuses to delete it                                        |
| The way in, for a person  | AWS Systems Manager, which opens a shell on the host with the owner's AWS sign-in and no open port. There is no SSH server and no key, as [record 0011](https://github.com/zigordev/platform/blob/main/docs/adr/0011-the-only-way-into-the-host-is-aws-systems-manager.md) says |
| The way in, for a visitor | `cloudflared`, the tunnel's connector, which hands each request to Traefik, the ingress                                                                                                                                                                                         |

Nothing on the host is made by hand. Every file it needs sits under `host/root` in `platform`, at its path on the host. At the first boot, cloud-init, Ubuntu's first-boot tool, writes those files and runs the setup script once. A change to any of them replaces the host: the plan says "must be replaced", the data disk moves to the new server, and every product comes back by itself, as [record 0009](https://github.com/zigordev/platform/blob/main/docs/adr/0009-the-host-is-built-at-its-first-boot-and-rebuilt-on-a-change.md) says. To rebuild a broken host on purpose, a pull request raises the number in `host/root/etc/platform/generation`, as [record 0023](https://github.com/zigordev/platform/blob/main/docs/adr/0023-the-host-is-rebuilt-on-purpose-by-raising-its-generation.md) says. [Backups and recovery](backups-and-recovery.md) says what a rebuild keeps and how long it takes. Ubuntu's security updates install themselves every day, and the host restarts at 03:00 UTC when one needs it. The products reach the host through the deploy path that [Delivery](delivery.md) describes.

### The laptop and production

A product runs on the laptop without AWS, Cloudflare or Grafana Cloud. The laptop runs the same shared services in Docker, started by `pnpm local:up` in `platform` or `zigordev-stack up` in a product. What differs from production is a setting, never other code, as [toolkit's record 0002](../adr/0002-two-environments-the-laptop-and-production.md) says.

| Part                             | On the laptop                                                                                                                                                                    | In production                                                                                   |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| An address                       | `http://<product>.localhost`, straight to Traefik                                                                                                                                | `https://<product>.zigordev.com`, through Cloudflare and the tunnel to the same Traefik         |
| Telemetry, dashboards and alerts | The local Grafana at `http://grafana.localhost`, which pages nobody                                                                                                              | Grafana Cloud, which pages the owner's phone                                                    |
| Secrets                          | Throwaway values that start with `local-only`, committed, as [Secrets](secrets.md) says                                                                                          | Parameter Store, as [toolkit's record 0018](../adr/0018-secrets-in-aws-parameter-store.md) says |
| The infrastructure code          | `pnpm lint:infra` checks its format and runs tflint, a linter for it, and `pnpm test:infra` runs the stacks' tests against stand-ins for each provider. Neither needs an account | The pipeline plans it on every pull request, and applies it after the owner's approval          |

One stack is applied from the laptop: the bootstrap. It holds the pipeline's own sign-in and the gate that makes the pipeline wait, so the pipeline never applies it. The owner applies it with their own AWS session, the profile `platform-ops`, and their GitHub login, after a yes to its plan, which still shows on every pull request. [Record 0005](https://github.com/zigordev/platform/blob/main/docs/adr/0005-the-bootstrap-is-applied-from-the-laptop-only.md) says why, and [How it is applied](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#how-it-is-applied) holds the commands.

### What waits for the owner

Every change to AWS, Cloudflare, GitHub's settings or Grafana Cloud waits for the owner, and nothing there is changed by hand. A change made by hand anyway shows in the next drift check, and is undone or written into the code. This is what waits:

- **A yes before the work**, for a new product, a new repo, or a tool the handbook does not list. The owner also creates each new repo with their own login, because GitHub lets no app create a repo in a personal account.
- **Every apply.** The owner approves it in the environment `infrastructure`, or applies the bootstrap from the laptop.
- **Every push of the dashboards and alert rules** to Grafana Cloud, which waits in the same environment.
- **Every key the code cannot make**, such as the Cloudflare token, the tunnel's token, the GitHub App's key and the owner's Grafana token. The owner stores each in Parameter Store with a command that shows nothing, and sets the GitHub secret `AWS_ACCOUNT_ID` too. A key the code makes, such as Grafana's other tokens, arrives through an apply.
- **Every run by hand**: the drift check, a job run again, or the removal of a stale lock.

## How to use it, with one worked example

This example gives a new product its address, and nothing else, to show one change from start to end. A product that a session is about to build gets its address together with its settings, its Kafka user and its deploy target, in one change with one approval, as [A new product](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#a-new-product) says.

Say the owner has said yes to a product named `gpool`, the name that [Delivery](delivery.md) uses too. Its whole change to `infra/products.json` is one entry:

```json
"gpool": {
  "description": "The gpool product: nothing answers here before its first deploy",
  "live": false
}
```

1. On a working branch of `platform`, such as `chore/gpool-address`, add that entry, and the product's line in `docs/catalog.md`, with its name and `https://gpool.zigordev.com`. A test fails while a product of the list is missing from the catalog. Cloudflare keeps the description as the record's comment.
2. Open the pull request as a draft, titled `chore(infra): give gpool its address`. A title that starts with `chore(infra)` releases no package.
3. The job "Infrastructure plan" writes one heading per stack into the run's summary. Under `cloudflare: changes, applied after the owner approves the run on main`, the plan adds one record, `gpool.zigordev.com`: a CNAME, which points the name at the tunnel, proxied, so that Cloudflare serves it with its own certificate. Every other stack says `no changes`. The tunnel does not change, because its one route already sends every `*.zigordev.com` name to Traefik. `infra/grafana` adds no check, because the product is not live, and `infra/deploy` adds no command, because the entry names no repo.
4. The owner reads that plan. `check` also runs the stacks' tests and the test of the catalog. Once it is green and the pull request is marked ready, it merges.
5. On `main`, "Infrastructure apply" waits in the environment `infrastructure`. The owner opens the run's page, then "Review deployments", and approves. The job applies every stack but the bootstrap, and only `cloudflare` has something to do.
6. `dig +short gpool.zigordev.com` now answers with Cloudflare's addresses, and `curl -sI http://gpool.zigordev.com` with a redirect to `https://`. Until a container of gpool asks for that name in its labels, Traefik answers 404.

Later pull requests carry the product further. `"deploy": { "repo": "gpool", "repoId": <number> }` gives it its deploy command and role, once its repo is in `infra/github`, as [A new product](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#a-new-product) says. `"live": true`, with `"answeredBy": "gpool-web"`, gives it an outside check once its `/health` answers over HTTPS, as [record 0041](https://github.com/zigordev/platform/blob/main/docs/adr/0041-the-outside-check-fails-when-another-app-answers-a-products-address.md) says.

## How to check that it works, and what to do when it does not

| Try this                                                                                 | What must happen                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint:infra` and `pnpm test:infra`, in `platform` on a laptop                       | Both pass, with no AWS account. `pnpm check` runs both                                                                                                                           |
| The summary of "Infrastructure plan", on a pull request that changes nothing in `infra/` | Every stack says `no changes`                                                                                                                                                    |
| The last run of the workflow Drift, under Actions in `platform`                          | It ran on a Monday at 06:17 UTC, and passed                                                                                                                                      |
| `curl -s https://notifications.zigordev.com/health`                                      | An answer with `"service":"notifications-api"`: Cloudflare, the tunnel, Traefik and the app all work                                                                             |
| `cloud-init status --long`, in a shell on the host                                       | The first boot finished, with no error. [How to open a shell](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#how-to-open-a-shell) says how to get one |

| What you see                                                         | What it means                                                                                                     | What to do                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Infrastructure plan" is red, and AWS refused its sign-in            | The secret `AWS_ACCOUNT_ID` is missing, or a role's trust does not name the repo in GitHub's form                 | The owner sets the secret. The plan role's trust is code in the bootstrap, which the owner applies from the laptop                                                                                                                                                   |
| The plan of `cloudflare` fails with "Invalid access token"           | Cloudflare refuses the owner's token. The one made on 2026-11-24 works until 2027-11-22                           | The owner makes a new token with the same four permissions, and stores it under the same name                                                                                                                                                                        |
| "Infrastructure apply" shows "Starting job", with nothing to approve | GitHub lost the approval request, as it did on 2026-11-24 and on 2026-12-09                                       | Cancel the run. Then, with the owner's yes, re-run its apply job, `gh run rerun <run> --job <job id>`, which asked for the approval again on 2026-12-09. When GitHub cancels the re-run at once, as it did on 2026-11-25, merge the next change, whose run asks anew |
| "Error acquiring the state lock"                                     | An apply holds the lock, or a stopped one left it behind                                                          | Check under Actions that no run applies. Then, with the owner's yes, run `tofu force-unlock` from the laptop, with the id that the error names                                                                                                                       |
| The Drift run failed, and GitHub emailed the owner                   | Something was changed outside the code                                                                            | Its summary names the stack and the change. Undo the change, or write it into the code                                                                                                                                                                               |
| An address answers with Cloudflare's error 1033                      | The tunnel has no connector: `cloudflared` on the host is down, or has no token                                   | The host's logs, in Grafana, say which                                                                                                                                                                                                                               |
| The budget alarm or the spending check emails the owner              | The month's forecast or its spending passed $45, or one service's spending jumped by $5 or more against its usual | [Spending is unusual](https://github.com/zigordev/platform/blob/main/docs/runbooks/spending-is-unusual.md) says how to find the charge. The tags `managed-by` and `stack` name the stack of each resource                                                            |

[Looking after it](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#looking-after-it), in `platform`, has every other case, and [the runbooks](https://github.com/zigordev/platform/blob/main/docs/runbooks/README.md) have one page for each alert. [Operations](operations.md) says how an alert reaches the owner.
