# MBO Pharma — bilingual wellness store

A premium Arabic/English e-commerce site for three MBO Pharma dietary supplements:
**Ginginorm**, **Osteorelax** and **MBO Immuno**.

React 18 + TypeScript + Vite + React Router. No UI framework — a hand-built design system
in `src/styles/` (CSS custom properties, logical properties for RTL).

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # cart maths, validation, catalogue integrity
npm run build      # type-check + production build → dist/
```

## What's in it

| Area | Where |
|---|---|
| Home — six beats: welcome (centred hero, no products) → products → what's inside → story → promise → start | `src/pages/Home.tsx` |
| Product pages — buy box first, then only: what's inside · how to use · questions · related | `src/pages/ProductPage.tsx` |
| Shop, About, Contact, FAQ, policies, 404 (`/learn` redirects to the home section) | `src/pages/` |
| Cart (drawer, quantities, undo, persistence, multi-tab sync) | `src/state/cart.tsx`, `src/state/cartLogic.ts` |
| Checkout (validation, Egyptian mobile numbers incl. Arabic digits, 27 governorates, payment methods, receipt upload) | `src/pages/Checkout.tsx` |
| Order confirmation (status, payment instructions, add reference later, WhatsApp hand-off) | `src/pages/OrderPage.tsx` |
| Language + theme (persisted, applied before first paint) | `src/state/prefs.tsx`, `index.html` |
| All UI copy, EN + AR | `src/i18n/strings.ts` |
| Product content | `src/data/products.ts` · FAQ & policies `src/data/content.ts` |
| Design tokens (light, dark, per-product tones, Arabic type) | `src/styles/tokens.css` |

## Design system

All visual decisions live in `src/styles/tokens.css`; every other stylesheet only reads tokens.

| Layer | Rule |
|---|---|
| **Type** | Inter (EN) and IBM Plex Sans Arabic (AR), one family per script. Fraunces is used **only** in the wordmark. Roles: display · h1 · h2 · h3 · title · body-lg · body (17px) · callout (15px) · footnote (13px, never essential copy). Each role has its own line-height and tracking; Arabic overrides add leading and remove tracking. |
| **Colour** | Light: warm off-white page, white cards, `bg-alt` for alternating sections. Dark: warm charcoal (never pure black) with four surface levels. Every text token is ≥ 4.5:1 on every surface in both themes (checked numerically). Product tones appear only on product surfaces and buttons. |
| **Shape** | Pill buttons; radii 12 (fields) · 16 · 22 (cards) · 30 (feature panels). 1px hairlines instead of heavy shadows. |
| **Controls** | Buttons 36 / 44 / 52px with primary · secondary · tone · ghost intents. Icon buttons 44×44, fields 52px. |
| **Icons** | Lucide only, 1.75 stroke, round caps and joins, 16/20/24px, chosen by meaning (e.g. cart = ShoppingCart, bank = Landmark, instant transfer = ArrowLeftRight, support = Headset). WhatsApp and social marks are the only brand glyphs. No emoji. |
| **Brand gesture** | The tri-colour square (magenta · azure · gold) from the wordmark is repeated in eyebrows and the loader, and nowhere else. |

### Accessibility checks (run after any visual change)
- axe-core, WCAG 2.2 AA plus best practice: 11 routes × EN/AR × light/dark × desktop/mobile → **0 violations**.
- Keyboard: every focus stop shows a ring; drawer and menu trap focus, close on Esc and return focus; tabs use arrow keys (RTL-aware).
- Targets: no control under 24px; primary controls are 44px or larger. Reduced motion is respected.

## Voice

Warm, short and honest — a person talking to a person. Arabic is **simple Egyptian colloquial**
(العامية المصرية البسيطة), written natively, not translated. Each product has a `moment` line (a relatable
"when you'd reach for it") used on cards. Keep new copy to one idea per section.

## Before launch — fill in `src/config/store.ts`

Everything not yet provided is `null` and shows as a clearly marked placeholder on the site:

- **Prices** — currently placeholders (185 / 220 / 260 EGP). Set real prices in `src/data/products.ts`, then set `pricesArePlaceholders: false`.
- **Delivery fee** — `shippingFee` (or `null` for "confirmed after ordering"), then `shippingFeeIsPlaceholder: false`.
- **Payment details** — Vodafone Cash wallet, InstaPay address/link, bank account. Disable any method with `enabled: false`.
- **Contact** — currently **temporary demo values** (`isDemo: true`): WhatsApp `+20 100 000 0000`, phone `+20 120 000 0000`, email `info@mbopharma.com`. They are labelled "Demo" on the site. Replace them with confirmed details and set `isDemo: false`. The numbers use an all-zero subscriber pattern to make it unlikely they reach a real person, but that isn't guaranteed, so don't share demo links publicly. The email domain must be registered and owned by the business before launch.
- **Social links**.
- **Policies** — `src/data/content.ts` contains draft templates with `[bracketed]` gaps for legal review.

## Content & claims (please review)

- Pack facts (formats, counts, taglines) are transcribed from the packaging images.
- Ginginorm ingredient functions use the wording supplied in the brief.
- Osteorelax nutrient functions use standard nutrient-function wording (as authorised by regulators such as EFSA). Please confirm they suit your Egyptian (EDA) registration.
- **Missing and marked as pending:** amounts per serving, official directions for use, the full list of MBO Immuno's 25 vitamins and minerals, MBO Immuno's format and pack size, manufacturing and certification details, company history, and real customer reviews.
- The ad posters in this folder make claims that were **intentionally not used** because they are unverified and some may not be permissible for supplements: blood-sugar balance, "up to 50%" fat-burn, weight loss, osteoporosis prevention, sleep, and hair loss.
- The logo is a typography-only wordmark (`src/components/Logo.tsx`): “mbo” in Fraunces (SOFT 100 · WONK 1 · opsz 144) with a tri-colour square full stop (Ginginorm magenta · Osteorelax azure · Immuno gold) and tracked “PHARMA”. Theme inks are `--logo-ink` / `--logo-sub` in `tokens.css`. For print or official use, outline it to vector from the same settings.

## Orders & payments — demo vs production

**Demo mode** (default; no `VITE_ORDER_API_URL`): orders are saved only in the visitor's browser and
nothing is sent or charged. A banner and checkout notes say so.

**Production:** copy `.env.example` to `.env` and set `VITE_ORDER_API_URL`. See `src/lib/orders.ts` for the contract:

- `POST {API}`: multipart with `order` (JSON) + optional `receipt` image → `{ "id": "..." }`
- `POST {API}/{id}/payment-reference`: `reference` + optional `receipt`

The backend must recalculate prices server-side, store customer data securely (Egypt PDPL, Law 151/2020),
notify the team and verify manual payments. No payment is processed in the browser. If you later want
automatic card/wallet payments, add a gateway such as Paymob or Fawry on the backend (API keys, HMAC
callback verification); the payment-method config already supports adding a method.

## Hosting

Static output in `dist/`. Because this is a single-page app, every path must fall back to `index.html`.
`public/_redirects` (Netlify) and `vercel.json` (Vercel) are included. For SEO-critical launches,
consider pre-rendering the routes.

## Image assets

`public/images/products/` holds transparent pack cut-outs, flat "front of pack" views and small
thumbnails, all generated from `Supplement Box Product Collage.png`. Original source files are left untouched.

## Troubleshooting: "buttons don't work / sections look broken" in dev

This happened once and was caused by stale dev servers, not by the code. Vite's native file watcher
missed some changes in this Windows folder, so long-running `npm run dev` processes served a mix of old
components and new styles. `vite.config.ts` now uses polling (`watch.usePolling`) so changes are never
missed. If it ever happens again:

1. Stop every running dev server (Ctrl + C in its terminal).
2. Run `npx vite --force` (clears the dependency cache) or `npm run dev`.
3. Hard-refresh the browser (Ctrl + Shift + R).

The production build (`npm run build` then `npm run preview`) compiles straight from disk and is never affected.

## Pre-launch checklist

**Requires real company information**
- [ ] Real prices (`src/data/products.ts`) → `pricesArePlaceholders: false`
- [ ] Delivery fee and coverage (`store.ts`, Shipping & returns page)
- [ ] Real WhatsApp, phone and email → `contact.isDemo: false`; working hours
- [ ] Vodafone Cash wallet, InstaPay address/link and bank details
- [ ] Social media links
- [ ] Directions for use and amount per serving for all three products
- [ ] MBO Immuno: full list of 25 vitamins and minerals, format, pack size
- [ ] Manufacturing, registration and certification details; company history
- [ ] Legal review of Privacy, Terms and Shipping & returns (`[bracketed]` gaps)
- [ ] Official logo vector for print and favicon variants
- [ ] Production domain in `store.siteUrl`

**Requires external integration**
- [ ] Order backend at `VITE_ORDER_API_URL` (server-side price check, storage, team notification, manual payment verification)
- [ ] Optional contact-form backend (`VITE_CONTACT_API_URL`); today the form hands off to WhatsApp or email
- [ ] Hosting with SPA fallback (`_redirects` / `vercel.json` are included); consider pre-rendering for SEO
- [ ] Optional: payment gateway (e.g. Paymob or Fawry) if automatic card or wallet payments are wanted
