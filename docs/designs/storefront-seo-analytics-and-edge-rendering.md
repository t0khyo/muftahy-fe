# Storefront SEO, Analytics & Edge Rendering

*   **Author:** Abdelrahman Eltokhy
*   **Status:** Proposed
*   **Date:** 2026-12-03

--------------------------------------------------------------------------------

## Overview

Muftahy is an online marketplace selling digital software licenses, game keys, and subscriptions in Egypt (`EGP`), supporting local payment methods (Vodafone Cash and InstaPay) with instant digital delivery. Its storefront (`apps/storefront`) is a client-side React 19 + Vite single-page app served as static files by Cloudflare Workers Assets (`apps/storefront/wrangler.jsonc`, `not_found_handling: single-page-application`). Every URL returns the same `index.html` with an empty `<div id="root">`, a fixed `<title>Muftahy</title>`, and `lang="en"`. Page content, titles, and meta tags only exist after JavaScript runs.

This design covers all frontend work needed before public launch so that search engines, social link previews, and AI search crawlers can read the storefront accurately, and so that traffic and conversions can be measured. It covers eight workstreams:

1.  Crawl control (`robots.txt`, `noindex`, hiding `/:lang/design` in production).
2.  Per-route titles, descriptions, canonical URLs, and `hreflang` tags via `<PageMeta />`.
3.  Structured data (JSON-LD) and `llms.txt`.
4.  Trust pages, contact metadata consistency, and i18n SEO keys.
5.  Sitemap generation in the Worker (consuming public backend list endpoints).
6.  Google Analytics 4 instrumentation.
7.  Bundle size, self-hosted fonts, image loading attributes, and cache headers.
8.  A Cloudflare Worker in front of the static assets that injects route-specific head metadata and JSON-LD into the HTML, returns real HTTP `404` responses, and handles the `/` language redirect.

Companion backend tasks (catalog SEO fields, Merchant Center feeds, IndexNow) and external console setup are tracked separately outside this specification.

## The Problem

**What crawlers and link previews see today.** Googlebot runs JavaScript, but with a delay, and only sees what the client renders. WhatsApp, Telegram, Facebook, X, LinkedIn, Discord, and most AI retrieval crawlers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`) do not run JavaScript. For every storefront URL they receive the same empty shell titled "Muftahy", with no description, no image, and no product data. A shared product link shows no product name, price, or picture.

**Wrong status codes.** Because Cloudflare Workers Assets serves `index.html` for every unknown path under `not_found_handling: single-page-application`, a missing product (`/en/products/does-not-exist`) or a typo URL returns HTTP `200`. Google treats these as soft 404s, which wastes crawl budget and can index error pages.

**No crawl control.** There is no `robots.txt` on the storefront. The admin app sends no `noindex` header or meta tag. The internal component showcase at `/:lang/design` ships in production. Cart, checkout, account, and auth pages have no `noindex`.

**Partial metadata.** `<PageMeta />` and JSON-LD helpers exist (`apps/storefront/src/components/seo/`) but are only used by the six static pages (`terms`, `privacy`, `refund-policy`, `delivery-policy`, `about`, `contact`). The home page sets `<title>` and description directly without canonical, `hreflang`, or Open Graph tags. Products, categories, product detail, search, cart, checkout, auth, account, and 404 pages set nothing. There is no default Open Graph image.

**The root redirect is JavaScript only.** `/` renders `<CatchAllRedirect />`, which picks `ar` or `en` in the browser. A crawler that does not run JavaScript sees an empty page at the site root.

**No measurement.** There is no analytics. The team cannot see traffic sources, product views, add-to-cart, checkout starts, or purchases, so it cannot judge whether SEO or marketing work is paying off.

**Slow first load.** The production build ships a 970 KB main chunk plus a 495 KB shared chunk (before gzip) because most routes are imported eagerly in `apps/storefront/src/app/router.tsx`. Fonts are loaded from three sources: 7 weights of IBM Plex Sans Arabic from Google Fonts in `index.html`, plus self-hosted Inter (all subsets) and Tajawal (`woff` and `woff2`) from `packages/ui/src/styles/globals.css`. This hurts Largest Contentful Paint on mobile networks in Egypt, and page speed is a ranking signal.

To resolve these gaps, this design finishes the in-app SEO configuration (crawl rules, per-route metadata, structured data, analytics, smaller bundles) and adds a Cloudflare Worker in front of static assets so non-JavaScript clients receive accurate head metadata, images, and HTTP status codes.

## Goals

*   Every storefront route renders a localized `<title>`, meta description, canonical URL, `hreflang` alternates (`ar`, `en`, `x-default`), and Open Graph/Twitter tags through `<PageMeta />`. Private and utility routes (`search`, `cart`, `checkout`, `login`, `register`, `forgot-password`, `account` pages, `404`, `design`) render `noindex`.
*   A client that does not run JavaScript (for example `curl -A "WhatsApp"`) requesting a product, category, home, or static page receives HTML whose `<title>`, description, `og:image`, canonical, and JSON-LD match that page, in the URL's language, with `<html lang>` and `dir` set accurately.
*   Unknown routes, unrecognized top-level path segments, missing static assets, and unknown product or category slugs return HTTP `404` from the edge, not `200` or `302`.
*   `/` returns an HTTP `302` redirect to `/ar` or `/en` based on `Accept-Language` and `CF-IPCountry`, defaulting to `/ar` when neither header specifies a preference.
*   `apps/storefront/public/robots.txt` exists; `apps/admin` sends `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow" />`; `/:lang/design` is unreachable in production builds.
*   Product detail pages emit `Product` + `Offer` JSON-LD; home emits `Organization`, `WebSite` (with `SearchAction`), and `FAQPage`; category and product pages emit `BreadcrumbList`. All validate with zero errors in Google's Rich Results Test.
*   GA4 records `page_view` on every client-side navigation and the e-commerce events `view_item_list`, `view_item`, `search`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, and `purchase` only when `VITE_GA_MEASUREMENT_ID` is set and visitor consent is accepted, and never sends keys, codes, tokens, emails, phone numbers, or order secrets.
*   No production JavaScript chunk exceeds 500 KB before gzip, and the storefront loads only self-hosted `Inter Variable` (Latin) and `IBM Plex Sans Arabic` (400, 500, 700), in `woff2` only.
*   Lighthouse mobile performance score of 80 or higher on `/ar` and `/en` (measured on the deployed site).

## Non-Goals

*   **Full server-side rendering or a framework migration** (React Router framework mode, Next.js, vinext). The Worker only rewrites `<head>` metadata, JSON-LD, and `<html lang dir>` in `index.html`; React still renders the page body on the client.
*   **Backend work.** Building catalog SEO fields, Merchant Center feeds, and IndexNow pings belong in `souq-muftah-backend`. This design only consumes existing public backend endpoints.
*   **External console setup** (Search Console, Bing Webmaster Tools, GA4 property, Merchant Center, Business Profile, backlinks).
*   **Writing final marketing copy and doing keyword research.** This design adds the i18n keys and wiring; final Arabic and English wording comes from external keyword mapping.
*   **SEO for the admin app** beyond blocking it from indexing.
*   **A full consent management platform.** Analytics uses a minimal consent gate around GA4 only (see Open Questions).
*   **GCC currencies or regions.** The storefront targets Egypt and `EGP` only for launch.

