# 0109. The image of an API leaves out optional packages

- Status: accepted
- Date: 2026-12-31
- Supersedes: none

## Context

Every deploy downloads a product's images to the one server, and its disk holds the images of all products. It has filled up before. An API with sign-in shipped the whole of Next.js and React, which it never loads. On Gpool, the first product with such an API, the image had 195 MB as stored and sent on 2026-12-31, and 926 MB on the disk. The images of the CV's API and of notifications, which have no sign-in, had 439 and 408 MB on the disk that day.

The cause is how pnpm ties optional peers, which are packages that a library can use and does not bring. Better Auth names Next.js, React, `drizzle-kit` and Vitest that way. The API and the web app share one lockfile, and the web app brings Next.js into it. So pnpm ties that Next.js to the API's Better Auth too, and `pnpm deploy --prod` copies it into the image.

toolkit did not see it. The packages are linked in the template, and the template's own image never held Next.js.

## Decision

- The `Dockerfile` of an API runs `pnpm deploy --prod --no-optional`. The one of a web app does not, because Next.js brings its compiler as an optional package.
- `zigordev contract` finds promise 1 broken when an image holds Next.js and no pages built with it.

## Consequences

- **Easier:** Gpool's API image has 89 MB as stored and sent, and 423 MB on the disk. With it, Gpool kept every promise of the contract, ran its migrations, passed its journeys in the browser, with sign-up and sign-in, and sent its emails' requests over Kafka.
- **Harder:** the option leaves out every optional package, also one that an API would want. Today there are three, and none is missed. `@node-rs/crc32` counts the checksum of a Kafka message in native code. Without it the client counts in WebAssembly, which takes 0.6 millionths of a second for 1 KB instead of 0.2. `protobufjs` reads Protobuf, which our events do not use. If they ever do, the client finds the older version that OpenTelemetry brings, which is not the one it asks for. `pg-cloudflare` is for Cloudflare's servers.
- **What to watch:** a library that brings its native part as an optional package, such as sharp, fails in the image as soon as it is loaded. One that can do without that part gets slower and says nothing. An API that needs such a package takes pnpm's setting below in place of the option.
- **Elsewhere:** Gpool gets the option in a pull request of its own. It has to be there before Gpool takes the release with the new check, or its Contract job turns red. The CV and notifications hold no Next.js and need nothing.

## Alternatives considered

None of them costs money. Each one was tried on Gpool.

- **pnpm's setting [`projectScopedOptionalPeers`](https://pnpm.io/settings/peer-dependencies).** With it, an app gets an optional peer only when its own dependencies bring it. The API's image came out at 429 MB on the disk, with the three packages above. But the setting changes the packages of the whole repo, and not only the image. Vitest came in four copies, and 23 of Gpool's 107 test files failed until two test settings changed. In toolkit itself, the type check fails with it. So a product would stand on other packages than toolkit, whose tests would not see what breaks there. [pnpm 13 makes this rule the only one](https://github.com/pnpm/pnpm/pull/18670). The move to pnpm 13 has to solve both, and then the option can go.
- **A package of its own for the Next.js part of `@zigordev/auth`.** With those peers taken away, the API kept all of its 294 packages, because Better Auth names Next.js and React itself.
- **`autoInstallPeers: false`.** It changed nothing.
