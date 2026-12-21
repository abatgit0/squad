# SQUAD — drop waitlist & storefront template

A small, fast starter for limited-run product drops: a one-screen **waitlist** with a member number, a **two-state gate** (`waitlist` → `live`), an **early-access password**, and a lightweight **storefront** (grid + product page + cart). Built for mobile buyers on mid-range Androids and slow connections.

It was built for SQUAD's Drop 001, and it is meant to be forked and adapted for your own drop. Everything that is brand-specific lives in a few obvious files (see [Make it yours](#make-it-yours)).

- **Stack:** Next.js (App Router) + `@supabase/supabase-js`, deployed on Vercel. No UI or CSS framework.
- **Front end:** hand-written CSS and vanilla JS. The storefront is server-rendered HTML, not React.
- **Back end:** Next.js route handlers + Supabase (Postgres). Paystack is used for the live store's payment step (see [Status](#status)).
- **License:** MIT — use it, fork it, ship it.

---

## What's in the box

| Piece | What it does |
|---|---|
| **Waitlist page** (`/waitlist`) | One screen: Nigerian WhatsApp number (normalised to `+234`), email, explicit consent. Returns a sequential member number; duplicate signups get the same number back. |
| **Bot protection** | Hidden honeypot field + a signed start-time cookie so submits faster than 3 seconds are rejected. |
| **Two-state gate** (`proxy.js`) | `DROP_STATE=waitlist` sends every public route to `/waitlist`; `DROP_STATE=live` opens the store and redirects `/waitlist` to `/`. Enforced server-side. |
| **Early access** (`/access`) | Optional `DROP_PASSWORD` sets a signed HttpOnly cookie so you can preview the store while it is still in waitlist state. |
| **Storefront** (`/store`, `/products/[slug]`) | Server-rendered grid and product page, stock labels (`Sold out` / `Few left` / `In stock`), image crossfade on hover, size selector. |
| **Cart** | Client-side cart in `localStorage` with a slide-in drawer. Prices are always re-read on the server — the browser only ever sends SKUs and quantities. |
| **Shopify handoff** | Set `SHOPIFY_STORE_URL` and, once `DROP_STATE=live`, the store routes redirect to your Shopify storefront. |
| **Supabase schema** | `supabase/waitlist_signups.sql` for the waitlist; `supabase/stage2_store.sql` and `supabase/stage2_stock_seed.sql` for stock and orders. RLS is on with no public policies; the server uses the service role key. |
| **Performance budgets** | Self-hosted Archivo (one WOFF2), AVIF/WebP images with explicit dimensions, ≤ 15 KB gzipped storefront JS goal, Lighthouse mobile 90+, accessibility to WCAG 2.2 AA. |

## Status

- **Done:** waitlist, gate, early access, Supabase persistence, storefront grid and product page, local cart drawer.
- **Planned, not built yet:** checkout page, Paystack payment + webhook, order confirmation and stock reservation (`ARCHITECTURE.md` Stage 2c–2d). Until that lands, use the Shopify handoff for real orders.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you need; values are optional for local work
npm run dev                  # http://localhost:3000
```

That's it for the waitlist: with no Supabase variables set, signups are stored in `.data/waitlist.json` (gitignored) so you can try the flow locally.

To use a real database:

1. Create a Supabase project.
2. In the Supabase SQL editor, run `supabase/waitlist_signups.sql` (and `stage2_store.sql` + `stage2_stock_seed.sql` if you want the storefront stock labels).
3. Put `SUPABASE_URL` (the project URL, e.g. `https://xxxx.supabase.co` — not the `/rest/v1` endpoint) and `SUPABASE_SERVICE_KEY` (the **service role** key) into `.env.local`.

> The service role key bypasses Row Level Security. Keep it server-side only. Never prefix it with `NEXT_PUBLIC_` and never commit `.env.local`.

## Environment variables

Copy `.env.example` to `.env.local` and set these locally and in Vercel:

| Variable | Required | Purpose |
|---|---|---|
| `DROP_STATE` | No | `waitlist` (default) or `live`. Controls the whole gate. |
| `DROP_PASSWORD` | No | Enables the `/access` early-access page and keys the signed cookie. Leave blank to disable. |
| `SUPABASE_URL` | For real data | Supabase project URL. |
| `SUPABASE_SERVICE_KEY` | For real data | Server-only service role key. |
| `SHOPIFY_STORE_URL` | No | e.g. `your-store.myshopify.com`. With `DROP_STATE=live`, store routes redirect there. |
| `PAYSTACK_SECRET_KEY` | Later | Only needed when the checkout/payment stage is built. |