## Decisions Made

*   **Worker scope**: The Worker rewrites every HTML document request, for people and bots alike. Product and category pages use cached backend lookups with a timeout fallback.
*   **Shared metadata location**: `apps/storefront/src/seo/`, a plain TypeScript folder imported by both React and the Worker, enforced via `worker/tsconfig.json` (`no DOM`) and ESLint `no-restricted-imports` patterns.
*   **Sitemap**: The Worker serves `/sitemap.xml`, built from the existing public `GET /categories` and `GET /products` endpoints and cached for 1 hour.
*   **Analytics consent**: GA4 loads only after the visitor accepts a minimal consent banner (pending legal review in Open Questions).
*   **Default locale**: `x-default` resolves to `${siteUrl}/ar${subPath}` and the default fallback for `/` is `/ar`.
*   **Fonts**: Keep `IBM Plex Sans Arabic` (matching current UI rendering), self-host weights `400`, `500`, and `700` as `woff2` only, remove `@fontsource/tajawal` completely (`.woff` and `.woff2`), keep `Inter Variable` Latin `woff2` only, and update `docs/design-system.md` to match. Note that editing `packages/ui` and `pnpm-lock.yaml` requires explicit approval per `AGENTS.md` before implementation.
*   **Head-only Worker scope**: Worker output stays limited to head metadata, JSON-LD, status codes, and `/` redirects; minimal readable body HTML inside `#root` for non-JS crawlers and optional `/guides` routes are deferred to Future Improvements.

## Open Questions

*   **Legal confirmation of consent**: Confirm with counsel whether Egypt's Law 151 of 2020 requires the GA4 consent gate. If not required, removing the check in `analytics.ts` and deleting the banner component is straightforward.
*   **Category lookup cost**: `GET /categories/slug/:slug` returns the category with all of its products. A lighter backend projection (category fields only) would reduce edge transfer size; until available, the Worker relies on the 300-second Cache API TTL.

## Technical Plan (Architecture)

### Request flow

Currently Cloudflare Workers Assets serves `apps/storefront/dist` directly (`apps/storefront/wrangler.jsonc` has only an `assets` block). This design adds a Worker script (`apps/storefront/worker/index.ts`) with `main: "./worker/index.ts"`, `assets.binding: "ASSETS"`, `assets.html_handling: "none"`, `assets.not_found_handling: "none"`, and `assets.run_worker_first` excluding hashed bundles (`/assets/*`) and root static files (`/robots.txt`, `/llms.txt`, `/favicon.ico`, `/favicon.svg`, `/logo.svg`, `/logo-horizontal-ltr.svg`, `/logo-horizontal-rtl.svg`, `/og-default.jpg`). The Worker reads a non-secret runtime variable `API_BASE_URL` (for example `https://api.muftahy.com/api/v1`, normalized to end with `/api/v1`). `VITE_*` variables are build-time only and are not visible to the Worker.

```mermaid
flowchart TD
  R["Request"] --> W{"Worker: classify path"}
  W -->|"/"| RD["302 to /ar or /en (Accept-Language -> CF-IPCountry -> /ar, no-store)"]
  W -->|"/sitemap.xml"| SM["Build from GET /categories + GET /products, cache 1 h (503 on error)"]
  W -->|"/:lang/... document"| M["Match shared route table in src/seo/routes.ts"]
  W -->|"Unrecognized first segment or missing static path"| NFHR["HTMLRewriter: 404 noindex meta, status 404, no-cache"]
  M -->|"unknown pattern, or /design in production"| NFHR
  M -->|"product or category"| L["Validate slug + backend lookup (Cache API 5 min, 800 ms timeout, safeParse)"]
  L -->|"invalid slug or backend 404"| NFHR
  L -->|"timeout, 5xx, or parse error"| FBHR["HTMLRewriter: lang, dir, canonical, hreflang, fallback meta, status 200, no-store"]
  L -->|"ok"| HR["HTMLRewriter: lang, dir, title, meta, links, JSON-LD, status 200, no-cache"]
  M -->|"static, home, list, or noindex route"| HR
```

### Components

1.  **`apps/storefront/src/seo/` (shared plain TypeScript, no React, no DOM)**
    *   `routes.ts`: exports shared route path constants consumed by both `router.tsx` and the Worker, plus `matchRoute(pathname, options?)`, where `options` accepts `{ isDev?: boolean }`. Maps stripped sub-paths (`subPath`: the locale-stripped path such as `'/products/windows-11'`, or `''` for home) to `home`, `products`, `category`, `product`, `static` (`terms`, `privacy`, `refund-policy`, `delivery-policy`, `about`, `contact`), `noindex` (`search`, `cart`, `checkout`, `login`, `register`, `forgot-password`, and prefix `/account`), `design` (matched only when `isDev: true`, otherwise `unknown`), or `unknown`. Returns `{ lang: 'ar' | 'en', kind, slug?, subPath }` or `null` when the first segment is not `ar` or `en`.
    *   `meta.ts`: `buildRouteMeta(input)` returns `{ title, description, canonical, alternates: { ar, en, xDefault }, robots, og, twitter, htmlLang, htmlDir }`. It is the single source for route-level SEO tags and JSON-LD metadata. Reads static route strings from dedicated small locale slices `@workspace/i18n/seo-en` and `@workspace/i18n/seo-ar` (not the full app translation dictionaries). Strips rich-text HTML via `richTextToPlainText()` before truncating descriptions at a word boundary to 160 characters (`...`). Resolves localized product/category fields (`ar`: `name_ar || name`, `en`: `name_en || name`, same for `description_*`), resolves product images via `getProductMainImageUrl` -> `resolveStorageUrl(thumbnail_url)` -> `${siteUrl}/og-default.jpg` (categories use `${siteUrl}/og-default.jpg` with no price), points `xDefault` to `${siteUrl}/ar${subPath}`, and canonicalizes filter query parameters (`?category=`, `?deals=`, `?sort=`, `?search=`) on `/:lang/products` to `${siteUrl}/${lang}/products`.
    *   `structured-data.ts`: relocated from `apps/storefront/src/components/seo/structured-data.ts` (without `resolveSiteUrl()`, which remains client-only in `components/seo/site-url.ts`). Accepts explicit `siteUrl: string` and pure data inputs for `Organization`, `WebSite` (with `SearchAction` targeting `/{lang}/search?q={search_term_string}`), `BreadcrumbList`, `ContactPage`, `Product` + `Offer` (`sku`, decimal `effective_price`, `'EGP'`, `ItemAvailability` mapped as `in_stock` -> `InStock`, `preorder` -> `PreOrder`, `out_of_stock` -> `preorder_enabled ? PreOrder : OutOfStock`), and `FAQPage` (accepting `{ question, answer }[]` from the caller).
    *   `serialize.ts`: serializes meta tags with `data-edge-meta="meta"` and JSON-LD `<script>` tags with `data-edge-meta="jsonld"`. HTML-escapes all attribute values and escapes `<` in JSON-LD as `\u003c`. Also exports `serializeSitemapXml(entries, siteUrl)` with `xhtml:link` alternates (`ar`, `en`, `x-default`).
    *   Boundary enforcement: `apps/storefront/worker/tsconfig.json` (`lib: ["ES2022"]`, `moduleResolution: "bundler"`, `resolveJsonModule: true`, `types: ["@cloudflare/workers-types"]`, no `DOM`) includes `worker/**/*.ts` and `../src/seo/**/*.ts`. `apps/storefront/eslint.config.js` applies `no-restricted-imports` patterns (`react`, `react/*`, `react-dom`, `react-dom/*`, `react-router`, `react-router/*`, `@workspace/ui`, `@workspace/ui/*`, `@workspace/api`, `@workspace/api/*`, `@workspace/i18n/config`, `dompurify`) to `src/seo/**/*.ts` and overrides Worker globals/rules for `worker/**/*.ts`.

