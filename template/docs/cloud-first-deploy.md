# How Template reaches production

Once production has what this page lists, every green merge to `main` deploys Template to <https://template.zigordev.com>, with no manual step. This page says how, what is still missing, and how to look after it once it is live. The handbook page [Delivery](../../docs/handbook/delivery.md) explains every step in depth.

In toolkit, nothing here ever happens, because the template is never deployed. A new product gets its own copy of this page, and keeps the list below up to date.

## The path of a merge

```mermaid
flowchart LR
  merge["Merge to main"] --> check["check: the pipeline"]
  check --> publish["Publish: both images, built and attested"]
  publish --> deploy["Deploy: verified, then sent to the host"]
  deploy --> host["The host runs the new version"]
  host --> outside["https://template.zigordev.com/health names the commit"]
```

| Job     | What it does                                                                                                                                                           |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| check   | toolkit's pipeline: `pnpm check`, the title, the dependencies, the code scan, the browser tests, the journey, and the contract on both built images                    |
| Publish | Builds `ghcr.io/zigordev/template-api` and `ghcr.io/zigordev/template-web` for arm64 under the commit, and records how each was built                                  |
| Deploy  | Verifies both records, asks the host through AWS Systems Manager to run the commit, waits for `version` to be the commit from outside, and rolls back when it never is |

The workflows are toolkit's, pinned to one commit of it in `.github/workflows/ci.yml`. Renovate proposes each new version of toolkit.

On the host, the deploy reads `compose.yaml`, `compose.production.yaml` and `.env.production.example` from `main`. It starts PostgreSQL, runs the job `template-api-migrate` once, and then replaces each app with docker-rollout, which waits for the new container's health check and drains the old one.

## What production needs, once

The list is in order. Each pull request that brings a step writes its date in the last column.

