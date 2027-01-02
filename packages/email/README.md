# @zigordev/email

The emails of the platform's apps: messages built with React Email on the design tokens, rendered into finished HTML and plain text when the app builds, and filled in with their values when the app sends them. Each email wears its product's colours and shows its logo. Every message exists in English and Spanish.

## What it is

Two entries, for two moments:

| Entry                   | When it runs        | What it holds                                                                                                                                                                                    |
| ----------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@zigordev/email/build` | When the app builds | `EmailLayout`, `EmailHeading`, `EmailText`, `EmailButton`, `EmailCode` and `EmailFooter` on the tokens, `theme` with the template's look, `themeOf(name)` with a product's, and `renderTemplate` |
| `@zigordev/email`       | When the app sends  | `fillEmail(template, values)`, and the standard messages of sign-in, ready to fill                                                                                                               |

A template is a subject, the HTML and the plain text of one message in one language, with places to fill written as `{{name}}`. React Email is a library that writes emails as React components and turns them into the old-fashioned HTML that mail clients read.

![Three emails on a phone: one in the template's lavender and two in gpool's mint, each with the logo and the name above a card that holds a title, a text and one button](../../docs/handbook/images/product-look-emails.png)

The first two are the same email of sign-in, in the template's colours and in gpool's. The third is gpool's own.

## Why we have it

Every product sends email, starting with the message that confirms an address at sign-up. Each message has to look like its product, read well in every mail client, and exist in both languages. Without the package, each product would write its own HTML for mail clients, and each would get a different part of it wrong.

[Record 0047](../../docs/adr/0047-emails-are-rendered-at-build-and-filled-in-at-send.md) explains the two moments. React Email costs a running service about 46 MB of memory and 176 ms to load, measured on 2026-11-25, and an API container has 256 MB. So React Email runs only when an app builds, and the running service fills in strings.

## How it works here

```mermaid
flowchart LR
  components["Components on the tokens"] --> render["renderTemplate, when the app builds"]
  render --> saved["src/generated: HTML, text and subject, with {{places}}"]
  saved --> fill["fillEmail, when the app sends"]
  fill --> email["The finished email, handed to the notifications service"]
```

- **The theme.** The emails wear the light mode of the tokens: the page, the raised card, the text, the button and the 4 px and 6 px corners. Many mail clients read colours only as hexadecimal, so Lightning CSS turns each colour of the tokens into that form, into `src/generated/theme.ts`, for the template and for each product.
- **The colours.** An email that is told its product wears that product's colours, as its pages do. A name that the tokens do not know keeps the template's. The standard messages are saved once for everybody, with a place for each colour, such as `{{colors.accent}}`, and the send fills in the right ones, as [record 0108](../../docs/adr/0108-a-products-emails-wear-its-colours-and-show-its-logo.md) says. A product's own message gets its colours when it is rendered.
- **The header.** Above the card stand the product's logo, 48 pixels wide, and its name. The picture is `/logo/email.png` on the product's own site: [`zigordev logo`](../../docs/handbook/logos.md) makes it, and the web app serves it. Some mail apps, such as the classic Outlook on Windows, load no picture until the person allows it. The name is text, so it shows all the same, and the picture has no text of its own, because a screen reader would then say the name twice.
- **The render.** `renderTemplate(element, subject)` gives the HTML and the plain text of a message. Headings keep their case in the plain text, so a place such as `{{name}}` in a heading survives. A message whose plain text would lose a place fails to render. Only the logo's address may be missing there, because a plain text shows no picture.
- **The saved copies.** An app commits its rendered templates in `src/generated/`, and a test renders them again and fails when they differ. The package does the same for its own messages, in both languages.
- **The fill.** `fillEmail` puts each value in its places. In the HTML each value is escaped, so a name cannot add markup. A link must start with `https://` or `http://`. The value `site` is the origin of the product's site, such as `https://notes.zigordev.com`, with or without a last slash. A missing value, a value with no place, or a `site` with a path fails the send.

Nothing differs between the laptop and production: the same saved templates are filled in both.

## How to use it

The standard messages are those that sign-in sends, in English and in Spanish. The last three are for a phone app, and bring a code of six digits in place of a link, as [record 0116](../../docs/adr/0116-an-email-that-a-phone-app-asks-for-brings-a-code.md) says:

