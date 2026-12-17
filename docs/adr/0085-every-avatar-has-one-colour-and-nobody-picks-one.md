# 0085. Every avatar has one colour, and nobody picks one

- Status: accepted
- Date: 2026-12-17
- Supersedes: none

## Context

Five planned products show a person's avatar: Kini, Mustache, Co-Live, Gpool and the CV. On 2026-12-16 their mockups were redrawn on the design system, which had no avatar of its own. The mockups disagreed on its colour:

- Kini gave each member one of six tones borrowed from the status colours, and a colour choice on the account page.
- Mustache drafted eight person colours with toolkit's colour generator and a "Your colour" card, and used the colours to mark players on the score, in the lists and in the rankings.
- Co-Live and Gpool drew every avatar in the product's soft accent colour, as the account menu's button already does.

The colour swatches of a person's choice were also the main reason for a radio group in the design system. On 2026-12-17 the main session put three options to the owner: eight person colours as new tokens, the six status tones, or each product its own colours.

## Decision

On 2026-12-17 the owner answered: "I want to simplify this, I don't want color pick, one single for all".

- Every avatar has one colour: the initials in the product's accent text on its soft accent, as on the account menu's button.
- No product offers a colour choice, and the design system has no person colours.
- A photo, where a product has one, covers the colour.

## Consequences

- `Avatar` and `AvatarGroup` take no colour. The colour follows the product's accent and the light or dark mode.
- A person is told apart by their initials and their name, never by a colour, which also suits people who see colours differently.
- On 2026-12-17 Kini's and Mustache's plans dropped their colour choices and person colours. Mustache's score board tells the two pairs apart by their names.
- Without colour swatches, only Co-Live needs a radio group, so it moved down the list of parts the design system lacks.
- The initials use the pair of colours that the account menu and the pills already use. The tokens' tests hold that pair to the contrast for text in every product's colours, in light and in dark. Axe in the stories cannot check the initials, because the stylesheet draws them, so those tests are the ones that hold them.

## Alternatives considered

- **Eight person colours as new tokens, made by toolkit's colour generator.** This was Mustache's draft. The colours mean nothing, and in a long list people are easier to tell apart at a glance. But it adds sixteen tokens to keep and a colour choice to every product, for a job that the name already does.
- **Six tones borrowed from the status colours.** This was Kini's draft, and it needs nothing new. But those colours mean success, warning or danger, so a member in the danger red looks like a warning, and two of the six change with each product's colours.
- **Each product picks its own colours.** Each keeps its own feel. But every product redoes the contrast checks and writes its own styles, and the design system's parts cannot know the colours.
