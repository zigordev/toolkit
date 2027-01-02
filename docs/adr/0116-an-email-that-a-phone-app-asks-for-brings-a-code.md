# 0116. An email that a phone app asks for brings a code

- Status: proposed
- Date: 2027-01-02
- Supersedes: the part of [0112](0112-a-phone-app-starts-with-a-picture-and-signs-people-up-itself.md) that sends a person from the phone app to a web page, through the link in an email

## Context

Three emails of sign-in carry a link: the one that confirms an address, the one for a new password, and the one that confirms the deletion of an account. The link opens a web page. Somebody who started in the phone app leaves it for that page, finds the way back alone, and then signs in again.

On 2026-12-15 the owner chose codes by email for Co-Live, a product for phones alone: the three steps stay inside the app. An account also has to go inside the app, by Apple's guideline 5.1.1 (v). Record 0112 named what was missing: new work in the API's sign-in, new emails, and a guard against guessing.

The guard is the hard part, because six digits have only a million values. NIST, the American standards institute, sets the frame in [SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html), read on 2027-01-02: six digits at least, 24 hours at most for a code that travels by email, and a limit on wrong tries of 100 in a row at most.

## Decision

- **Who asks decides.** An email that the phone app asked for brings a code of six digits. An email that a web page asked for brings the link, as before.
- **A code stands for the link.** The app hands it in and gets the token that the link would have carried, and goes on with the routes that the web uses. So every effect, event and check still exists once.
- **A code works once, for one hour,** for one address and one purpose. Another email within an hour of the first brings the same code, and its hour starts again, so whichever email a person opens is right. After that comes a new code, so none is good for more than two hours.
- **A code for a new address counts only with the password of the account.** Anybody can sign up with somebody else's address. The only code in that person's mailbox is then the stranger's, and the app asks the person for a code. Without the password they would confirm an account that the stranger can open. The app still has the password from the step before, so the person types nothing more.
- **Ten wrong codes in 24 hours end it,** for that address and purpose, over all its codes and from all phones together. Then the right code is refused too, and the next email brings the link, which nobody can guess. A right code in between changes nothing in the count. Somebody who guesses all day on one account has a chance of 1 in 100,000.
- **Nobody learns from an answer whether an address has an account,** unless they have a right code for it. A code for a deletion counts only from the person who is signed in to that account.
- **The code stands in the text and the preview of an email, never in its subject.** The notifications service deletes an email's text after 30 days, and keeps its subject.

## Consequences

- **Easier:** a person makes an account, replaces a password and deletes the account without leaving the app. An API has the codes as soon as it names its app's scheme, with no table, migration or setting of their own.
- An API whose `sendEmail` does not know the codes yet goes on sending the link, so an update breaks nothing.
- **Harder:** the codes are our own part of sign-in, on Better Auth's public functions, and their tests run against a real database with every update.
- Somebody can use up another person's ten tries on purpose. That person loses the code for a day, and keeps the link. So a product for phones alone still serves the web pages behind the three links.
- Somebody who guesses on a thousand accounts, every day and up to the limit, finds one code in about a hundred days. Each of those people gets an email every day that they did not ask for, and the counter of the codes shows ten thousand wrong ones a day.
- A phone app from before this change has no field for a code. No product has an app in a store yet. One that has puts the field into its app first, and lets its API send the codes once people have that version.
- A code can be read on a locked phone that shows previews, as with every other service that sends codes.
- **Elsewhere:** the template's API and its phone app take the codes in the next change, and every new product gets them from there.

## Alternatives considered

- **Better Auth's own plugin for codes by email,** which the plan for Co-Live named. It is ready made and free. With it, a code alone signs somebody in to an account whose address was confirmed long ago, without the password and without the second step. It counts the wrong tries of each code, and the next code starts at zero, so nothing limits the tries on one account. It has nothing for a deletion.
- **A link that opens the app.** Nobody types anything. It works only when the email is opened on the phone that has the app. On an iPhone it also needs Apple's account, for $99 a year. It can come later, beside the code.
- **Ten wrong codes, and then nothing until the next day.** Simpler, but a stranger who guesses wrong on purpose keeps a person out of their own account.
- **A longer code, with letters.** It is harder to guess, and also harder to read and to type. With the limit on wrong tries, six digits are enough.
