# Contributing to SQUAD

Thanks for taking a look. This is a small, deliberately lightweight project: a drop waitlist and storefront template built to stay fast on mid-range phones. Contributions that keep it simple and fast are very welcome.

## Ways to contribute

- **Bug reports** — something broken on the waitlist, the gate, the storefront or mobile.
- **Accessibility and performance fixes** — contrast, focus, tap targets, reduced motion, bundle size, image loading.
- **Docs and setup fixes** — anything that made the README wrong or made the template harder to adapt.
- **Features from the roadmap** — checkout, Paystack payment + webhook, order confirmation (see `ARCHITECTURE.md`, Stage 2c–2d).
- **Adaptations you made** — if you forked this for another drop, a note on what was hard to change is useful.

## Before you start

- For anything bigger than a one-line fix, **open an issue first** and describe the change so we can agree on the approach.
- Read `ARCHITECTURE.md` (contracts, routes, money/stock rules) and `PRODUCT.md` (brand and product constraints). They are short and save rework.
- Do not include real customer data, API keys, `.env.local`, or `.data/` in issues or PRs.

## Local setup

Requires **Node.js 20.9+** (Next.js 16).

```bash
npm install
cp .env.example .env.local   # optional for local work
npm run dev                  # http://localhost:3000
npm run build                # must pass before opening a PR
```

With no Supabase variables set, waitlist signups are written to `.data/waitlist.json` (gitignored). To exercise the real path, run `supabase/waitlist_signups.sql` in a Supabase project and set `SUPABASE_URL` + `SUPABASE_SERVICE_KEY`.

## Coding conventions

- **No new dependencies without discussion.** The project has no UI/CSS framework and no state manager on purpose. Use built-ins first.
- **Storefront is server-rendered HTML + vanilla JS** (`lib/storefront.js`, `public/store.js`, `public/store.css`). Components are not React on the storefront side.
- **Keep secrets server-side.** `SUPABASE_SERVICE_KEY`, `PAYSTACK_SECRET_KEY` and `DROP_PASSWORD` must never reach the browser or be prefixed `NEXT_PUBLIC_`.
- **Money is integer kobo.** Never floats. The browser sends only SKUs and quantities; the server re-reads prices from `lib/products.js` on every request.
- **Server-only modules** (`lib/products.js`, `lib/orders.js`, `lib/store.js`) must not be imported from browser code.
- **Respect the budgets:** storefront JS ≤ 15 KB gzipped, CSS ≤ 8 KB gzipped, at most 2 font files, no autoplay video. New assets need AVIF/WebP and explicit dimensions.
- **Accessibility:** WCAG 2.2 AA contrast, 44×44 px tap targets, visible keyboard focus, labelled inputs, `prefers-reduced-motion` respected.
- **Brand copy:** keep the SQUAD voice plain and direct (see `PRODUCT.md`). Don't invent stock numbers, reviews, delivery promises, or urgency.
- Keep diffs small and focused; explain the *why* in comments where it isn't obvious.

## Manual checks

Run `npm run build`, then with `npm run dev`:

- `DROP_STATE=waitlist`: `/`, `/store` and `/products/<slug>` redirect to `/waitlist`. Allow `/access` with `DROP_PASSWORD` and confirm the store opens.
- `DROP_STATE=live`: `/` shows the grid, `/waitlist` redirects to `/`.
- `DROP_STATE=live` with `SHOPIFY_STORE_URL`: store routes redirect `307` to Shopify.
- Waitlist: submit once → member number; submit again → same number.
- Product page: stock label, size selector, cart drawer, cart survives reload.

## Pull requests

1. Fork the repo and branch from `main` (e.g. `fix/waitlist-contrast`).
2. Make one focused change; include screenshots or a short clip for anything visual.
3. Say what you tested and which state(s) (`waitlist` / `live`) you tested in.
4. Update README or `ARCHITECTURE.md` if behaviour or setup changes.
5. Confirm `npm run build` passes.

## Security

Please report security issues privately through GitHub Security Advisories (the repo's **Security** tab → *Report a vulnerability*) rather than a public issue.

## License

By contributing, you agree your contributions are licensed under the [MIT License](LICENSE).
