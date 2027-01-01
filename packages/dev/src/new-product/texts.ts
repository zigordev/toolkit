import { addressesIn, type FirstLanguage, languageName } from './language.ts';
import type { Names } from './names.ts';
import type { Pin } from './root.ts';

export interface Product {
  readonly names: Names;
  readonly description: string;
  readonly port: number;
  readonly phone: boolean;
  readonly firstLanguage: FirstLanguage;
  readonly date: string;
  readonly from: Pin;
}

const toolkit = 'https://github.com/zigordev/toolkit';
const handbook = `${toolkit}/blob/main/docs/handbook`;

export function recordOf({ names }: Product): string {
  return `0001-${names.name}-starts-from-the-product-template.md`;
}

export function readmeTop(product: Product): string {
  const { names, description, date, from } = product;
  return `# ${names.shown}

${description}.

It was made on ${date} as a copy of [toolkit](${toolkit})'s product template at v${from.release}, as [record 0001](docs/adr/${recordOf(product)}) says. Until its own pages replace them, it shows the template's examples under its own name, such as the notes.

`;
}

export function recordsIndex(product: Product): string {
  const { names, date } = product;
  return `# Decision records

Each significant decision about this repo gets one short record: the context, the decision, its consequences and the alternatives that were not taken. A record is written for a reader who was not there.

The records are numbered from 0001. An accepted record is never edited: a new record supersedes it by naming it, and this index then marks the old one as superseded.

The decisions that shape the whole platform are not here. They are recorded once, [in toolkit](${toolkit}/blob/main/docs/adr/README.md). A record here that follows from one there names it and does not repeat it.

To add one, use the \`write-decision-record\` skill, or copy [its template](../../.claude/skills/write-decision-record/template.md) to \`NNNN-short-title.md\` with the next free number, and add a row here in the same pull request.

| # | Decision | Date | Status |
| --- | --- | --- | --- |
| [0001](${recordOf(product)}) | ${names.shown} starts from the product template | ${date} | accepted |
`;
}

export function firstRecord(product: Product): string {
  const { names, description, port, phone, firstLanguage, date, from } = product;
  const { name, shown } = names;
  const apps = phone
    ? 'It takes the API, the web app and the phone app.'
    : 'It takes the API and the web app, and leaves out the phone app. The API keeps its routes for phones, which nothing calls, so that a phone app can come later without a change to the API.';
  const alternatives = phone
    ? ''
    : '- **Take the phone app too.** Its screen tests, its Expo updates and its builds would run on every pull request, for an app that nobody plans yet.\n';
  return `# 0001. ${shown} starts from the product template

- Status: accepted
- Date: ${date}
- Supersedes: none

## Context

${shown} is a new product of the zigordev platform. ${description}. Every product starts as a copy of toolkit's product template at one release, so that all of them have the same shape from their first day, as toolkit's handbook page [New products](${handbook}/new-products.md) says.

## Decision

- ${shown} is the public repo \`zigordev/${name}\`, made on ${date} by \`zigordev new-product\` from the template at v${from.release}, toolkit's commit ${from.commit.slice(0, 7)}.
- ${apps}
- ${languageName[firstLanguage]} is its first language: ${addressesIn(firstLanguage)}. Toolkit's [record 0115](${toolkit}/blob/main/docs/adr/0115-a-product-chooses-its-first-language.md) says what follows from that.
- Its PostgreSQL listens on \`127.0.0.1:${port}\` on the laptop, a port that no other product uses.
- Its pipeline has no Deploy job until ${shown} may be seen, as [How ${shown} reaches production](../cloud-first-deploy.md) says.

## Consequences

- It starts with what every product gets: the design system, both languages, sign-in, telemetry, the pipeline, the contract and the user manual.
- Until its own pages replace them, it shows the template's examples under its own name: the front page, the notes, the greeting and the test push.
- New versions of the packages arrive through Renovate. A new part of the template itself does not arrive by itself: it comes in a pull request that copies it in.

## Alternatives considered

- **Start from an empty repo.** Every choice and every safeguard of the platform would be made again by hand, and each product would answer them in its own way.
${alternatives}`;
}