| Function                                     | The message                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| `verifyEmail({ lang, product, link })`       | Confirm your email address, to finish signing up                          |
| `resetPassword({ lang, product, link })`     | Choose a new password. The link works for one hour                        |
| `accountExists({ lang, product })`           | Someone tried to sign up with your address, which has an account. No link |
| `deleteAccount({ lang, product, link })`     | Confirm, while signed in, that the account goes for good                  |
| `verifyEmailCode({ lang, product, code })`   | Type the code in the app, to finish signing up                            |
| `resetPasswordCode({ lang, product, code })` | Type the code in the app, to choose a new password                        |
| `deleteAccountCode({ lang, product, code })` | Type the code in the app, and the account goes for good                   |

`product` says who writes: the product's technical name, which chooses the colours, the name that people read, and the site that serves the logo. In an API the two names come from its `src/product.ts`, and the site is its `AUTH_URL`. Sending a standard message takes the send entry only:

```ts
import { verifyEmail } from '@zigordev/email';
import { product } from './product.ts';

const email = verifyEmail({
  lang: 'es',
  product: { ...product, site: config.AUTH_URL },
  link: confirmationUrl,
});
await addToOutbox(tx, { topic, event: emailRequested, data: { to, ...email } });
```

The code stands large in the email and in its preview line, which a phone shows beside the subject. It is never in the subject, which the notifications service keeps after it has deleted the text.

The name that people read may also come alone, as in `product: 'Notes'`. The email then wears the template's colours and has no header.

A product's own message is a component, rendered at build. Add React Email as a dev dependency:

```bash
pnpm add @zigordev/email
pnpm add --save-dev react-email react react-dom
```

Until `html-to-text` asks for `htmlparser2` 12, a repo also needs this line under `overrides` in its `pnpm-workspace.yaml`. React Email brings `domutils` 3.2.2 through those two, with six known flaws, and the Dependencies job fails a pull request that adds it. [The overrides in force](../../docs/handbook/dependency-updates.md#the-overrides-in-force) names the flaws:

```yaml
overrides:
  htmlparser2>domutils: 4.1.2
```

No email changes with it, because `htmlparser2` calls `domutils` only to read news feeds.

```ts
import { createElement as h } from 'react';
import {
  EmailButton,
  EmailHeading,
  EmailLayout,
  EmailText,
  renderTemplate,
} from '@zigordev/email/build';
import { product } from './product.ts';

export const noteShared = {
  en: await renderTemplate(
    h(
      EmailLayout,
      { lang: 'en', product, preview: '{{name}} shared a note with you' },
      h(EmailHeading, null, '{{name}} shared a note with you'),
      h(EmailText, null, 'Open it to read it and to add your own lines.'),
      h(EmailButton, { href: '{{link}}' }, 'Open the note')
    ),
    'A note from {{name}}'
  ),
};
```

The `product` of the layout gives every part in it the product's colours, and puts the header above the card. Without it, the message wears the template's colours and has no header.

A script of the app writes such templates into its `src/generated/`, and a test compares them with a fresh render. At send time the app fills them. A message with the header also asks for `site`:

```ts
import { fillEmail } from '@zigordev/email';
import { noteShared } from './generated/emails.ts';

const email = fillEmail(noteShared[lang], { name: owner.name, link, site: config.AUTH_URL });
```

## How to check that it works

- `pnpm exec vitest run --project email` in `toolkit` renders the standard messages in English and Spanish and compares them with their saved copies, checks the colours of every product against the tokens and their contrast, and fills the templates for every product.
- When the saved copies differ after a change of React Email or of the tokens, or after a new product in the tokens, `pnpm --dir packages/email run generate` renders them again. Read the difference before you commit it.
- When a send fails with `The email needs a value for ...`, the code passes fewer values than the template has places. `placeholdersOf(template)` lists them.
- When an email shows no logo, the mail app blocks pictures, or the site does not serve the file. Open `/logo/email.png` on the site without signing in: the picture must come.
- To see a message, write its `html` to a file and open it in a browser, or send it to Mailpit on the laptop.
