# 0106. A product meets a visitor with a front page and one sign-in card

- Status: accepted
- Date: 2026-12-30
- Supersedes: the line of [0060](0060-every-app-navigates-from-one-list-of-places.md) that shows Home among the template's places

## Context

On 2026-12-30 the owner tried Gpool, the first product made from the template, on their Mac. They said that the page a signed-out visitor sees and the sign-in page do not look like a professional product, and asked whether the template should bring something for every product with sign-in. Kini, Co-Live, Mustache and the trading bot will have the same two pages.

The page at `/` was a title and two buttons, under the navigation of the app. Sign-in was a heading, two fields and three buttons in a plain column, with no logo and no card. `Hero` had been in the design system for such a page since 2026-12-18, and the template did not use it.

## Decision

The owner chose each look on 2026-12-30 from three drawings, in the colours of two products:

- **The front page** stands at `/` for somebody who is not signed in: the words beside a picture of the app, two buttons, three points and a small foot. Somebody who is signed in goes on to the app's main page.
- **One card in the middle** holds every page of the way in, under the logo and the title: sign-in, sign-up, the code of the second step, and a forgotten password. Google comes first, then the passkey, a line with "or", and the email with the password.

The rest follows from these two:

- Each kind of page has its own shell, in a route group of Next.js: `(site)`, `(sign-in)` and `(app)`. No address changes.
- The places of the app are its own pages, such as Notes and Account. Home is no longer one of them, because the logo leads to the start page, and somebody who is signed in never sees the front page.
- The picture is drawn with the app's own components and made-up content. It is no photograph of a screen.
- What a product says stands in one folder and one group of texts. The template's words about notes are one more example, which a product replaces before it goes live.

## Consequences

- **Easier:** every new product meets its visitors properly from its first day, in its own colours and with its own logo, and a better page reaches all of them from one place.
- For a visitor, the front page asks the API nothing. It is quick, and it shows while the API is down.
- **Harder:** a product has to write its words in two languages and draw its picture, and nothing fails when the app changes and the picture does not.
- The web app no longer shows the API's greeting. The start screen of the phone app still does, until that app gets a look of its own.
- A product that already exists takes the pages over in a pull request that copies them in.

## Alternatives considered

- **Sign-in in two halves:** the form on one side, and on the other a panel in the product's colour with a picture of the app. It shows more of the product, but a phone shows none of it, and of 16 well-known products looked at that day only one does it.
- **The sign-in card on a band of the product's colour:** more colour, but the band says nothing.
- **The front page centred, with a wide picture under the words:** the most common way, on 11 of 18 products looked at. On a laptop the picture starts halfway down, and its end falls below the first screen.
- **The front page on a panel in the product's colour:** the strongest first impression, but a second look beside the quiet one of [record 0068](0068-every-product-follows-one-look-for-its-main-content.md).
- **A photograph of a screen as the picture:** exact, but it needs a new file for each language, for light and for dark, after every change of that page.
- **Each product draws its own pages:** five times the work, and five looks.
