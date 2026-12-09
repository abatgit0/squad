# Reference: wearthirsty.com

Observed on 8 December 2026 in headless Chrome (real browser) at 1440×900 and 390×844, with Shopify's live site. Desktop hover/click and cart interactions were driven through Chrome DevTools Protocol. Screenshots and raw readings are in `.impeccable/reference/thirsty/` (`observations.json`, `observations-2.json`).

This file records behaviour only. No code, copy, images or assets were taken from the site.

## Grid layout

- **1440px:** 4 product columns. Each card 263×353px; images 247×263px (square). Column gap 16px. Grid starts 170px from the left edge (≈120px content inset plus page padding). Header 84px tall, transparent over a black page.
- **390px:** 3 product columns. Each card 115×194px; image 115×115px (square). Column gap 10px. Cards start 15px from the left edge.
- Product cards are image-first: photograph, then a circular red quick-add button overlapping the image's bottom-right corner, then the product name and price in red below.
- The page ground is pure black; the wordmark and all product metadata are red.

## Hover behaviour (desktop)

- Hovering a product crossfades the first image out and a second image in. Both images are stacked absolutely; the top image's opacity goes 1 → 0 and the second's 0 → 1.
- No card lift, scale, shadow or border appears on hover.
- Quick-add button sits on the image at rest; it is present at all times, not revealed on hover.
- Transition duration/easing: [unverified] — the headless browser reported `prefers-reduced-motion: reduce`, and the computed transition read as `all` without a measurable duration.

## Tap behaviour (mobile)

- Tapping anywhere on a product card navigates straight to the product page. There is no first-tap second-image reveal, no image dots, no swatches on the card.
- The mobile grid therefore exposes only the primary image. The second image is reachable on the product page gallery.
- Tap target: the whole card. Quick-add button is a separate circular target overlapping the image.

## Product-click transition

- Clicking a product performs a full page navigation to `/products/<handle>` (not an in-page overlay or client-side route transition).
- The destination product page uses a product-specific colour scheme; for `CS-X` the entire page ground is saturated crimson, with the garment image on the left and details on the right.
- No shared-element morph or view-transition was observed. `document.startViewTransition` exists in the browser, but the site did not visibly use it. [unverified] as to whether any theme-level transition is configured.
- The instruction's "red glow behind the product on click" was **not** observed as a transient glow. What is observable is a flat crimson product-page field behind the garment. Marked [unverified] as a glow effect.

**On-brand replacement (one sentence):** Replace the crimson field behind the product with a paper-white reveal and a single ink rule, so the garment reads like a print pulled on a table and crimson stays reserved for the member stamp.

## Cart drawer

- Adding to cart opens a drawer from the right, roughly 400px wide at 1440px (about 28% of the viewport), with a black panel and red type.
- The page behind is dimmed/covered; `body` gets `overflow: hidden` while the drawer is open.
- Drawer content order: `YOUR CART` header and close control; column labels `PRODUCT` / `TOTAL`; line item with thumbnail, name, price, quantity stepper and remove; `LOADING...` placeholder; `ESTIMATED TOTAL`; tax/shipping note; full-width `Check out`.
- The drawer is marked `role="dialog"` on its inner panel.
- Open/close animation: [unverified] — reduced-motion in the capture environment suppressed measurable transitions.
- Quick-add from the grid opens the same drawer without leaving the page.

## Load more

- There is no working "Load more" button in the rendered page. A `TRANSLATION MISSING: EN.GENERAL.PAGINATION.LOAD_MORE` string appears in the page text, indicating the theme's load-more label is untranslated and its control is not exposed as a button.
- Instead, the grid auto-loads the next batch when scrolled near the bottom: product links went from 48 to 96 and page height from 3,571px to 5,820px after scrolling, without a click.
- No loading skeleton was observed between batches. [unverified] whether a spinner exists during the fetch.

## Navigation

- Desktop header: hamburger at far left, centred circular logo, search / account / cart icons at far right. No inline text links in the header at rest.
- The hamburger opens a menu drawer. Links observed in the drawer DOM: `SHOP NOW`, `THIRSTY ARCHIVE`, `BLOGS`, `GALLERY`, `REFUND POLICY`, `CONTACT US`, `Log in`. Also a country/currency selector (`Nigeria | USD $`).
- Mobile header: same three-part structure; only `CART` appeared in the visible header text. The menu lives in the same drawer.
- Cart icon shows an item count badge after adding.
- Header is `position: relative`, so it scrolls away with the page; at `scrollY=1400` it sat at `top: -1400px`. It is not sticky or fixed.
- Menu drawer open/close motion: [unverified] — not captured cleanly before the session ended.

## Scroll behaviour

- The document scrolls normally; no scroll-jacking or scroll-snap was observed.
- Header does not stick.
- No scroll-triggered fade/slide reveals were observed on the grid.
- Product page on mobile is long (~2,709px); the `Add to cart` button sits at y≈871 in a 844px viewport, i.e. below the first screen.
- Footer is a large statement block with newsletter email field, brand mission copy, social links and policy links.

## Performance observations (not a Lighthouse audit)

- Product images are served from Shopify CDN with `srcset` up to 1945px and explicit `width`/`height` attributes, but PNG only — no AVIF/WebP negotiation observed from the DOM.
- The reference site is not a performance target; its PNG payloads and 3-column mobile grid are heavier than SQUAD's budget allows.

## What this means for SQUAD (interaction patterns only)

- Keep the image-first 4/3-column grid and the stacked second-image crossfade on desktop.
- Replace the absent mobile second-image mechanism with an explicit, tap-friendly control (a small two-state image toggle or dot pair on the card), because a first tap that navigates cannot also reveal image two.
- Keep the right-hand cart drawer and body scroll lock; use a restrained paper drawer instead of black/red.
- Do not copy the crimson flood or the missing load-more label; use an explicit `Load more` control with a real loading state if the catalogue grows.
- Keep the header scroll-away behaviour; no sticky bar on a one-screen waitlist.
- Do not adopt the red glow/crimson product field; use the paper-white reveal described above.
