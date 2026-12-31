# What a user can do with Template

This page describes every part of Template as the people who use it see it, screen by screen and flow by flow. Its users are a visitor, a person who signs up and keeps notes, and a caller of its API with a key. Every page exists in English and in Spanish, and follows the person's light or dark setting.

Every pull request that changes what a person can see or do changes this page too, so it always describes the app as it works.

## A visitor

| Flow                   | Where                                                                            | What happens                                                                                                                                                                                                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open the front page    | <https://template.zigordev.com>, or <http://template.localhost> on the laptop    | It says what Template does, with a picture of the app and three things it is good for, and offers "Create an account" and "Sign in". The top bar shows the logo, the name, the language selector and "Sign in", and stays at the top of the screen while the page scrolls. Somebody who is signed in goes to their notes instead |
| See who made it        | The foot of the front page                                                       | "Made by zigordev" leads to the maker's site                                                                                                                                                                                                                                                                                     |
| Find the tab           | The browser's tab, a bookmark, or the home screen of a phone that saved the page | The logo marks it                                                                                                                                                                                                                                                                                                                |
| Share a page           | A page's address, pasted into a chat or a social site                            | The preview shows the logo as the page's picture, and for the front page what Template does                                                                                                                                                                                                                                      |
| Ask whether it is well | `/health` at the same address                                                    | JSON with `status`, the service's name, the `version` that runs, and the state of what it needs                                                                                                                                                                                                                                  |

## A person with an account

| Flow                         | Where                                 | What happens                                                                                                                                                                                                                                                                                  |
| ---------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign up                      | `/sign-up`                            | With Google, or with a name, an email and a password. After a password, an email to confirm the address arrives from `no-reply@zigordev.com`, in the language the browser asks for                                                                                                            |
| Confirm the address          | The button in that email              | Confirms the address, signs the person in, and opens the page they came for. Whoever signs in before that is asked to confirm first, and the email comes once more                                                                                                                            |
| Sign in                      | `/sign-in`                            | With Google, a passkey or the password. A person who turned on two-factor goes on to `/two-factor`, for the authenticator's code or a backup code. Then the page they came for opens or, when they came for none, the account page                                                            |
| Replace a forgotten password | "Forgot your password?" on `/sign-in` | `/forgot-password` asks for the email address, and an email with a link arrives from `no-reply@zigordev.com`. The link works once, for one hour, and opens `/reset-password`, which takes the new password. That signs the person out on every device, and they sign in with the new password |
| Look after the account       | `/account`                            | Add a passkey, turn on two-factor, sign out, or delete the account, which an email confirms. The account's notes go with it                                                                                                                                                                   |
| Keep notes                   | `/notes`                              | The person's own notes, newest first, under tiles that count the open and the done ones, with a search on the titles, a filter on open or done, and "Show more" for the next page                                                                                                             |
| See changes at once          | `/notes`, open in two windows         | A note written, changed or deleted in one window shows in the other within a few seconds, without a reload. A page that loads slowly, or comes back with the Back button, catches up too                                                                                                      |
| Write a note                 | `/notes/new`                          | A title and a text                                                                                                                                                                                                                                                                            |
| Change a note                | `/notes/{noteId}`                     | The same form, with the box "Done", and a delete that asks once more. Another person's note answers 404                                                                                                                                                                                       |
| Choose light or dark         | The account menu in the top bar       | System, Light or Dark, kept in the cookie `template.mode`. System follows the device's setting                                                                                                                                                                                                |
| Change the language          | The language selector in the top bar  | English or Spanish, each named in its own language. Each is a link to the same page in that language: English at `/notes`, Spanish at `/es/notes`. A link someone shares opens in its own language                                                                                            |

A person who opens a page that needs an account, such as `/notes`, is asked to sign in first. The page they came for opens afterwards, also when they sign up, confirm the address, choose a new password or give the second step's code on the way. A sign-in link that names another site, or two pages at once, opens the notes instead.

Every email shows the logo and the name of Template above its message, and wears its colours. A mail app that blocks pictures shows the name without the logo, until the person allows them.

Someone who tries to sign up with an address that already has an account gets no error on the page. The owner of the address gets an email instead, at most once in ten minutes.

The page for a forgotten password says the same for every address, so nobody learns from it who has an account. More than three requests in a minute from one place are refused for a moment. A link that was used already, or that is more than an hour old, says that it does not work and offers a new one. Somebody who always came in with Google gets a password this way too, and keeps Google. Whoever wants another password, without having forgotten theirs, signs out and does the same.

A form sent while its page is still loading waits until the page is ready, and then goes once, with what was typed when the person sent it. Until then nothing shows that it waits, and nothing of it shows in the page's address. What the person types in between is lost.

On `/notes`, "New note" sits at the end of the page's title. Before the first note, the page says that there are no notes yet where the list would be. A search or a filter that finds nothing says that no note matches, and suggests another search or all the notes.

