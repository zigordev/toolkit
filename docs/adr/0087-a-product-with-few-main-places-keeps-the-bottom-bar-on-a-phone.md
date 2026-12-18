# 0087. A product with few main places keeps the bottom bar on a phone

- Status: accepted
- Date: 2026-12-18
- Supersedes: none

## Context

[Record 0064](0064-tools-with-many-sections-navigate-from-a-side-navigation.md) gave a tool with groups of sections `SideNav` and `NavDrawer`. Below 600 px wide, a menu button in the top bar opens a drawer with every group. From 600 px, the side navigation is a rail, and a sidebar from 1200 px. The other apps use `AppNav`: a bar at the bottom of a phone, and a rail beside the content from 600 px.

Gpool, the football pool whose plan was agreed on 2026-12-17, needs both. Its mockups draw two screens:

- A phone has a bottom bar with four places: Matches, Picks, Standings and Pool.
- A computer has a sidebar with the same four places, and a Manage group that only a pool's admins see.

On a phone, Manage opens from the Pool page. Neither part could draw this alone: `AppNav` has no groups, and `SideNav` hides on a phone. `AppShell` has one slot for the navigation.

## Decision

On 2026-12-18 the owner chose "A: Rail on tablets":

- Below 600 px wide, such a product shows `AppNav`'s bar at the bottom of the screen, with its main places, and no menu button.
- From 600 px, it shows `SideNav` as record 0064 says: a rail with every group, a sidebar from 1200 px, and the button that folds the sidebar into the rail.
- `AppNav` takes `rail={false}`, which draws only the phone's bar and hides it from 600 px. The app puts the bar and `SideNav` side by side in `AppShell`'s one `nav`. The stylesheet shows one at a time.
- A group that only `SideNav` shows opens from one of the bar's pages on a phone.

## Consequences

- A page has one main navigation at every width, so assistive technology finds one.
- The shell keeps one slot, and `AppNav` keeps its rail by default. The template and every app built so far look the same as before.
- The app passes one list of main places to both parts: to `AppNav`, and to `SideNav` as its first group. A place's count shows on the bar and on the side navigation alike.
- On a phone, a group that only the side navigation holds needs a way in from a page, such as Gpool's Manage from its Pool page.
- The stories test the pair at a phone's, a tablet's and a computer's width, in every product's colours and both modes, with axe.

## Alternatives considered

- **AppNav's own rail from 600 px, and SideNav only from 1200 px.** A tablet would keep the phone's four places in the same order. But a tablet would reach Manage only from a page. And at 1200 px the rail would give way to a different part, which could not fold back into it.
- **A, plus record 0064's menu button and drawer on a phone.** Every group, Manage included, would be one tap from any page. But a phone would have two main navigations with the same places, and the mockups draw neither the button nor the drawer.
- **A second navigation slot in `AppShell`.** The markup would say which part shows where. But every shell would get a part for one product, and the slot would stay empty in every other app.