2.  **React side**
    *   `<PageMeta />` (`apps/storefront/src/components/seo/page-meta.tsx`) preserves its existing prop signature (`{ title, description, path, lang, noIndex?, ogType?, ogImage? }`) for backward compatibility with existing static-page callers, delegates tag derivation to `buildRouteMeta()`, and defaults `ogImage` to `/og-default.jpg`. Every storefront route renders `<PageMeta />` (indexable on home, products, category, product detail, and static pages; `noindex` on search, cart, checkout, auth, account, 404, and dev-only design).
    *   **Duplicate-tag cleanup**: edge-injected tags stay in `<head>` during initial boot and lazy chunk loading so there is no metadata gap. `<PageMeta />` removes `[data-edge-meta="meta"]` in a `useEffect` on commit, and `<JsonLd />` (plus a route-change effect in `RootLayout`) removes `[data-edge-meta="jsonld"]` on commit while React mounts and unmounts route `<JsonLd />` elements declaratively. Fallback tags in `index.html` also carry `data-edge-meta="meta"`.
    *   `/:lang/design` is registered in `router.tsx` only when `isDev` (`import.meta.env.DEV`) is true, with the dynamic `import()` guarded directly inside `if (isDev)`.

3.  **Worker (`apps/storefront/worker/index.ts`)**
    *   Static root files (`/robots.txt`, `/llms.txt`, `/favicon.*`, `/logo*.svg`, `/og-default.jpg`) and `/assets/*` bypass the Worker via `run_worker_first` negative patterns and are served directly by Cloudflare Assets using `public/_headers`. Missing static paths return HTTP `404` because `not_found_handling: "none"`.
    *   `/` redirect: returns HTTP `302` with `Cache-Control: no-store` and `Vary: Accept-Language, CF-IPCountry`. Decision order: (1) first supported `ar` or `en` language tag in `Accept-Language`; (2) if absent, `CF-IPCountry` in `['EG','SA','AE','KW','QA','BH','OM','JO','LB','IQ','SY','PS','YE','LY','TN','DZ','MA','SD','MR','SO','DJ','KM']` -> `/ar`, any other non-empty `CF-IPCountry` -> `/en`; (3) final default (including bots without headers) -> `/ar`.
    *   Unrecognized top-level segments (first segment neither `ar` nor `en`) return HTTP `404` with `seo.notFound` `noindex` metadata rewritten into `index.html` and `Cache-Control: no-cache`.
    *   Document requests under `/:lang/...`: fetch `/index.html` from `env.ASSETS` (`html_handling: "none"` prevents `308` redirects), then apply `HTMLRewriter` to set `<html lang dir>`, strip `[data-edge-meta]` placeholders, and append `serializeHeadTags(...)`.
    *   Backend lookups: validate product slugs against `SLUG_REGEX` (or UUID regex) and category slugs against `SLUG_REGEX` before calling `GET {API_BASE_URL}/products/slug/${encodeURIComponent(slug)}` or `GET {API_BASE_URL}/categories/slug/${encodeURIComponent(slug)}` (invalid slugs return HTTP `404` immediately without calling the backend). Validate responses with `@workspace/domain` `.safeParse()`. Cache HTTP `200` responses in `caches.default` for 300 seconds and HTTP `404` for 60 seconds, with an 800 ms `AbortSignal.timeout`. On timeout, 5xx, missing `API_BASE_URL`, or parse failure, still run `HTMLRewriter` for URL-derived `<html lang dir>`, `canonical`, `hreflang`, and `seo.productFallback`/`seo.categoryFallback` tags with status `200` and `Cache-Control: no-store`.
    *   Worker `Organization` JSON-LD on home omits `/settings/public` (`settings` is optional in `buildOrganizationJsonLd`) to avoid an extra edge request; client `HomePage` enriches `Organization` JSON-LD with `usePublicSettings()`.
    *   `/sitemap.xml`: calls `GET {API_BASE_URL}/categories` and `GET {API_BASE_URL}/products` (matching `HttpProductAdapter`'s unpaginated array contract, 2000 ms timeout, `.safeParse()`), combines active categories and products with core/static routes in both languages with `xhtml:link` alternates (`ar`, `en`, `x-default`), caches HTTP `200` output for 3600 seconds in `caches.default`, and returns HTTP `503` without caching on backend failure.

4.  **Crawl files (`public/`)**
    *   `apps/storefront/public/robots.txt`: allows public routes, disallows transactional/private/design routes in `ar` and `en`, includes explicit `User-agent:` + `Allow: /` rules for `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, and `Bingbot`, and declares `Sitemap: https://muftahy.com/sitemap.xml`.
    *   `apps/admin`: adds `X-Robots-Tag: noindex, nofollow` for `/*` in `apps/admin/public/_headers` alongside `<meta name="robots" content="noindex, nofollow" />` in `apps/admin/index.html` (omitting `Disallow: /` in `robots.txt` so crawlers can read the `noindex` directive).
    *   `apps/storefront/public/llms.txt`: Markdown summary of Muftahy (Egypt/`EGP`, Vodafone Cash, InstaPay, instant digital delivery, refund and delivery policies, canonical `ar`/`en` links).
    *   `apps/storefront/public/og-default.jpg`: 1200x630 static fallback Open Graph image exported from Muftahy's logo and design-system palette.

5.  **Analytics (`apps/storefront/src/lib/analytics.ts` + consent)**
    *   A consent banner component (shadcn `Card` + `Button`, localized via `react-i18next`, RTL-safe, `try/catch` around `localStorage['muftahy-analytics-consent']`) renders only when `VITE_GA_MEASUREMENT_ID` is set. `gtag.js` is initialized with `gtag('config', id, { send_page_view: false })` only when `VITE_GA_MEASUREMENT_ID` is set and consent is `'accepted'`.
    *   A typed `track(event, params)` discriminated union enforces an explicit compile-time allowlist of non-PII field names: `page_view` (query-stripped `page_location: ${origin}${pathname}`, `page_path`, `page_title`, `language`), `view_item_list`, `view_item`, `search` (`search_term`), `add_to_cart`, `remove_from_cart`, `begin_checkout`, and `purchase` (`transaction_id: order.id`, `value` string, `currency: 'EGP'`, items).
    *   `page_view` fires from `root-layout.tsx`; `add_to_cart` / `remove_from_cart` fire from `use-cart.ts` (capturing removed item metadata in `useRemoveCartItem.onMutate` context and formatting `unitPrice.toFixed(2)`); `begin_checkout` (once per mount) and `purchase` (on `checkoutMutation` resolution) fire from `checkout-route.tsx`; catalog events fire from `products-route.tsx`, `category-catalog-page.tsx`, `product-detail-page.tsx`, and `search-route.tsx`.

6.  **Performance**
    *   Route-level `React.lazy` for every route except `HomeRoute` (kept eager to avoid a lazy-load round-trip on landing). Measure `apps/storefront/dist/assets/*.js` after lazy splitting and font cleanup; keep `apps/storefront/vite.config.ts` unchanged unless any chunk still exceeds 500 KB uncompressed.
    *   Fonts: remove external Google Fonts `<link>` tags from `apps/storefront/index.html` and `apps/admin/index.html`. Self-host `IBM Plex Sans Arabic` (`400`, `500`, `700`) and `Inter Variable` (Latin only) via explicit `@font-face` rules pointing directly to `.woff2` files in `packages/ui/src/styles/globals.css`, removing `@fontsource/tajawal` (`.woff` and `.woff2`) and `"Tajawal"` from lines `16` and `234`. Update `docs/design-system.md`.
    *   Hero banner gets `fetchPriority="high"`; `ProductCard` wires its existing `priority` prop to `loading={priority ? 'eager' : 'lazy'}` alongside `decoding="async"`.
    *   `apps/storefront/public/_headers`: keeps `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` and sets `public, max-age=86400` on root static files (`/robots.txt`, `/llms.txt`, `/favicon.*`, `/logo*.svg`, `/og-default.jpg`).

### Data flow for a shared product link

1.  WhatsApp requests `https://muftahy.com/ar/products/windows-11-pro`.
2.  The Worker matches `product`, validates `windows-11-pro` against `SLUG_REGEX`, checks `caches.default`, and on a miss calls `GET {API_BASE_URL}/products/slug/windows-11-pro` (800 ms limit) and validates with `productResponseSchema.safeParse()`.
3.  `buildRouteMeta()` produces the Arabic title (`name_ar || name`), a plain-text description stripped via `richTextToPlainText()` and truncated at word boundary to 160 characters, resolved `og:image` (`getProductMainImageUrl` -> `thumbnail_url` -> `/og-default.jpg`), canonical `/ar/products/windows-11-pro`, `x-default` `/ar/products/windows-11-pro`, and `Product` + `Offer` JSON-LD (`effective_price`, `'EGP'`, mapped `ItemAvailability`).
4.  `HTMLRewriter` writes these tags with `data-edge-meta="meta"` / `data-edge-meta="jsonld"`, sets `lang="ar" dir="rtl"`, and returns status `200` with `Cache-Control: no-cache`.
5.  A browser making the same request boots React; once `<PageMeta />` and `<JsonLd />` commit, they remove `[data-edge-meta="meta"]` and `[data-edge-meta="jsonld"]`, leaving only React's identical head tags.

## Alternatives Considered

### Alternative A: Rewrite metadata only for known bot User-Agents

*   **Pros**: Human visitors never wait on an edge backend lookup; fewer Worker subrequests.
*   **Cons**: User-Agent allowlists drift and miss new crawlers or preview clients; humans and bots see different status codes (dynamic rendering), making bot-only bugs harder to detect.
*   **Reason for Rejection**: One code path keeps status codes and metadata identical for every client, while the Cache API and 800 ms timeout bound latency.

### Alternative B: Rewrite with fixed per-route metadata only (no backend calls)

*   **Pros**: Zero backend dependency at the edge and zero lookup latency.
*   **Cons**: Shared product and category links show no product name, price, or image, and unknown slugs still return HTTP `200` soft 404s.
*   **Reason for Rejection**: Fails the product-preview and real HTTP `404` launch goals.

### Alternative C: Full server-side rendering or prerendering (React Router framework mode, Vite SSR, vinext)

*   **Pros**: Crawlers and AI bots receive full page body HTML without client hydration cleanup.
*   **Cons**: Requires migrating routing, TanStack Query data loading, i18n, deployment, and tests across the entire storefront before launch.
*   **Reason for Rejection**: Out of scope for launch; head metadata, JSON-LD, and real status codes cover immediate indexing and social preview needs (see Future Improvements).

### Alternative D: Separate metadata logic in the Worker and in `<PageMeta />`

*   **Pros**: Worker and React code evolve independently; fastest initial implementation.
*   **Cons**: Duplicate title, canonical, `hreflang`, and JSON-LD rules drift between edge HTML and client rendering.
*   **Reason for Rejection**: A shared plain-TypeScript builder in `apps/storefront/src/seo/` prevents drift structurally rather than relying on parity tests alone.

### Alternative E: A new workspace package `packages/seo` for shared metadata logic

*   **Pros**: Enforces a hard package boundary matching existing `packages/*`.
*   **Cons**: Adds a seventh workspace package (`package.json`, `tsconfig`, `docs/Architecture.md` changes) for code consumed only by `apps/storefront`.
*   **Reason for Rejection**: `worker/tsconfig.json` (no `DOM`) and ESLint `no-restricted-imports` patterns enforce the same boundary inside `apps/storefront` with less workspace overhead.

### Alternative F: Serve `/sitemap.xml` from the backend or generate it at build time

*   **Pros**: Backend-served sits next to the database; build-time has zero runtime cost.
*   **Cons**: Backend-served requires new backend endpoints and reverse-proxy routing on the storefront domain; build-time goes stale between deploys.
*   **Reason for Rejection**: The storefront Worker already exists in this design and can build `/sitemap.xml` directly from existing public `GET /categories` and `GET /products` endpoints with a 1-hour cache.

### Alternative G: Load GA4 without a consent gate

*   **Pros**: Captures analytics for every visitor without opt-in drop-off.
*   **Cons**: May conflict with Egypt's Law 151 of 2020 prior to legal review.
*   **Reason for Rejection**: Keeping the consent gate is the cautious pre-legal-review posture (see Open Questions).

### Alternative H: Switch the Arabic font to Tajawal to match `docs/design-system.md`

*   **Pros**: Matches existing design-system documentation without editing `docs/design-system.md`.
*   **Cons**: Visibly changes the Arabic typography rendered across storefront and admin (`IBM Plex Sans Arabic`).
*   **Reason for Rejection**: Keeping `IBM Plex Sans Arabic` preserves current visual design while self-hosting only weights `400`, `500`, and `700` as `woff2`.

## Risks & Mitigations

*   **Backend outage, latency spike, or schema drift on product/category pages**: Mitigated by 800 ms `AbortSignal.timeout`, Zod `.safeParse()`, and always running `HTMLRewriter` for URL-derived `<html lang dir>`, `canonical`, `hreflang`, and fallback meta tags with `Cache-Control: no-store`. Note that slug `404`s temporarily degrade to `200` during backend outages.
*   **`caches.default` per-PoP isolation and `*.workers.dev` no-op**: Cloudflare's Cache API caches per datacenter and does not persist on `*.workers.dev` preview hostnames. Mitigated by verifying cache behavior on the custom production domain and accepting up to 300 s of stale price/stock preview metadata after catalog edits.
*   **`/sitemap.xml` catalog growth ceiling**: Single unpaginated `GET /products` calls work for the launch catalog but will eventually hit payload or timeout limits as SKU counts grow. Mitigated by returning `503` (never caching truncated sitemaps) and migrating to backend-served or `<sitemapindex>` generation once active products exceed ~1,000.
*   **GA4 query-parameter PII leakage**: Automatic `gtag` URL capture could leak reset tokens or search inputs. Mitigated by `send_page_view: false`, query-stripped `page_location`, and compile-time allowlisted event payloads.

## Non-Functional Requirements

*   **Security & Privacy**: Attribute values and JSON-LD `<` characters (`\u003c`) are escaped in `src/seo/serialize.ts`; slugs are validated against `SLUG_REGEX` (or UUID) before Worker fetches; GA4 never receives keys, codes, tokens, emails, phone numbers, or query strings; admin sends `X-Robots-Tag: noindex, nofollow` on every response.
*   **Performance Budget**: Target <= 500 KB uncompressed per JS chunk (enforced at build verification), zero `.woff` or non-Latin Inter font files emitted, and Lighthouse Mobile >= 80 on `/ar` and `/en`.
*   **Rollout & Rollback**: Set non-secret runtime variable `API_BASE_URL` on the `muftahy-storefront` Cloudflare Worker before deploying the updated `wrangler.jsonc`; if `API_BASE_URL` is unset, the Worker skips backend lookups and returns URL-level rewritten HTML with HTTP `200` (and `503` on `/sitemap.xml`). `VITE_GA_MEASUREMENT_ID` is optional; when unset, the consent banner and GA4 remain inactive. Rollback to static-only assets requires reverting `main`, `run_worker_first`, `html_handling`, and `not_found_handling` in `apps/storefront/wrangler.jsonc` and redeploying.

## Additional Resources

*   `docs/Architecture.md`: monorepo dependency boundaries, directory structure, and i18n/security rules.
*   `docs/design-system.md`: typography, token, and theming specification.
*   `temp/seo-frontend-todo.md`, `temp/seo-backend-todo.md`, `temp/seo-external-todo.md`: transient local (gitignored) planning checklists.

## Future Improvements

*   **Full SSR or Prerendering for Body Content**: Migrate public catalog routes (`HomeRoute`, `ProductsRoute`, `CategoryRoute`, `ProductDetailRoute`) to SSR or build-time prerendering so non-JS AI crawlers can read full page body copy, not just head metadata and JSON-LD.
*   **Lightweight Category Metadata Endpoint & Scalable Sitemap**: Add a lightweight backend projection (`GET /categories/slug/:slug?include_products=false`) and migrate `/sitemap.xml` to a backend endpoint or `<sitemapindex>` once active products exceed ~1,000.
*   **Evergreen Bilingual Activation Guides (`/guides`)**: Add dedicated Arabic and English activation and troubleshooting guide routes linked from `llms.txt` and `robots.txt`.
*   **Automated Lighthouse & Metadata CI Check**: Add a Playwright + Lighthouse CI check against preview builds to catch missing `<PageMeta />`, duplicate head tags, or chunks exceeding 500 KB.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Work is partitioned into four independently buildable and testable phases (one concern per PR per `AGENTS.md`). Every phase leaves `pnpm typecheck`, `pnpm lint`, `pnpm exec turbo test --concurrency=1`, and `pnpm build` green.

### Phase 1: Shared SEO Core, Route Metadata, JSON-LD & Static Crawl Files

#### 1. `packages/domain/src/rich-text/rich-text.ts` (Modify)
*   **Type / Scope**: Domain rich-text helper.
*   **Proposed Changes**: Replace `typeof window === 'undefined'` on line `114` with `typeof globalThis === 'undefined' || !('window' in globalThis)` so `@workspace/domain` schemas and `richTextToPlainText` compile under `lib: ["ES2022"]` without `DOM`.

#### 2. `packages/domain/src/media/storage-url.ts` (Create) and `packages/api/src/factory.ts` (Modify)
*   **Type / Scope**: Pure media URL resolution helper + API factory re-export.
*   **Proposed Changes**: Move pure `resolveStorageUrl(pathOrUrl, baseURL)` and `getProductMainImageUrl(product, baseURL)` from `packages/api/src/factory.ts` into `packages/domain/src/media/storage-url.ts` (exporting `./media/*` in `packages/domain/package.json` if not already exported) and re-export/delegate from `packages/api/src/factory.ts` so `apps/storefront/src/seo/` can resolve relative storage URLs without importing `@workspace/api`.

#### 3. `packages/i18n/src/locales/seo-en.json` (Create), `packages/i18n/src/locales/seo-ar.json` (Create), `packages/i18n/package.json` (Modify), `packages/i18n/src/config.ts` (Modify), `packages/i18n/src/locales/en.json` (Modify), and `packages/i18n/src/locales/ar.json` (Modify)
*   **Type / Scope**: Dedicated small SEO locale slices and i18n namespace registration.
*   **Proposed Changes**: Create `seo-en.json` and `seo-ar.json` holding `title` (~50-60 chars) and `description` (~140-160 chars) for `home`, `products`, `categoryFallback`, `productFallback`, `search`, `cart`, `checkout`, `login`, `register`, `forgotPassword`, `account`, `notFound`, `terms`, `privacy`, `refundPolicy`, `deliveryPolicy`, `about`, and `contact`. Export `./seo-en` and `./seo-ar` in `packages/i18n/package.json` and register `'seo'` in `ns` in `packages/i18n/src/config.ts` line `81` so client components and the Worker share one lightweight source of truth. Align Name, Address, Phone (NAP) footer strings in `en.json`/`ar.json` if needed.

#### 4. `apps/storefront/src/seo/routes.ts`, `apps/storefront/src/seo/meta.ts`, `apps/storefront/src/seo/structured-data.ts`, `apps/storefront/src/seo/serialize.ts`, and `apps/storefront/src/seo/seo.test.ts` (Create)
*   **Type / Scope**: Plain TypeScript SEO core (no React/DOM imports) and unit tests.
*   **Proposed Changes**:
    *   `routes.ts`: export shared route path constants and `matchRoute(pathname, options?)` returning `{ lang: 'ar' | 'en', kind, slug?, subPath }` or `null`, treating `design` as `unknown` unless `options?.isDev === true`, and matching `noindex` prefixes (`/account`, `/search`, `/cart`, `/checkout`, `/login`, `/register`, `/forgot-password`).
    *   `meta.ts`: export `buildRouteMeta(input)` reading `@workspace/i18n/seo-en` and `@workspace/i18n/seo-ar`, stripping product/category HTML via `richTextToPlainText()` before word-boundary 160-char truncation (`...`), applying localized field fallbacks (`name_ar || name`, `name_en || name`), resolving image fallbacks (`getProductMainImageUrl` -> `resolveStorageUrl(thumbnail_url)` -> `${siteUrl}/og-default.jpg`; categories use `${siteUrl}/og-default.jpg` with no price), setting `xDefault: ${siteUrl}/ar${subPath}`, and using `seo.notFound` + `noIndex: true` for `404`.
    *   `structured-data.ts`: relocate `buildBreadcrumbListJsonLd`, `buildOrganizationJsonLd`, and `buildContactPageJsonLd` here (without `resolveSiteUrl`); add `buildWebSiteJsonLd` (`SearchAction`), `buildProductJsonLd` (`Product` + `Offer` with `in_stock` -> `InStock`, `preorder` -> `PreOrder`, `out_of_stock` -> `preorder_enabled ? PreOrder : OutOfStock`), and `buildFaqPageJsonLd(items: Array<{ question: string; answer: string }>)`.
    *   `serialize.ts`: export `serializeHeadTags(meta, jsonLdList)` tagging meta/link/title with `data-edge-meta="meta"` and JSON-LD `<script>` with `data-edge-meta="jsonld"`, HTML-escaping attributes and escaping `<` as `\u003c`; export `serializeSitemapXml(entries, siteUrl)` with `xhtml:link` alternates.
    *   `seo.test.ts`: unit-test `matchRoute`, `buildRouteMeta` (static, product with HTML description + relative image, category, `noindex`, `404`, `isDev: false`), all JSON-LD builders, `serializeHeadTags` XSS escaping, and `serializeSitemapXml`.

#### 5. `apps/storefront/src/components/seo/structured-data.ts` (Delete), `apps/storefront/src/components/seo/site-url.ts` (Create), `apps/storefront/src/components/seo/page-meta.tsx` (Modify), `apps/storefront/src/components/seo/json-ld.tsx` (Modify), and `apps/storefront/src/components/seo/page-meta.test.tsx` (Modify)
*   **Type / Scope**: Client SEO primitives and tests.
*   **Proposed Changes**: Move `resolveSiteUrl()` into client-only `site-url.ts`; delete old `components/seo/structured-data.ts`; refactor `<PageMeta />` to delegate to `buildRouteMeta()` while preserving `PageMetaProps` (`{ title, description, path, lang, noIndex?, ogType?, ogImage? }`), defaulting `ogImage` to `/og-default.jpg`, and clearing `[data-edge-meta="meta"]` in `useEffect` on commit; update `<JsonLd />` to clear `[data-edge-meta="jsonld"]` on commit; update `page-meta.test.tsx` imports from `./structured-data` to `../../seo/structured-data` and test default `og:image`, `noindex`, and edge-meta cleanup.

#### 6. Static Pages & All Remaining Storefront Routes (Modify)
*   **Files**:
    *   `apps/storefront/src/features/static-pages/components/about-page.tsx`, `apps/storefront/src/features/static-pages/components/contact-page.tsx`, `apps/storefront/src/features/static-pages/components/static-page-layout.tsx` (update `structured-data` import to `../../../seo/structured-data` and read SEO strings from the `'seo'` i18n namespace).
    *   `apps/storefront/src/features/home/components/home-page.tsx`: replace inline `<title>`/`<meta>` with `<PageMeta />`, fetch `usePublicSettings()` for `buildOrganizationJsonLd`, and emit `Organization`, `WebSite`, and `FAQPage` (passing translated FAQ entries from `DEFAULT_HOME_CONFIG`) via `<JsonLd />`.
    *   `apps/storefront/src/routes/products-route.tsx`: render indexable `<PageMeta />` with canonical always set to `/${currentLang}/products` (stripping `?category=`, `?deals=`, `?sort=`, `?search=`) while including the active category label in `<title>`.
    *   `apps/storefront/src/features/products/pages/category-catalog-page.tsx`: narrow `lang` via `isSupportedLanguage`, render fallback `<PageMeta />` while `isLoading`, `noIndex` (`seo.notFound`) when `category` is `null`, and category `<PageMeta />` + `BreadcrumbList` `<JsonLd />` when loaded.
    *   `apps/storefront/src/features/products/pages/product-detail-page.tsx`: narrow `lang` via `isSupportedLanguage`, render fallback `<PageMeta />` while `isLoading`, `noIndex` (`seo.notFound`) when `product` is `null`, and product `<PageMeta />` (`ogImage: coverImageUrl`) + `Product`/`Offer` and `BreadcrumbList` `<JsonLd />` when loaded.
    *   `apps/storefront/src/routes/search-route.tsx`, `apps/storefront/src/routes/cart-route.tsx`, `apps/storefront/src/routes/checkout-route.tsx`, `apps/storefront/src/routes/login-route.tsx`, `apps/storefront/src/routes/register-route.tsx`, `apps/storefront/src/routes/forgot-password-route.tsx`, `apps/storefront/src/routes/account-layout-route.tsx`, `apps/storefront/src/routes/not-found-route.tsx`, `apps/storefront/src/routes/design-route.tsx`: render `<PageMeta noIndex ... />` (narrowing `lang` via `isSupportedLanguage` in `cart-route.tsx` and `checkout-route.tsx`).

#### 7. Static Crawl Files, Social Image, SVG Cleanup, Admin Indexing & Docs (Create / Modify)
*   **Files**:
    *   Create `apps/storefront/public/robots.txt` (allow public routes, disallow transactional/private/design routes in `ar`/`en`, explicit `Allow: /` rules for `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Bingbot`, and `Sitemap: https://muftahy.com/sitemap.xml`).
    *   Create `apps/storefront/public/llms.txt` (Muftahy Egypt/`EGP`, Vodafone Cash, InstaPay, instant delivery, refund and delivery policies, canonical `ar`/`en` links).
    *   Create `apps/storefront/public/og-default.jpg` (1200x630 static brand image exported from Muftahy's logo and design-system palette).
    *   Modify `apps/storefront/public/favicon.svg`, `apps/storefront/public/logo.svg`, `apps/storefront/public/logo-horizontal-ltr.svg`, `apps/storefront/public/logo-horizontal-rtl.svg`, and `apps/storefront/src/assets/logo.svg` to remove Illustrator `<title>Asset 1/2/3</title>` elements.
    *   Modify `apps/admin/index.html` (`<meta name="robots" content="noindex, nofollow" />`) and `apps/admin/public/_headers` (add `X-Robots-Tag: noindex, nofollow` under `/*`).
    *   Modify `docs/Architecture.md` Section 4 to document `apps/storefront/src/seo/` and `apps/storefront/worker/`.
*   **Phase 1 Checkpoint**: `pnpm typecheck && pnpm lint && pnpm exec turbo test --concurrency=1 && pnpm build`.

---

### Phase 2: Cloudflare Worker Edge Layer

#### 8. `apps/storefront/worker/tsconfig.json`, `apps/storefront/worker/index.ts`, and `apps/storefront/worker/index.test.ts` (Create)
*   **Type / Scope**: Worker TS config, edge runtime entrypoint, and unit tests.
*   **Proposed Changes**:
    *   `worker/tsconfig.json`: explicit strict compiler options (`target: "ES2022"`, `lib: ["ES2022"]`, `module: "ESNext"`, `moduleResolution: "bundler"`, `resolveJsonModule: true`, `verbatimModuleSyntax: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noEmit: true`, `types: ["@cloudflare/workers-types"]`) including `worker/**/*.ts` and `../src/seo/**/*.ts`.
    *   `worker/index.ts`:
        *   `/` redirect (`302`, `Cache-Control: no-store`, `Vary: Accept-Language, CF-IPCountry`) using `Accept-Language` -> `CF-IPCountry` Arabic country list (`/ar`) / other non-empty country (`/en`) -> default `/ar`.
        *   Unrecognized top-level segments -> `404` with `HTMLRewriter` `seo.notFound` `noindex` meta and `Cache-Control: no-cache`.
        *   `/sitemap.xml`: fetch `GET {API_BASE_URL}/categories` and `GET {API_BASE_URL}/products` (2000 ms timeout, `.safeParse()`), serialize with `serializeSitemapXml()`, cache `200` for 3600 s in `caches.default`, return `503` without caching on error.
        *   `/:lang/...` document requests: match via `matchRoute(pathname, { isDev: false })`; validate product/category slugs against `SLUG_REGEX` (or UUID for `products`) + `encodeURIComponent`; fetch backend with 800 ms `AbortSignal.timeout`, `.safeParse()`, and `caches.default` (300 s on `200`, 60 s on `404`); always run `HTMLRewriter` against `/index.html` (`Cache-Control: no-cache` on `200`/`404`, `no-store` on degraded timeout/5xx fallback).
    *   `worker/index.test.ts`: include `// @vitest-environment node`, explicit `vitest` imports, and injected/stubbed `HTMLRewriter` + in-memory `Cache` test doubles covering `/` redirects, unrecognized-prefix `404`, `/design` `404`, `ar`/`en` product & static rewrites, invalid-slug `404`, 800 ms timeout fallback retaining `lang="ar" dir="rtl"`, and `/sitemap.xml` `200`/`503` + caching.

#### 9. `apps/storefront/wrangler.jsonc`, `apps/storefront/.dev.vars.example`, `.gitignore` (repo root), `apps/storefront/eslint.config.js`, `apps/storefront/public/_headers`, `apps/storefront/index.html`, `apps/storefront/package.json`, and `pnpm-lock.yaml` (Modify / Create)
*   **Type / Scope**: Worker deployment config, ESLint boundaries, document shell, and Worker type dependencies (`pnpm-lock.yaml` requires explicit author approval per `AGENTS.md`).
*   **Proposed Changes**:
    *   `apps/storefront/wrangler.jsonc`: add `"main": "./worker/index.ts"`, `"assets": { "directory": "./dist", "binding": "ASSETS", "html_handling": "none", "not_found_handling": "none", "run_worker_first": ["/*", "!/assets/*", "!/robots.txt", "!/llms.txt", "!/favicon.ico", "!/favicon.svg", "!/logo.svg", "!/logo-horizontal-ltr.svg", "!/logo-horizontal-rtl.svg", "!/og-default.jpg"] }`, and `"vars": { "SITE_URL": "https://muftahy.com" }`.
    *   `apps/storefront/.dev.vars.example` & repo-root `.gitignore`: document `API_BASE_URL=http://localhost:8000/api/v1`; ignore `.dev.vars` and unignore `!.dev.vars.example`.
    *   `apps/storefront/eslint.config.js`: add `no-restricted-imports` `patterns` on `src/seo/**/*.ts` blocking React/DOM/API/i18n-config/dompurify imports, and add a `worker/**/*.ts` override using `globals.serviceworker` with `react-hooks`/`react-refresh` disabled.
    *   `apps/storefront/public/_headers`: keep `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` and add `Cache-Control: public, max-age=86400` on `/robots.txt`, `/llms.txt`, `/favicon.ico`, `/favicon.svg`, `/logo.svg`, `/logo-horizontal-ltr.svg`, `/logo-horizontal-rtl.svg`, and `/og-default.jpg`.
    *   `apps/storefront/index.html`: add `data-edge-meta="meta"` on fallback `<title>`, default `<meta name="description">`, and default Open Graph/Twitter tags targeting `/og-default.jpg`.
    *   `apps/storefront/package.json` & `pnpm-lock.yaml`: add `@cloudflare/workers-types` (`^4.20260000.0` or latest v4) and `wrangler` (`^4.0.0`) as devDependencies; update `typecheck` to `"tsc -b --noEmit && tsc -p worker/tsconfig.json --noEmit"`.
*   **Phase 2 Checkpoint**: `pnpm typecheck && pnpm lint && pnpm exec turbo test --concurrency=1 && pnpm build`, plus `wrangler dev` `curl -i` checks.

---

### Phase 3: Bundle Splitting, Dev Gating, Self-Hosted Fonts & Asset Cleanup

#### 10. `apps/storefront/src/app/lazy-routes.tsx` (Create), `apps/storefront/src/app/router.tsx` (Modify), and `apps/storefront/src/app/router.test.tsx` (Modify)
*   **Type / Scope**: Lazy route boundaries, dev-only gating, and route parity tests.
*   **Proposed Changes**:
    *   Create `apps/storefront/src/app/lazy-routes.tsx` wrapping `ProductsRoute` (`products-route.tsx`), `CategoryRoute` (`category-route.tsx`), `ProductDetailRoute` (`product-detail-route.tsx`), `SearchRoute` (`search-route.tsx`), `CartRoute` (`cart-route.tsx`), `CheckoutRoute` (`checkout-route.tsx`), `LoginRoute` (`login-route.tsx`), `RegisterRoute` (`register-route.tsx`), `ForgotPasswordRoute` (`forgot-password-route.tsx`), `NotFoundRoute` (`not-found-route.tsx`), and all 8 account route modules (`account-layout-route.tsx`, `account-index-route.tsx`, `profile-route.tsx`, `orders-route.tsx`, `order-detail-route.tsx`, `keys-route.tsx`, `support-route.tsx`, `ticket-thread-route.tsx`) in `React.lazy` + `<Suspense fallback={<RouteLoadingFallback />}>` (using `DetailSkeleton` on product detail and a minimal centered spinner/skeleton fallback on other routes). Do **not** import `design-route.tsx` unconditionally in `lazy-routes.tsx`.
    *   Update `apps/storefront/src/app/router.tsx` to export `createStorefrontRoutes(isDev = import.meta.env.DEV)`, keeping `HomeRoute` eager to avoid a lazy-load round-trip on the landing route, consuming shared route path constants from `src/seo/routes.ts`, and placing the dynamic `import('../routes/design-route')` strictly inside `if (isDev)`.
    *   Update `apps/storefront/src/app/router.test.tsx` to test `createStorefrontRoutes(false)` (asserting `/:lang/design` resolves to `NotFoundRoute`) and assert route-table parity between `createStorefrontRoutes(false)` and `matchRoute`.

#### 11. `apps/storefront/src/features/home/components/hero-section.tsx` (Modify) and `apps/storefront/src/features/products/components/product-card.tsx` (Modify)
*   **Type / Scope**: Image loading attributes.
*   **Proposed Changes**: Add `fetchPriority="high"` to `heroBanner` `<img>` in `hero-section.tsx`; wire `loading={priority ? 'eager' : 'lazy'}` alongside `decoding="async"` in `product-card.tsx`.

#### 12. `packages/ui/package.json` (Modify), `packages/ui/src/styles/globals.css` (Modify), `docs/design-system.md` (Modify), `apps/storefront/index.html` (Modify), `apps/admin/index.html` (Modify), `pnpm-lock.yaml` (Modify), and Unused Starter Asset Deletions
*   **Type / Scope**: Font self-hosting (`packages/ui` and `pnpm-lock.yaml` edits require explicit approval per `AGENTS.md`), documentation, and asset cleanup.
*   **Proposed Changes**:
    *   In `packages/ui/package.json`, add `@fontsource/ibm-plex-sans-arabic` (`^5.2.0`) and remove `@fontsource/tajawal`.
    *   In `packages/ui/src/styles/globals.css`, replace `@import "@fontsource-variable/inter/wght.css"` and `@import "@fontsource/tajawal/arabic-*.css"` with explicit `@font-face` rules pointing directly to `@fontsource-variable/inter/files/inter-latin-wght-normal.woff2` (`format('woff2-variations')`) and `@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-{400,500,700}-normal.woff2` (`format('woff2')`). Remove `"Tajawal"` from `--font-sans` (`line 16`) and `html[lang="ar"] body` (`line 234`), and remove unused `.ibm-plex-sans-arabic-*` and `.tajawal-*` helper classes.
    *   Remove external Google Fonts `<link>` tags from `apps/storefront/index.html` and `apps/admin/index.html`.
    *   Update `docs/design-system.md` Section 5 to specify self-hosted `Inter Variable` (Latin `woff2`) and `IBM Plex Sans Arabic` (`400`, `500`, `700`, `woff2` only).
    *   Delete unused starter assets: `apps/storefront/src/assets/vite.svg`, `apps/storefront/src/assets/react.svg`, `apps/storefront/src/assets/hero.png`, and `apps/storefront/public/icons.svg`.
*   **Phase 3 Checkpoint**: `pnpm typecheck && pnpm lint && pnpm exec turbo test --concurrency=1 && pnpm build`. Inspect `apps/storefront/dist/assets/` to verify zero `.woff` files, zero non-Latin Inter `.woff2` files, zero `design-route` chunks, and all JS chunks <= 500 KB uncompressed (only add `build.rolldownOptions.output.codeSplitting` in `apps/storefront/vite.config.ts` if any chunk exceeds 500 KB after measurement).

---

### Phase 4: GA4 Instrumentation

#### 13. `apps/storefront/src/vite-env.d.ts` (Modify), `turbo.json` (Modify), `apps/storefront/.env.development.example` (Modify), `apps/storefront/.env.staging.example` (Modify), and `apps/storefront/.env.production.example` (Modify)
*   **Type / Scope**: Build environment typing and Turbo cache inputs.
*   **Proposed Changes**: Add `VITE_GA_MEASUREMENT_ID` to `apps/storefront/src/vite-env.d.ts`, `turbo.json` (`tasks.build.env` and `tasks["build:staging"].env`), and all three `.env.*.example` templates.

#### 14. `apps/storefront/src/lib/analytics.ts` (Create), `apps/storefront/src/lib/analytics.test.ts` (Create), `apps/storefront/src/components/analytics-consent-banner.tsx` (Create), `packages/i18n/src/locales/en.json` (Modify), `packages/i18n/src/locales/ar.json` (Modify), and `apps/storefront/src/app/root-layout.tsx` (Modify)
*   **Type / Scope**: Typed GA4 wrapper, consent banner, i18n keys, unit tests, and SPA navigation tracking.
*   **Proposed Changes**:
    *   Create `analytics.ts` with `try/catch`-guarded `localStorage['muftahy-analytics-consent']` helpers, lazy `gtag.js` injection configured with `{ send_page_view: false }` when `VITE_GA_MEASUREMENT_ID` is set and consent is `'accepted'`, and a discriminated-union `track(event, params)` enforcing an explicit compile-time allowlist (`page_view` with query-stripped `page_location: ${origin}${pathname}`, `view_item_list`, `view_item`, `search`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, and `purchase` with `transaction_id`, `value`, `currency: 'EGP'`, items).
    *   Create `analytics-consent-banner.tsx` (fixed bottom non-CLS shadcn `Card` + `Button`, localized via `analyticsConsent.*` keys in `en.json`/`ar.json`, inactive when `VITE_GA_MEASUREMENT_ID` is unset) and render it + `page_view` tracking and `[data-edge-meta="jsonld"]` route-change cleanup in `root-layout.tsx`.
    *   Create `analytics.test.ts` verifying no `gtag.js` injection when ID is unset or consent is declined/unset, single injection on accept, query-string stripping on `page_view`, and `purchase` `transaction_id` emission.

#### 15. `apps/storefront/src/features/cart/hooks/use-cart.ts`, `apps/storefront/src/routes/products-route.tsx`, `apps/storefront/src/features/products/pages/category-catalog-page.tsx`, `apps/storefront/src/features/products/pages/product-detail-page.tsx`, `apps/storefront/src/routes/search-route.tsx`, and `apps/storefront/src/routes/checkout-route.tsx` (Modify)
*   **Type / Scope**: E-commerce event instrumentation.
*   **Proposed Changes**:
    *   `use-cart.ts`: fire `add_to_cart` on successful add (formatting `unitPrice.toFixed(2)`) and `remove_from_cart` on `useRemoveCartItem` success using an item snapshot captured in `onMutate` context (handling both guest Zustand and authenticated TanStack Query caches).
    *   `products-route.tsx` & `category-catalog-page.tsx`: fire `view_item_list` on loaded catalog data.
    *   `product-detail-page.tsx`: fire `view_item` on loaded product.
    *   `search-route.tsx`: fire `search` when `query` changes.
    *   `checkout-route.tsx`: fire `begin_checkout` once per mount and `purchase` (`transaction_id: order.id`, `value` string, `'EGP'`) on successful `checkoutMutation` resolution.
*   **Phase 4 Checkpoint**: `pnpm typecheck && pnpm lint && pnpm exec turbo test --concurrency=1 && pnpm build`.

### Verification Plan

*   **Typecheck & Lint**: Run `pnpm typecheck` (`tsc -b --noEmit && tsc -p worker/tsconfig.json --noEmit` across all packages) and `pnpm lint` (confirming zero `no-restricted-imports` violations in `apps/storefront/src/seo/**` and zero ESLint errors).
*   **Unit & Component Tests**: Run `pnpm exec turbo test --concurrency=1` (`--concurrency=1` avoids Vitest worker IPC contention when running all workspace suites concurrently), covering `seo.test.ts`, `worker/index.test.ts`, `analytics.test.ts`, `page-meta.test.tsx`, `router.test.tsx`, and existing suites in `ar` and `en`.
*   **Production Build & Chunk Budget**: Run `pnpm build` with production env config and verify:
    1.  No JS chunk in `apps/storefront/dist/assets/` exceeds 500 KB uncompressed.
    2.  Zero `.woff` files and zero non-Latin Inter `.woff2` files appear in `dist/assets/`.
    3.  No `design-route` chunk appears in production `dist/`.
*   **Local Worker Integration Check (`wrangler dev`)**: Run Wrangler locally against the built `dist/` and verify via `curl -i`:
    1.  `GET /` returns `302` (`Cache-Control: no-store`, `Vary: Accept-Language, CF-IPCountry`) to `/ar` or `/en`.
    2.  `GET /ar/products/<valid-slug>` and `/en/products/<valid-slug>` return HTTP `200` (`Cache-Control: no-cache`) with `<html lang="ar" dir="rtl">` / `lang="en" dir="ltr"`, dynamic `<title>`, resolved `og:image`, `canonical`, `hreflang`, and valid `Product` + `Offer` JSON-LD.
    3.  `GET /ar/products/does-not-exist`, `/en/nonexistent`, `/typo`, `/missing.svg`, and `/en/design` return HTTP `404`.
    4.  `GET /sitemap.xml`, `/robots.txt`, `/llms.txt`, and `apps/admin` headers (`X-Robots-Tag: noindex, nofollow`) return expected bodies and cache headers.
*   **Post-Deploy Validation**: Validate live JSON-LD with Google Rich Results Test, inspect `document.head` in Chrome DevTools after hydration to confirm zero duplicate tags (`[data-edge-meta]` removed), verify GA4 DebugView emits zero keys/PII and strips query strings, and verify Lighthouse Mobile >= 80 on `/ar` and `/en`.

--------------------------------------------------------------------------------

*Drafted with EGM*
