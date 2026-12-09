---
name: SQUAD
description: A limited-run Nigerian streetwear label. The waitlist is a tailor's work card.
colors:
  ink: "#F4F0E8"
  paper: "#0B0A09"
  paper-raised: "#161411"
  crimson: "#E0445A"
  crimson-deep: "#A80018"
  ash: "#B8B0A3"
  rule: "#3A352E"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 5vw, 4.5rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
  numeral:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
rounded:
  none: "0px"
  control: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-raised}"
    rounded: "{rounded.control}"
    padding: "16px 24px"
  button-primary-hover:
    backgroundColor: "{colors.crimson}"
    textColor: "{colors.paper-raised}"
  field:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 0"
  stamp:
    backgroundColor: "{colors.crimson}"
    textColor: "{colors.paper-raised}"
    rounded: "{rounded.none}"
    padding: "6px 10px"
---

# Design

## Overview

SQUAD's waitlist is a **tailor's work card at night**: a charcoal work card on a near-black table, with the garment photographs pinned to it as cloth swatches, the drop details ruled into columns, and the member number pressed on in crimson like a stamp. The scene is a customer checking their phone after dark, so the page is dark, high-contrast and matte — not a neon hype storefront.

The page is one artifact seen once. There is no navigation bar, no sections below the fold, no secondary offers. The card carries everything: identity, date, countdown, form, and the proof of joining.

## Colors

A restrained dark palette: one near-black ground, one charcoal surface, one paper text colour, one lifted crimson.

- **Ink `#F4F0E8`** — primary text, hairlines at full strength, primary button field.
- **Paper `#0B0A09`** — the table the card sits on; the page ground.
- **Paper raised `#161411`** — the card surface.
- **Crimson `#E0445A`** — the lifted dark-mode accent: member stamp, active campaign frame, focus rings, error text and the active consent mark. It is brighter than the logo so small text passes on the dark card. Never a decorative wash.
- **Logo crimson `#930014`** — the supplied logo keeps its own colour; it is not recoloured to the UI accent.
- **Ash `#B8B0A3`** — secondary copy and metadata.
- **Rule `#3A352E`** — hairlines and table rules only.

Crimson is the only saturated colour. Its scarcity is the point: it appears when the customer succeeds or when something needs attention. Paper tags on the campaign rail stay light so the controls read as pinned labels.

## Typography

**Archivo** is the display and label voice, self-hosted as one variable WOFF2 file. It carries the headline, the countdown numerals and the small ruled labels. Body copy uses the system UI sans to keep the page light on mid-range Android and to keep a human, unpretentious reading texture against the engineered card.

- Display: 600, tight tracking (`-0.035em`), line-height below 1.
- Labels: 500, uppercase, `0.08em` tracking, 12px.
- Numerals: tabular, 500, tightly tracked. Countdown digits must not shift width as they tick.
- Body: 16px minimum, 1.5 line-height, measure capped at 62ch.

No second font file. No italics. No light weights below 400.

## Layout

- Desktop (≥1024px): a 12-column grid with 48px outer margins. The masthead occupies columns 1–4; the card occupies columns 5–12, max-width 820px. The card is two columns: 58% details and form, 42% campaign rail. The primary action is visible without scrolling at 1440×900.
- Tablet (768–1023px): masthead above, card centered at 92vw, still two columns.
- Mobile (<768px): single column. Masthead, then the card full-width with 16px page margins. The campaign rail becomes a wide strip at the top of the card, with the headline centered beneath it, then details, countdown and form. The submit button is full-width and at least 48px tall.
- Rhythm: 8px base. Card padding 32px desktop / 20px mobile. Space above a heading is at least twice the space below it.
- Equal left and right content edges inside every block. No element bleeds on one side only.

## Elevation & Depth

One deep workbench shadow, no stacked cards, no glass.

`box-shadow: 0 1px 0 rgba(244,240,232,0.04), 0 24px 60px rgba(0,0,0,0.55)`

The campaign images sit flush inside the card, clipped to the frame. Paper tags and numbered frame buttons sit on the image like pinned labels; they never float outside it.

## Shapes

Square is the default. Controls and the card use a 2px radius at most; the stamp is square. No pills, no large rounded cards, no circles except the logo's existing form. Hairline rules are 1px and always full-width within their column.

## Components

- **Logo**: the supplied figures-in-ellipse mark as one image, 150×92px on desktop and 140×85px on mobile, centered in the mobile masthead, in its supplied crimson. Do not set a second `SQUAD` word beside it. The formal S icon remains the favicon at `/icon.svg`, recoloured to the logo crimson `#930014`; it is not the full wordmark.
- **Drop meta**: three ruled rows — `DROP 001`, `31.01.27`, `18:00 WAT`. Labels in uppercase 12px ash, values in ink.
- **Countdown**: four equal columns separated by vertical hairlines, numerals in Archivo tabular. Labels sit above the numerals, not below. On success it stays in place; it is the page's clock, not a decoration.
- **Field**: no boxed input. A 1px bottom rule, a visible label above, 16px input text, crimson focus rule and a crimson 2px focus ring offset by 2px. Errors replace the helper line in crimson and set `aria-invalid`.
- **Checkbox**: a 20px square with a 1px ink rule; checked fills crimson with a white tick. The whole label row is the tap target.
- **Primary button**: paper field, dark text, 2px radius, 16px vertical padding, full-width on mobile. Hover moves to lifted crimson with dark text and lifts 1px; active presses back to 0. Focus ring crimson, 2px, offset 3px.
- **Member stamp**: a crimson outline and text, uppercase label `MEMBER`, the number in large Archivo, and the line `Keep this number.` It presses in once (scale 1.12 → 1, 220ms) and then rests.
- **Campaign rail**: the Drop 001 images (graphic front, blank front, print detail) in one frame. Prev/next arrows at the sides, a changing paper tag at top left, a counter at top right, and numbered frame buttons at the bottom on desktop. Manual only: no autoplay, a 260ms crossfade, swipe on touch, arrow keys when the rail has focus. The first image is the LCP; the others load on first use.

## Do's and Don'ts

- **Do** keep the page to one card and one action.
- **Do** let the dark ground do the work; do not fill space with badges, icons or slogans.
- **Do** write dates, prices and consent plainly.
- **Do** show the real garment photographs, uncropped enough to read the print.
- **Don't** use the phrase "respect is reciprocal" or any variant of it.
- **Don't** add a kicker/eyebrow above the headline, gradient text, glass, neon, glow, marquee, autoplay video, or a second accent colour.
- **Don't** invent stock counts, reviews, delivery promises or countdown resets.
- **Don't** autoplay the campaign rail or animate more than the stamp press and the 260ms image crossfade; the page must settle instantly for the LCP budget.
