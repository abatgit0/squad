# Architecture

Stage 1 only. The store is planned but not built.

## Routes

| Route | State | Purpose |
|---|---|---|
| `/waitlist` | waitlist | One-screen waitlist page. Public. |
| `/` | waitlist | Redirects 307 to `/waitlist`. |
| `/` | live | Store home (Stage 2; 404 until built). |
| `/waitlist` | live | Redirects 307 to `/`. |
| `/access` | both | Hidden password entry; POSTs to `/api/access` and returns to `/`. Not linked in Stage 1. |
| `/api/waitlist` | waitlist | `POST` signup. JSON or form-encoded. Returns `{ memberNo, duplicate }`. |
| `/api/access` | both | `POST` password; sets signed cookie. |
| `/api/paystack/webhook` | live | Stage 2. Server-side signature check and order confirmation. |
| `/products/[slug]`, `/checkout` | live | Stage 2. |

`/access` is deliberately unlinked until the store exists; the cookie mechanism is testable without exposing a dead end.

## Tables (Supabase, Postgres)

The Stage 1 table is created by `supabase/waitlist_signups.sql` (run once in
Supabase → SQL Editor). It enables RLS, creates no policies, and revokes
`anon`/`authenticated` access. The server uses the service role key, which
bypasses RLS.

```sql
-- Stage 1 (see supabase/waitlist_signups.sql for grants and comments)
create table if not exists public.waitlist_signups (
  id          bigint generated always as identity primary key,
  whatsapp    text not null unique,
  email       text not null unique,
  consent     boolean not null default true check (consent),
  created_at  timestamptz not null default now()
);
-- member number = id; sequential by construction

-- Stage 2 (planned, not created)
create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  reference          text not null unique,
  status             text not null default 'pending', -- pending | paid | failed
  email              text not null,
  whatsapp           text not null,
  amount_kobo        integer not null,
  items              jsonb not null,
  paystack_reference text unique,
  paid_at            timestamptz,
  created_at         timestamptz not null default now()
);
```

RLS on, no public policies. All access is server-side with the service key.

## Environment variables

| Name | Where | Use |
|---|---|---|
| `DROP_STATE` | Vercel + `.env.local` | `waitlist` or `live`. Unset means `waitlist`. |
| `DROP_PASSWORD` | Vercel + `.env.local` | Optional early-access password; also the HMAC key for the access and form-start cookies (the form token falls back to the Supabase service key when this is blank). |
| `SUPABASE_URL` | Vercel + `.env.local` | Supabase project URL. |
| `SUPABASE_SERVICE_KEY` | Vercel + `.env.local` | Server-only service role key. Never `NEXT_PUBLIC_`. |
| `PAYSTACK_SECRET_KEY` | Vercel (Stage 2) | Webhook signature verification. Not used in Stage 1. |

Set local values in `C:\Users\Abb\Documents\ONCE\squad\.env.local` (gitignored). Set production values in Vercel → Project → Settings → Environment Variables. No secret is written to the repo.

## State gate

`proxy.js` (Next 16's renamed middleware) runs on every request except `_next/static` and `_next/image`.

1. Read `DROP_STATE`; anything other than `live` is treated as `waitlist`.
2. In `live`, `/waitlist` and `/waitlist.html` redirect to `/`; every other request is allowed.
3. In `waitlist`, allow public assets, `/access`, `/api/waitlist` and `/api/access`.
4. `/waitlist` is rewritten to the static document `/waitlist.html`. Both URLs set an httpOnly `squad_form_start` cookie recording when the form was served, HMAC-signed with `DROP_PASSWORD` or, when that is blank, the Supabase service key.
5. Verify the `squad_drop_access` cookie: `exp.sig`, where `sig = HMAC-SHA256("squad-access:" + exp, DROP_PASSWORD)`, compared with `crypto.subtle` and a constant-time comparison. Expired or missing `DROP_PASSWORD` means no access.
6. If the cookie is valid, allow the request; otherwise redirect to `/waitlist` with 307.

The gate is server-side only. A client-side redirect would be a suggestion, not a gate.

## Data flow

- The form posts to `/api/waitlist`. The route validates and normalises the number to `+234` (accepts `080…`, `070…`, `090…`, `+234…`, `234…`, spaces and dashes), validates email, requires consent.
- Anti-spam: a hidden `company` field must stay empty (off-screen, `aria-hidden`, not tabbable), and the signed form-start cookie must show at least 3 seconds between page load and submit. Either check fails with a 400 and a friendly retry message; nothing is stored.
- The route answers in two shapes: `Accept: application/json` gets JSON for the in-page success state; a plain form post gets a small server-rendered confirmation page with the member number. The page works with JavaScript disabled.
- Production: `insert` into `waitlist_signups`; on unique violation, select the existing row by WhatsApp or email and return its `id`. No duplicate member numbers, no silent overwrite.
- Local: if `SUPABASE_URL`/`SUPABASE_SERVICE_KEY` are absent, a file-backed store at `.data/waitlist.json` (gitignored, in-process mutex) provides the same insert-or-return-existing behaviour for development and tests.
- No email or WhatsApp is sent in Stage 1. The consent line says notifications only; delivery is wired when the drop opens.

## Rendering and performance

- `/waitlist` is served from `public/waitlist.html` via a proxy rewrite. It is intentionally outside the React tree: Next 16's App Router ships ~134 KB gzipped of React and router runtime on every page, even with zero client components, which breaks the 100 KB JS budget. Measured here: 2.8 KB gzipped of JS (countdown, campaign rail, form enhancement), 3.2 KB gzipped of CSS, one 35 KB WOFF2, and one AVIF LCP image.
- `public/waitlist.js` is dependency-free. It ticks the clock, runs the campaign rail, and upgrades the form to `fetch`, showing the member stamp in place; without JavaScript the first campaign image stays visible and the native POST returns the confirmation page. Success state is restorable from `?joined=1&member=N`.
- The campaign rail is manual: previous/next buttons, numbered frames on desktop, swipe, and arrow keys. The first image is preloaded; the other two use `data-srcset`/`data-src` and load on first use, with the next slide preloaded at idle.
- CSS is one hand-written stylesheet, `/waitlist.css`. Images: AVIF + WebP with explicit `width`/`height`, `srcset`, `fetchpriority="high"` for the LCP image and media-scoped preloads.
- The access page and API routes stay in the App Router; their JS is not part of the public waitlist budget.

## Failure behaviour

- Supabase unavailable: 503 with a plain message; the fetch path keeps the entered values, the native path shows a retry link.
- Duplicate: 200 with the existing member number and `duplicate: true`.
- Invalid input: 400 with per-field messages for fetch; a 400 HTML page with a back link for the native post.
- Paystack (Stage 2): the client callback only closes the popup; the order is `paid` only after the webhook signature verifies and the amount/reference match.
