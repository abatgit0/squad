# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + React + `@supabase/supabase-js`, deployed on Vercel. Styling is hand-written CSS modules; no UI or CSS framework. Signed access cookie uses Node's `crypto`. Local development falls back to a file-backed store when Supabase env vars are absent.

## Users

Extroverted Gen Z Nigerians, roughly 17–30, buying on their phones (mostly mid-range Android on 4G, some iPhone, a few on desktop). They follow SQUAD on Instagram and TikTok, care about fit and limited runs, and decide fast. They expect a drop to have a clear time, a real price, and a finite quantity.

## Product Purpose

Sell small, limited SQUAD drops without the usual Nigerian streetwear friction: know the drop time, join the list, get a number, buy in a few taps when it opens. Success is a waitlist signup that converts to a paid order without support messages.

## Positioning

Limited runs with visible scarcity and honest prices. No invented hype, no fake countdown resets, no inflated "was" prices. The member number is a real place in line, and the drop time is the drop time.

## Operating Context

- Two site states, `waitlist` and `live`, controlled by `DROP_STATE`.
- In `waitlist`, every route except the waitlist redirects to it, enforced in server middleware.
- An optional `DROP_PASSWORD` grants early access through a signed, HttpOnly cookie.
- WhatsApp is the primary customer contact channel; signup collects a Nigerian WhatsApp number and an email.
- Payments are Paystack popup; an order exists only after the server verifies the Paystack webhook.
- Customers are on mid-range Android over 4G, often in bright outdoor light.

## Capabilities and Constraints

- Waitlist: one screen, one form (WhatsApp number normalised to `+234`, email, explicit consent to drop notifications only), duplicate-safe signup, sequential member number, countdown to the drop.
- Waitlist campaign rail: three drop images (graphic front, blank front, print detail crop), manual arrows/swipe/numbered frames, no autoplay.
- Live store (not in Stage 1): product grid with second image on hover/tap, product page, cart drawer, one-page guest checkout, Paystack popup.
- Product page to payment popup in no more than 3 steps.
- Budgets: waitlist JS under 100 KB gzipped; LCP under 2.0 s on throttled 4G; AVIF/WebP with explicit dimensions; at most 2 font files; no autoplay video; Lighthouse mobile 95+ waitlist, 90+ store.
- Catalogue: tees, armless tops, beanies, polos. Prices roughly ₦15,000–₦25,000.
- Drop date: 2027-01-31 18:00 WAT (configurable in one place).
- Undecided: shipping fees and delivery windows, returns policy, size chart, stock counts per variant, legal business details.

## Brand Commitments

- Name is written `SQUAD`.
- Minimalist and anti-maximalist. Restraint is the identity; loud layout, hype language and decoration are off-brand.
- Plain, direct voice. Short sentences. No exclamation marks, no slang impersonation, no urgency theatre.
- The phrase "respect is reciprocal" is an internal value only. It must never appear as copy, slogan, tagline, heading or microcopy anywhere in the product.
- Logo supplied as the SQUAD figures-in-ellipse mark, copied to `public/squad-mark.svg` and reused as the favicon. Keep the supplied crimson artwork; do not recolour it.
- Palette sampled from supplied product photography and adapted for the committed dark view: near-black ground `#0B0A09`, charcoal card `#161411`, paper `#F4F0E8`, lifted UI crimson `#E0445A`; the supplied logo keeps `#930014`. Final tokens are set in DESIGN.md.
- Typography: Archivo for display, system UI sans for body. Self-hosted, at most 2 font files.

## Evidence on Hand

- Logo: `public/squad-mark.svg` (supplied figures-in-ellipse mark).
- Product photography: `C:\Users\Abb\Downloads\Squadddd\Group 30.png` (white tee, distressed black/red flag graphic), `C:\Users\Abb\Downloads\Squadddd\image 11.png` (same tee, blank front), both 2048×2090. The waitlist rail uses both, plus a print-detail crop of the graphic shot.
- Graphic: `C:\Users\Abb\Downloads\Squad_Images\Squad_ImgID1.png` (circle of figures, 1228×1228).
- No lookbook or campaign photography beyond the two supplied product shots exists yet. The waitlist rail uses those two shots plus a print-detail crop; do not present them as a lookbook. No size chart, reviews, press, or shipping copy exists yet. Future work must not invent testimonials, stock numbers, or delivery promises.

## Product Principles

1. **The drop is the whole story.** One date, one list, one number. Never manufacture urgency the brand cannot honour.
2. **Mobile first, thumb first.** Every interaction must work one-handed on a mid-range Android over 4G.
3. **Restraint over decoration.** If an element does not help the customer decide or buy, remove it.
4. **Say it plainly.** Prices, dates and consent in direct language; no hype vocabulary.
5. **Respect the customer's attention and data.** Ask only for what the drop needs, and say exactly what it is used for.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast for text and controls, including crimson on off-white and off-white on near-black.
- Visible keyboard focus, 44×44 px minimum tap targets, labelled inputs, errors announced in text.
- Motion respects `prefers-reduced-motion`; the countdown must remain readable without animation.
- Works without JavaScript for reading core waitlist content; the form requires JavaScript and says so only if it fails.
