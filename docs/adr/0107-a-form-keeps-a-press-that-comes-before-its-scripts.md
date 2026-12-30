# 0107. A form keeps a press that comes before its scripts

- Status: accepted
- Date: 2026-12-30
- Supersedes: none

## Context

A page shows its form before its scripts have arrived. Until they run, the browser sends a form by itself when somebody presses its button. The forms of the template named no method, so the browser wrote every field into the page's address, the password on the sign-in page too. The address stays in the browser's history, and the proxies in front of the app can read it. The press was lost as well: the page opened again, empty, and did not say why.

Every product starts as a copy of these forms. On 2026-12-30, on a first visit to the template's sign-in page, the button showed this long before it worked, as the median of five visits in Chromium:

| Connection | Seconds |
| ---------- | ------- |
| Not slowed | 0.16    |
| Fast 4G    | 0.56    |
| Slow 4G    | 3.11    |
| 3G         | 11.09   |

The CV's contact form had the same fault, and has kept the press since that day. The owner was then asked about the template's forms, with four ways and what speaks for and against each. They chose, in their words: "Keep the press".

## Decision

- A form that the server draws hands its `action` to `useEarlyPress`, in the web app's `src/lib/early-press.client.ts`, beside its own `onSubmit`. React holds a press that comes before the scripts. When they run, the form sends itself one time, with what its fields held at the last press, through the same code as any other press.
- A form that only shows once the scripts run carries `method="post"`. A search carries `method="get"`, because its words belong in the address.
- `src/app/forms.test.ts` fails on a form that does none of these. The page check presses the button of every form twice before the scripts arrive, in both languages, and expects one request with everything that was typed, and nothing of it in the address.

## Consequences

- **Easier:** a person types once and presses once, however slow the connection is, and no password reaches the address. A new product has it from its first day.
- **Harder:** nothing shows while the press waits. What a person types after the last press, and before the scripts arrive, is lost, because the fields go back to what they held at that press. When the scripts never arrive, nothing is sent, and the text stays in the fields.
- **React does not promise it.** [Its documentation](https://react.dev/reference/react-dom/components/form) says that a form with a function of the page needs its scripts before it can submit, and not that it keeps an earlier press. The page check fails when a new version of React stops doing so.
- **Only forms keep a press.** A button outside a form, such as Google's or the passkey's on the sign-in page, still does nothing until the scripts run.
- **Elsewhere:** the CV's form does the same with code of its own. Gpool's forms came from the template before this decision, and have to take it over.

## Alternatives considered

None of them costs money.

- **Forms that work without any scripts,** each with an address on the server that takes it. It is the way of a large company and the sturdiest, because the form works even when the scripts never arrive. But each form of each product needs server code of its own, and Google and passkeys need scripts anyway.
- **A grey button until the page is ready.** It is simple, and nobody presses too early. But everyone sees it on every visit, and it stays grey when the scripts never arrive.
- **`method="post"` alone.** It keeps the address clean, and there is nothing more to build. But the press is still lost, and the page opens again, empty, without a word.
