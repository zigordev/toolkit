# 0117. The bar at the bottom of a phone goes while its keyboard is open

- Status: accepted
- Date: 2027-01-02
- Supersedes: none

## Context

On a phone, `AppShell` keeps the app's main places in a bar at the bottom of the screen. A phone's on-screen keyboard does not make a page shorter. It covers the lower part, and the browser moves the part that stays in sight. So the bar ended up above the keyboard as soon as somebody scrolled or went to a lower field, over the form that they were filling in. On an iPhone 16e it took 67 of the 380 px that the keyboard leaves. It was found in the forms of Gpool on 2027-01-01.

No browser says "the keyboard is open" in a way that holds everywhere: Chromium has an API for it, and Safari has none. What changes everywhere is the height in sight, `visualViewport.height`. Simulated phones with their real keyboards reported this on 2027-01-02, in CSS pixels:

| Browser                             | In sight at rest | The keyboard takes                     | The browser's own bars take |
| ----------------------------------- | ---------------- | -------------------------------------- | --------------------------- |
| Safari, iOS 26.0, iPhone 16e        | 699              | 319, or 292 with numbers               | 40                          |
| Safari, iOS 18.0, iPhone SE         | 547              | 226.5                                  | 100                         |
| Chrome 124, Android 15, 412 px wide | 811              | 312 to 360, or 268 to 316 with numbers | 56                          |
| The same three, turned sideways     | 370, 375 and 308 | 273, 244 and 237                       | not measured                |

## Decision

- While the on-screen keyboard is open, the bar of `AppNav` is out of sight, and a tap at its place reaches the page. It comes back once the keyboard has closed. The floating bar of a site does the same. The rail, the side navigation and the top bar stay.
- The keyboard counts as open when three things hold together: an element that takes text has the focus, the height in sight is more than 150 px below the full height, and a finger is the device's main pointer. 150 px lies between the browsers' own bars and the smallest keyboard.
- The full height is the largest one seen at this width while the field has the focus, so it also holds in a browser that makes the page itself shorter.
- `AppNav` measures when the height in sight changes, and once more a second after a field has lost the focus. It never acts on the focus alone.
- The bar keeps its place in the page, so nothing moves. Only the `nav` hides, never the sticky part around it. When that part was hidden and came back, Safari on iOS 18 drew it at an old height, in the middle of the page, until the next scroll.

## Consequences

- Somebody who types sees the whole height that the keyboard leaves. A press that closes the keyboard still ends on the button where it began.
- The bar is back 0.5 seconds after the press on iOS 26, 0.7 on iOS 18 and 0.04 on Android, when the browser reports the height.
- A select, a date, a checkbox, a zoomed page, a connected keyboard and a window on a computer leave the bar where it is. Its links take no focus while it is out of sight.
- It costs 0.7 kB of script, 0.3 kB compressed. Before the scripts arrive, the bar stays in sight.
- No test browser opens such a keyboard. The stories of the app shell set the numbers that the phones reported, so a change of this rule needs a look on a simulated iPhone and an Android emulator.
- A product changes nothing and gets it with its next update of `@zigordev/ui`.

## Alternatives considered

- **Styles alone**, with `:has()` on a field that has the focus, and `pointer: coarse`. It needs no script. But a press on a button takes the focus from the field before the finger lifts. The bar then came back under the finger, and the press was lost in Safari and in Chrome. On Android, the Back button closes the keyboard and leaves the focus in the field, so the bar stayed away.
- **The 60 px that Base UI takes as its limit in a sheet.** The browsers' own bars take up to 100 px when they come back, so the bar would go without a keyboard.
- **`interactive-widget=resizes-content`** in the page's viewport. Chrome then makes the page shorter, which puts the bar right above the keyboard, and Safari did not follow it.
- **Taking the bar out of the page, with `display: none`.** The page gets shorter and can move under the finger.
