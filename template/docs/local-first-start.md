# Start Template on a clean laptop

This page takes a laptop with nothing installed to Template running in containers, with its telemetry in a local Grafana. It takes about 15 minutes, most of it downloads.

In toolkit, the template is a folder of the repo, so [toolkit's own page](../../docs/local-first-start.md) comes first, and the steps below start at the third.

## What you need

| Tool                              | Why                                                                                              | How to get it            |
| --------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------ |
| A Docker engine, such as OrbStack | Runs the shared services, both apps, the job and PostgreSQL, and the tests' PostgreSQL and Kafka | Install it, and start it |
| mise                              | Installs the exact Node.js, pnpm, gitleaks and zizmor that `mise.toml` pins                      | <https://mise.jdx.dev>   |
| git and the GitHub CLI            | To clone the repo and open pull requests                                                         | `brew install git gh`    |

## Steps

1. Clone the repo and enter it:

   ```bash
   gh repo clone zigordev/template && cd template
   ```

2. Install the pinned tools, then the dependencies and the git hooks:

   ```bash
   mise trust && mise install
   ```

   ```bash
   pnpm install
   ```

3. Start the shared services and the product:

   ```bash
   pnpm local:up
   ```

   It ends when every container is healthy. Open <http://template.localhost> for the page, and <http://grafana.localhost> for the logs, traces and metrics of both apps.

   Sign-up sends an email, which lands in Mailpit at <http://mail.localhost>. That needs the API's Kafka user, its topics and its line in the notifications service, as [the emails](../README.md#what-the-broker-and-the-service-need-first) say. Until they exist, the email waits in the API's database and sign-in cannot finish.

4. Run the whole check, as the pipeline does. Docker has to run, because the API's tests start a real PostgreSQL and a real Kafka:

   ```bash
   pnpm check
   ```

   In toolkit, run it from the root of the repo.

5. Stop the product when you are done. The shared services keep running for the other products:

   ```bash
   pnpm local:down
   ```

To edit one app with hot reload beside the containers, run `pnpm dev api` or `pnpm dev web`. The [README](../README.md) explains both ways to run it, and every setting.

To run the web app's browser tests and its page check in Chromium, as the [README](../README.md#the-pages-and-their-security) says, install Chromium once, then build and run them:

```bash
pnpm exec playwright install chromium
```

```bash
pnpm build && pnpm test:browser
```

## When something does not work

| What you see                                                                    | What it means                                                  | What to do                                                                                                                                               |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install` stops at `lefthook install`                                      | The folder is not a git clone                                  | Clone it with git, as step 1 does                                                                                                                        |
| `pnpm local:up` says port 5433 is taken                                         | Another product's PostgreSQL uses the same port on this laptop | Stop that product, or change the port in `compose.local.yaml` and in the API's `.env.development`                                                        |
| The API's tests fail with "Could not find a working container runtime strategy" | Testcontainers finds no Docker socket                          | Start the Docker engine. With OrbStack, put `DOCKER_HOST="unix://$HOME/.orbstack/run/docker.sock"` before the command                                    |
| <http://template.localhost> does not answer                                     | The shared services are not running                            | Run `pnpm local:up` again. It starts them first                                                                                                          |
| The email of a sign-up never arrives                                            | The shared services do not know this product yet               | The API logs `events.relay_failed`, or `events.topic_missing`. [The emails](../README.md#what-the-broker-and-the-service-need-first) say what is missing |