A page that could not load says so. "Try again" on it asks for the page once more.

### On the phone app

The phone app is for iOS and Android. Until its first release it runs on the laptop's iOS simulator and Android emulator. It talks to the API, in the phone's language and its light or dark setting, and gives a person with an account their notes. An account is made on the web, and a forgotten password is replaced there.

| Flow                  | Where                                  | What happens                                                                                                                                                                    |
| --------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Find the app          | The phone's home screen                | The app's icon is the logo. On Android 13 and later, a themed home screen shows the logo in the phone's own colours                                                             |
| Open the app          | The start screen                       | While the app starts, the screen shows the logo on its colour. Then the greeting that the API returns, or a message that it does not answer, with a button that asks again      |
| Sign in               | "Your account" on the start screen     | With the email and the password. A person who turned on two-factor goes on to a screen for the authenticator's code or a backup code. The app stays signed in after a restart   |
| Keep notes            | "Your notes" on the start screen       | The person's own notes, newest first, with the search on the titles and the All, Open and Done filter. "Show more" adds the next page, and pulling the list down asks again     |
| Write a note          | "New note" in the notes                | A title and a text                                                                                                                                                              |
| Change a note         | A note in the list                     | Its title, its text and the box "Done", or a delete that the phone asks about once more                                                                                         |
| Turn on notifications | "Turn on notifications" on the account | The phone asks for permission, and the API keeps the phone, so that it can send it a notification. A build without a Firebase project says that it cannot receive notifications |
| Send a test           | "Send a test notification"             | A notification reaches each of the person's phones within a few seconds, at most once a minute. On Android its small icon is the logo                                           |
| Sign out              | "Sign out" on the account              | Signs out, forgets the person's notes on the phone, and goes back to the start screen                                                                                           |

Each screen opens with its title, as a page on the web does, under the back button. In the notes, "New note" sits at the end of the title, and each note is a card with the day it was written and a pill, Open or Done. The account shows the person's name and address under its title, then two parts: Notifications, and Leave with "Sign out". The counts of open and done notes are on the web only, for now.

The app checks that the person is still signed in when it starts, when they come back to it, and when the phone loses its network and gets it back while the app is open. If their session has ended, their account and their notes ask them to sign in again.

In "Your notes", before the first note, the list says that there are no notes yet and suggests writing the first one. A search or a filter that finds nothing says that no note matches, and suggests another search or all the notes.

## A caller of the API

A caller signs in with an API key in `Authorization: Bearer <key>`. Each key has scopes: `notes:read` to read, and `notes:write` to change. In production the keys' digests live in the secret `TEMPLATE_API_KEYS`, which the owner sets. A person who is signed in reaches the same routes with the session's cookie, and only their own notes.

| Flow                     | Request                         | Answer                                                                                                                          |
| ------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Read the greeting        | `GET /api/v1/hello`             | 200 with a message, with no key                                                                                                 |
| Read who is signed in    | `GET /api/v1/me`                | 200 with the person's id, name and email, and whether the email is confirmed. 401 without a key or a session, and 403 for a key |
| List notes               | `GET /api/v1/notes`             | 200 with a page of notes, filtered by `status` and `q`, sorted and paged                                                        |
| Write a note             | `POST /api/v1/notes`            | 201 with the note and its `Location`                                                                                            |
| Read one note            | `GET /api/v1/notes/{noteId}`    | 200 with the note, or 404                                                                                                       |
| Change a note            | `PATCH /api/v1/notes/{noteId}`  | 200 with the changed note, or 404                                                                                               |
| Delete a note            | `DELETE /api/v1/notes/{noteId}` | 204, or 404                                                                                                                     |
| Read the API's own pages | `GET /api/v1/docs`              | The OpenAPI pages, with every request and every error                                                                           |

Every error is a problem in the platform's format: `type`, `title`, `status`, `detail`, `instance`, and a stable `code` with its `params`.

## Critical paths

Sign-up with its email, sign-in, the notes and the health route are the critical paths.

- Every sign-in path runs against a real PostgreSQL and a real Kafka in `apps/template-api/src/features/account/sign-in.db.test.ts`, with a stand-in for the notifications service. It also checks that a person reaches only the notes they wrote.
- The API's routes are tested on a real PostgreSQL, and the web app's routes on their own and as the built server.
- The browser tests click through every form in Chromium, as a person would, and then open every page in English and Spanish, in light and in dark, with axe and the content security policy. They also sign in from good and odd addresses, and check which page opens. A visitor's pages have to fit a phone 320 pixels wide.
- The page check sends every form before its page has finished loading. Each goes once, with everything that was typed, and nothing of it stands in the address.
- The journey, `apps/template-web/journeys/notes.test.ts`, signs in, writes a note and signs out against the containers, and fails a page above the speed budget.
- The phone's smoke journey, in `apps/template-mobile/maestro/flows`, signs in, writes a note, restarts the app, finds the session kept, and signs out.
