# 0108. A product's emails wear its colours and show its logo

- Status: accepted
- Date: 2026-12-31
- Supersedes: none

## Context

The pages of a product wear its own colours, as [record 0058](0058-each-product-wears-its-own-colours.md) says, and show its logo, as [record 0082](0082-every-app-shows-its-products-logo-made-from-one-shape.md) says. Its emails did neither: all of them had the template's lavender button and no logo. Record 0058 left that for the first product that sends emails of its own. Gpool is that product since 2026-12-29.

The four emails of sign-in are the same for every product. `@zigordev/email` ships them already rendered, because React Email is too heavy for a running service, as [record 0047](0047-emails-are-rendered-at-build-and-filled-in-at-send.md) says. So one saved message has to learn, when it is sent, whose colours it wears.

## Decision

- **An email learns its product from the API's `src/product.ts`,** which holds the product's technical name and the name that people read. A product's own message hands it to `EmailLayout`. The four of sign-in take it at the send, with the address of the site from `AUTH_URL`.
- **It wears that product's colours,** the light ones of `@zigordev/tokens`. A name that the tokens do not know wears the template's, as on the web.
- **The four stay one saved copy for everybody,** with a place for each colour. The send fills the colours in as it fills in the link.
- **The header stands above the card:** the logo at 48 pixels, and the product's name beside it, as in the app's top bar. The owner chose it on 2026-12-31 from three drawings. The picture is `/logo/email.png` on the product's own site. The name is text, so it shows while a mail app blocks pictures.
- **Nothing changes by itself.** A call that gives only the name that people read, as before, sends the same email as before, to the byte. Emails keep their one look, the light one.

## Consequences

- **Easier:** a product made from the template has its colours and its logo in its emails from the first day, with no edit by hand.
- **Harder:** new colours in the tokens take one more command, `pnpm --dir packages/email run generate`. A test fails until it has run.
- **The logo's address stays for good.** An email holds only the address, so the mail app asks the site for the logo when somebody opens it, also years later. So `/logo/email.png` never moves. It is the same address in every email, so a request for it does not say who opened one.
- **Not everybody sees the logo.** [Gmail shows pictures](https://support.google.com/mail/answer/145919) by default, and [the classic Outlook on Windows blocks them](https://support.microsoft.com/en-us/office/block-or-unblock-automatic-picture-downloads-in-email-messages-15e08854-6808-49b1-9a0a-50b81f2d617a) until the person allows them. The name and the colours are there either way.
- **Elsewhere:** Gpool and the CV change in pull requests of their own, once they have the release.

## Alternatives considered

None of them costs money.

- **A rendered copy for each product.** It needs no places for colours. But each product adds 90 kB of HTML that nobody reads in a review. The weight on a running service, measured on 2026-12-31 as the median of five starts, is small either way:

  | What the package holds             | File   | Memory | Time to load |
  | ---------------------------------- | ------ | ------ | ------------ |
  | One copy, with places for colours  | 92 kB  | 0.3 MB | 1.5 ms       |
  | A copy for each of today's 4 looks | 361 kB | 1.1 MB | 2.1 ms       |
  | A copy for each of 10 looks        | 903 kB | 1.9 MB | 4.7 ms       |

- **Each product renders the four itself,** as it renders its own messages. Then a change of one sentence takes a pull request in every product, and every product needs React Email, a script and a test for it.
- **The logo inside the email.** Written into the HTML, it needs no address, but Gmail does not show it, nor does Outlook 2016 on Windows, as [Can I email](https://www.caniemail.com/features/image-base64/) found. As an attachment, the notifications service would have to carry files.
- **The logo alone in the middle,** as above the card of the sign-in pages. It is the calmest, but the name is missing at the top, and while pictures are blocked little is left.
- **The logo and the name inside the card.** Then everything is one block, but it pushes the message and its button down, and the name competes with the title.