Changing `DROP_STATE` on Vercel needs a redeploy (or a new deployment) before the new value is read.

## Routes and states

| Route | `DROP_STATE=waitlist` | `DROP_STATE=live` | Purpose |
|---|---|---|---|
| `/` | redirect → `/waitlist` | store grid (or → Shopify) | Storefront entry |
| `/waitlist` | waitlist page | redirect → `/` (or → Shopify) | Waitlist |
| `/store` | redirect → `/waitlist` | grid | Store grid |
| `/products/[slug]` | redirect → `/waitlist` | product page | Product |
| `/access` | always allowed | always allowed | Early-access password form |
| `/api/waitlist` | allowed | `404` | Waitlist signup |
| `/api/access` | allowed | allowed | Sets the early-access cookie |

`proxy.js` is the single server-side gate. A hidden link or a client-side check is not a substitute.

## Make it yours

Everything brand-specific is isolated in these places:

| What | Where |
|---|---|
| Drop id, drop date/time (WAT), price range, labels | `lib/config.js` (`DROP`) |
| Catalogue: names, SKUs, sizes, prices (integer **kobo**), images, stock thresholds | `lib/products.js` |
| Product photos | `public/images/` (AVIF + WebP, desktop and mobile sizes) |
| Waitlist page markup, copy and styles | `public/waitlist.html`, `public/waitlist.css`, `public/waitlist.js` |
| Storefront markup and styles | `lib/storefront.js`, `public/store.css`, `public/store.js` |
| Colours, type, spacing tokens | `app/globals.css` and the CSS files above |
| Logo / favicon | `public/squad-mark.svg`, `app/icon.svg` |
| Database tables | `supabase/*.sql` (rename the tables there if you like) |

A reasonable first pass for a new brand:

1. Swap the logo and the "SQUAD / Drop 001" copy in `public/waitlist.html`, `lib/storefront.js`, `lib/config.js` and the page metadata.
2. Edit `DROP` in `lib/config.js` — drop date, time label, price range.
3. Replace `lib/products.js` with your variants, prices and image paths.
4. Recolour via the CSS custom properties; keep the contrast AA.
5. Run your SQL, set env vars, deploy to Vercel, and leave `DROP_STATE=waitlist` until the drop opens.
6. On drop day, set `DROP_STATE=live` and redeploy (or point `SHOPIFY_STORE_URL` at your Shopify store).

## Project structure

```
app/
  page.js, store/route.js, products/[slug]/route.js   storefront routes
  access/                                             early-access page
  api/waitlist/route.js, api/access/route.js          JSON endpoints
  layout.js, globals.css
lib/
  config.js        drop config + env helpers
  products.js      server-only catalogue
  store.js         waitlist persistence (Supabase, or .data/ file fallback)
  orders.js        stock/order data layer (Supabase RPCs)
  storefront.js    HTML templates for the storefront
  access.js        signed early-access cookie
  form-token.js    signed start time for waitlist bot protection
  phone.js         Nigerian phone normaliser and member label
  delivery.js      placeholder delivery fees (edit before launch)
proxy.js           server-side waitlist/live gate and Shopify handoff
public/            waitlist page, CSS, JS, fonts, images
supabase/          SQL schema
scripts/           one-off catalogue helpers
catalog/, shopify/ source product images and CSV import data
ARCHITECTURE.md    detailed design decisions and contracts
PRODUCT.md         product brief and brand constraints
DESIGN.md, REFERENCE.md, HANDOFF.md, SHOPIFY-PLAN.md, SHOPIFY-SETUP.md, PRODUCTS.md
```

## Testing and checks

```bash
npm run build     # production build; should pass before you open a PR
npm run dev       # try both DROP_STATE values locally
```

Useful manual checks:

- `DROP_STATE=waitlist`: `/`, `/store` and `/products/<slug>` redirect to `/waitlist`; a valid `DROP_PASSWORD` cookie via `/access` lets you into the store.
- `DROP_STATE=live`: `/` shows the grid; `/waitlist` redirects to `/`.
- With `SHOPIFY_STORE_URL` set and `DROP_STATE=live`: `/` redirects `307` to the Shopify URL.
- Waitlist: submit a valid number/email and confirm a member number; submit the same details again and get the same number.
- Cart: add items on the product page, reload, and confirm the cart persists (it is `localStorage` only).

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Please do not commit secrets, `.env.local`, or real customer data.

## License

[MIT](LICENSE) © 2026 abatgit0