| Step | What                                                                                                                                                                                                                                                                                                                                    | Who                                                  | Done    |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------- |
| 1    | Each value of `.env.production.example` in AWS Parameter Store, and the repo secret `AWS_ACCOUNT_ID`, with the commands [below](#what-the-owner-stores)                                                                                                                                                                                 | The owner, at the Mac                                | Not yet |
| 2    | One change in `platform`: the repo's settings with `check` required, the Kafka user `template-api` with its topics, and the deploy target `template` with its address and its share of the server's memory, as platform's [A new product](https://github.com/zigordev/platform/blob/main/docs/cloud-first-deploy.md#a-new-product) says | A session in `platform`. The owner approves its plan | Not yet |
| 3    | The entry of `template-api` in the `producers.json` of the notifications service, once step 2 is deployed: the service stops while a topic it should read is missing                                                                                                                                                                    | A session in `notifications`                         | Not yet |
| 4    | Both images public, after the first merge publishes them. GitHub usually makes them so, because the repo is public                                                                                                                                                                                                                      | A session looks. The owner changes a private one     | Not yet |
| 5    | The update bot at work: the issue "Dependency Dashboard" exists in this repo. Without it, the owner starts its first run by hand, as toolkit's page [Dependency updates](../../docs/handbook/dependency-updates.md) says                                                                                                                | A session looks. The owner starts the run            | Not yet |
| 6    | The examples gone, once the product's own pages exist: the words and the picture of [the front page](../README.md#the-front-page), the notes, the greeting with its flag, and the test push. Dropping their tables needs the owner's label `destructive-migration`                                                                      | A pull request here                                  | Not yet |
| 7    | [Sign-in](#sign-in-in-production) switched on, or taken out                                                                                                                                                                                                                                                                             | The owner decides. A pull request here               | Not yet |
| 8    | [The Deploy job](#the-deploy-job), when the product may be seen. Its merge is the first deploy                                                                                                                                                                                                                                          | A pull request here, which the owner lets through    | Not yet |
| 9    | The outside check that wakes the owner when the product is down: `"live": true` with `"answeredBy": "template-web"` in platform's `infra/products.json`                                                                                                                                                                                 | A session in `platform`. The owner approves its plan | Not yet |

## What the owner stores

The host reads each name of `.env.production.example` from Parameter Store under `/template/<NAME>`, and refuses to deploy while one is missing. Only the owner stores a value. Each command below makes or reads its value without showing it. `--no-cli-pager` lets AWS's command print its answer and go on. Without it, the answer may open in a reader that waits for the key `q`, and the command for the three passwords stands still after the first one.

1. Sign in to AWS, which opens the browser:

   ```bash
   aws sso login --profile platform-ops
   ```

2. Make and store the three passwords. Each is 64 random characters that stay valid inside a database address:

   ```bash
   for name in POSTGRES_PASSWORD TEMPLATE_API_DATABASE_PASSWORD KAFKA_PASSWORD; do aws ssm put-parameter --no-cli-pager --profile platform-ops --region eu-west-1 --type SecureString --name "/template/$name" --value "$(openssl rand -hex 32)"; done
   ```

   Store them once and leave them, because PostgreSQL keeps the first password it was started with. The command never replaces a value that exists. The shared services read `/template/KAFKA_PASSWORD` too, to make the Kafka user, so it has to be there before step 2 merges.

3. Store the list of the API's callers. It is JSON, and an empty list lets no caller in, while the pages work:

   ```bash
   aws ssm put-parameter --no-cli-pager --profile platform-ops --region eu-west-1 --type SecureString --name /template/TEMPLATE_API_KEYS --value '[]'
   ```

4. Give the repo the number of the AWS account, which the deploy signs in to. The command does not show it:

   ```bash
   gh secret set AWS_ACCOUNT_ID --repo zigordev/template --body "$(aws sts get-caller-identity --profile platform-ops --query Account --output text)"
   ```

This lists the names that are stored, without their values:

```bash
aws ssm get-parameters-by-path --no-cli-pager --profile platform-ops --region eu-west-1 --path /template --query 'Parameters[].Name' --output text
```

A changed secret reaches the apps with the next deploy.

## Sign-in in production

Sign-in works on the laptop, and stays off in production until the API has `AUTH_SECRET` and `AUTH_URL`. To switch it on, one pull request adds both to the API in `compose.production.yaml`, with `AUTH_URL: https://template.zigordev.com` and `AUTH_SECRET: ${TEMPLATE_API_AUTH_SECRET:-}`, and the line `TEMPLATE_API_AUTH_SECRET=` to `.env.production.example`. Before it merges, the owner stores `/template/TEMPLATE_API_AUTH_SECRET` as the passwords above, and step 3 is done, so that its emails arrive.

## The Deploy job

A new product's pipeline ends with Publish, so that nothing is public before its owner says so. When the product may be seen, this job goes to the end of `.github/workflows/ci.yml`, under the `jobs:` line that is there already, with the commit and the version that the other two calls name:

```yaml
jobs:
  deploy:
    name: Deploy
    needs: [publish]
    if: github.event_name == 'push'
    uses: zigordev/toolkit/.github/workflows/deploy.yml@<commit> # <version>
    with:
      target: template
      health-url: https://template.zigordev.com/health
    secrets:
      AWS_ACCOUNT_ID: ${{ secrets.AWS_ACCOUNT_ID }}
    permissions:
      contents: read
      id-token: write
      attestations: read
```

After the first deploy, look at four things: `version` on <https://template.zigordev.com/health> is the commit, every page answers in each language, Grafana Cloud shows the logs of `template-api` and `template-web`, and an email arrives if the product sends one.

## Looking after it

| You want to                       | Do this                                                                                                                                                                    |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Know which version runs           | Open <https://template.zigordev.com/health>. `version` is the commit                                                                                                       |
| See a deploy                      | Open the run of the merge on GitHub. Its summary names the commit, the version before it and the result                                                                    |
| Read the logs, traces and metrics | Grafana Cloud, under the services `template-api`, `template-api-migrate` and `template-web`                                                                                |
| Undo a bad version                | A version that answers wrongly from outside is rolled back by the deploy itself. To undo one that answers well, revert its pull request: the revert deploys like any merge |
| Change a secret                   | The owner stores the new value with `--overwrite`. The next deploy reads it                                                                                                |
| Run a deploy again by hand        | Only with the owner's yes                                                                                                                                                  |
