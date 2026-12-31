# 0112. A phone app starts with a picture, and signs people up itself

- Status: accepted
- Date: 2026-12-31
- Supersedes: the part of [0065](0065-the-mobile-app-signs-in-with-better-auths-expo-client.md) that keeps sign-up on the web, and the line of [0106](0106-a-product-meets-a-visitor-with-a-front-page-and-one-sign-in-card.md) on the start screen of the phone app

## Context

On 2026-12-30 the template's web app got a front page and one card for sign-in. Its phone app still started with a title, a greeting from the API and two buttons, and its sign-in was two fields in a plain column. It also had no way to an account: a person had to make one on the web first, and had to replace a forgotten password there. Nothing in the app said so.

The next products with a phone app start from this one, so all of them would have met their people that way.

## Decision

The owner chose on 2026-12-31, the look from three drawings in the colours of two products, in light and in dark:

- **The start screen shows the app in a picture.** It is for a person who is not signed in: the logo and the name over a picture of the app, on a panel in the product's soft colour, then a title, one sentence and two wide buttons, "Create an account" and "Sign in". Somebody who is signed in goes straight to the app's main screen.
- **The fields stand straight on the page,** under the logo and the name in the header and one large title. Google comes after them, not before them as on the web, so that "Sign in" stays in view over the keyboard.
- **The app has its own screens for a new account and for a forgotten password.** The link in the email opens the web page that already exists. Then the person signs in in the app.

The words are those of the web's front page, and the picture is drawn with the app's own parts and made-up content. It is no photograph of a screen.

## Consequences

- **Easier:** somebody who only has the app can start, and one account serves the phone and the web. Every new product gets these screens in its own colours, with its own logo.
- The start screen asks the API nothing. It opens at once, and without a network. The API's greeting has no screen any more, and stays the smallest example of a flag.
- **Harder:** a product draws its picture twice, once for each app, and nothing fails when the app changes and a picture does not.
- A person leaves the app once, for the link in the email, and comes back to it by themselves.
- An app where people can create an account also has to let them delete it there, by Apple's guideline 5.1.1 (v), last changed on 2026-10-16. That has to come before a first app goes to Apple's store. Until then an account is deleted on the web.

## Alternatives considered

- **Three points on the start screen,** each with an icon, and sign-in in a card as on the web. It says more in words, but on an iPhone SE the points slide under the buttons, and the keyboard covers a part of "Sign in". None of the 18 known apps looked at that day draws a card around its fields.
- **The whole start screen in the product's colour,** with the logo in the middle and sign-in on a sheet over it. It is the strongest first impression, but it says nothing about the app, and the keyboard covers a part of "Sign in" there too.
- **The web's pages in the phone's browser** for a new account and a forgotten password. Almost nothing to build, but it looks like a website inside the app, and the person has to sign in again afterwards.
- **A code of six digits in the email,** typed into the app. Nobody leaves the app then. It needs new work in the API's sign-in, new emails and a guard against guessing. It comes with Co-Live, which has no web pages, and changes only the last step of these screens.