export function claudeFile(product: Product): string {
  const { names, description, port, phone, firstLanguage, date, from } = product;
  const { name, shown } = names;
  const phoneCommands = phone
    ? `- \`pnpm --dir apps/${name}-mobile run ios\`, or \`run android\`, builds the phone app and opens it on this Mac's simulator or emulator. \`run test:screens\` walks its screens with Maestro.\n`
    : '';
  const noPhone = phone
    ? ''
    : `- ${shown} has no phone app, as record 0001 says. The API keeps its routes for phones, so that one can come later without a change to it.\n`;
  return `# ${name}

${shown} is a product of the zigordev platform. ${description}. It is an API on its own PostgreSQL and a web app${phone ? ', with a phone app' : ''}, made on ${date} from toolkit's product template at v${from.release}. Until its own pages replace them, it shows the template's examples under its own name, and it is not deployed yet. [Record 0001](docs/adr/${recordOf(product)}) says why it starts this way, and [How ${shown} reaches production](docs/cloud-first-deploy.md) what is missing until it is live. The table at the top of the [README](README.md) says where everything lives. The core rules in \`.claude/rules/core.md\` apply here as everywhere.

## Commands

- \`pnpm install\` installs the dependencies and the git hooks.
- \`pnpm check\` runs what CI runs: lint, build, type check, and tests with coverage. Docker has to run, because the API's tests start a real PostgreSQL and a real Kafka. With OrbStack, put \`DOCKER_HOST="unix://$HOME/.orbstack/run/docker.sock"\` before the command.
- \`pnpm check:quick\` runs the same without coverage and without the tests that need a container. The push hook runs it.
- \`pnpm local:up\` starts the shared services and the product in containers, at \`http://${name}.localhost\`. \`pnpm local:down\` stops the product only.
- \`pnpm dev api\` or \`pnpm dev web\` runs that one app on this Mac with hot reload, beside the containers.
- \`pnpm check:contract\` builds both images and holds them, and the compose files, to the platform contract.
- \`pnpm build && pnpm test:browser\` runs the web app's browser tests, which cover every \`*.client.tsx\` against the floor, and then the page check, which opens every page in Chromium in both languages and both colour schemes, with axe.
- \`pnpm test:journeys\` walks the web app's journey in Chromium against the containers that \`pnpm local:up\` starts.
${phoneCommands}- \`pnpm --dir apps/${name}-api run db:generate --name <change>\` writes the SQL of a change to the API's schema. \`run openapi\` rewrites its \`openapi.json\`, and \`pnpm --dir packages/${name}-api-client run generate\` the client's types from it.
- \`pnpm exec zigordev logo\` writes every size of the logo again after a change to \`logo/mark.svg\`.
- \`pnpm exec zigordev check\` runs the rules a machine can check, and \`pnpm exec zigordev sync\` copies the shared files again.

## Rules of this repo

${noPhone}- The repo keeps the template's shape. A change that the template should have too goes to toolkit first.
- Once the Deploy job exists, a merge to \`main\` deploys. A change that should not be live yet ships behind a flag with a removal date.
- A new secret is a new line \`NAME=\` in \`.env.production.example\` and a line on the page [How ${shown} reaches production](docs/cloud-first-deploy.md). Its value is the owner's to store in Parameter Store before the merge that needs it.
- The PostgreSQL of this product listens on \`127.0.0.1:${port}\` on the laptop. No other product uses that port.
- Browser monitoring sends from every page to \`/rum\`. A new interaction joins \`apps/${name}-web/src/lib/interactions.ts\` in the pull request that records it.
- A write that changes what a page shows sends its notice through \`notifyChange\` of \`@zigordev/live\`, inside the same transaction, as the notes repository does. The page that shows it takes the time before its first read and hands it to its live component as \`drawnAt\`, as the notes pages do.
- ${languageName[firstLanguage]} is the first language: ${addressesIn(firstLanguage)}. The order of \`locales\` in \`apps/${name}-web/src/i18n/locales.ts\` decides it, and tests hold the code to that list. The README, the user manual and this file say it in words, which no test reads.
- A text of the web app changes in every file of \`apps/${name}-web/messages/\` together. A commit that changes only files in a \`messages/\` folder may come from Fink, the translators' editor, and keeps its translator as author.
- A shared file is changed in toolkit, never here. \`pnpm check\` fails while a copy differs.
`;
}
