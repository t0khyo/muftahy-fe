# Muftahy — business overview

**Status:** pre-launch (0 sales to date) · **Date:** 2026-12-15 · **Currency:** EGP · **Modelled FX:** 1 USD = 57 EGP
**Storefront:** muftahy.com · **Support:** WhatsApp +20 115 817 2869 · support@muftahy.com

---

## 1. The business idea

**One line:** a bilingual Egyptian store that sells genuine Microsoft Windows and Office activation keys at specialty-store prices, delivered into the customer's account within minutes.

**The gap it fills:**

- Boxed retail is priced out of reach (`1,695–2,399 EGP` for Windows 11 Pro; `2,300–2,399 EGP` for Office 2024).
- The cheap end (`195–305 EGP`) is a race to the bottom with no trust, no support, and unclear license type.
- Muftahy sits in the **lower-to-mid specialty band (`429–499 EGP`)** — 70–80% below boxed retail, with Arabic support, a real order record, and a replacement warranty.

**Business model:**

- Buy wholesale keys at `$1–4` each (baseline modelled at `$2` = `114 EGP`).
- Sell single keys at `429–499 EGP` and a Windows + Office bundle at `849 EGP` (the model also tests a `899 EGP` version).
- Take payment by **Vodafone Cash or InstaPay** (manual receipt upload, no gateway fee modelled), with card gateway modelled at `2.75% + 3 EGP` for later.
- Deliver the key from stock to **Account → Keys** and by email; keep the customer in the store for support, replacement, and repeat purchases.

**Market:** Egypt first (EGP, Arabic-first, RTL), with GCC and USD pricing modelled for expansion.

**Trust mechanics:** manual receipt review with a 2-hour SLA, 1-hour stock reservation, reveal-and-copy key vault, WhatsApp support, replacement warranty, refund policy, audit trail on every admin action.

---

## 2. How an order works today

1. Customer browses in Arabic or English, adds a product to the cart.
2. Checkout collects delivery email + payment method (Vodafone Cash / InstaPay).
3. Customer transfers the total and uploads a screenshot of the receipt.
4. The order reserves stock for **1 hour**; an admin verifies the receipt within a **2-hour SLA**.
5. On approval, a key is allocated from the product's stock and revealed in **Account → Keys**; the same key is emailed.
6. Support continues after the sale: tickets, replacement claims, refunds (key revocation + accounting entry + gateway fee).

---

## 3. Products and prices (current catalog)

Five single-key products make up the launch lineup, staged as **inactive pre-order drafts** (not on sale, no stock linked). Prices are **base prices in EGP**.

| Product | Arabic title | SKU | Price | Stock pool | Featured |
| :--- | :--- | :--- | ---: | :--- | :--- |
| Windows 11 Pro – Retail | مفتاح تفعيل ويندوز 11 برو | `OS-W11PRO-RETAIL-1PC` | **499** | Windows Pro – Retail | ✅ |
| Windows 11 Home – Retail | مفتاح تفعيل ويندوز 11 هوم | `OS-W11HOM-RETAIL-1PC` | **429** | Windows Home – Retail | — |
| Windows 10 Pro – Retail | مفتاح تفعيل ويندوز 10 برو | `OS-W10PRO-RETAIL-1PC` | **499** | Windows Pro – Retail | — |
| Windows 10 Home – Retail | مفتاح تفعيل ويندوز 10 هوم | `OS-W10HOM-RETAIL-1PC` | **429** | Windows Home – Retail | — |
| Office Professional Plus 2024 LTSC | مفتاح أوفيس 2024 بروفيشنال بلس LTSC | `OFF-O24PP-LTSC-1PC` | **449** | Office 2024 LTSC | ✅ |

**Bundle (written, not yet seeded):**

| Bundle | Base | Sale | Saving |
| :--- | ---: | ---: | ---: |
| Windows 11 Pro + Office 2024 LTSC | 948 | **849** | 99 |

**Categories:** `OS` (Windows) and `OFF` (Office). Every product carries full Arabic and English copy, license details, activation steps, and cross-links to related products.

**License facts that shape the offer:**

- All keys are Retail: transferable to a new PC through a Microsoft account, one PC at a time.
- Office 2024 LTSC is perpetual (no subscription), Windows-only, supported with security updates until October 2029.
- Windows 10 reached end of support on 14 October 2025 — still sold, but always with the Windows 11 upgrade path explained.

---

## 4. Pricing and margin model (modelled, not actual)

Baseline assumptions:

- COGS: `$2 / key` (`114 EGP`), worst case `$4 / key` (`228 EGP`).
- Payment fee: card `2.75% + 3 EGP`; Vodafone Cash / InstaPay `0`.
- Estimated paid CPA: `100–150 EGP` depending on product.

| Product | Price (model) | Net margin @ baseline (card) | Role |
| :--- | ---: | ---: | :--- |
| Windows 11 Pro – Retail | 499 | **49.8%** | Hero ad SKU |
| Office 2024 Pro Plus – Retail | 549 | 52.3% | Hero ad SKU (model tier, catalog is 449) |
| Bundle: Windows 11 Pro + Office 2024 | 899 | 54.9% | Premium hero bundle (catalog is 849) |
| Windows 11 Home – Retail | 449 | 46.7% | Search / Meta (catalog is 429) |
| Windows 10 Home – Retail | 379 | 37.4% | Organic only (catalog is 429) |

**Rules of thumb:**

- Cold ads only to hero products; let SEO and category browsing carry the entry Home tiers.
- Every Retail product and the bundle stays profitable even at `$4/key`.
- Break-even CPA is the ceiling, not the target; pause any ad set above ~65% of it after 2× target spend with zero orders.

---

## 5. Inventory

- **3 stock pools** cover the 5 products: Windows Pro – Retail, Windows Home – Retail, Office 2024 LTSC.
- Keys are imported in bulk, allocated oldest-first, and never reused.
- **Current stock (last checked 14 Dec):** production has 5 keys linked to one product; the local catalog has 0 keys and 0 pools.

---

## 6. What we have

**Storefront** — bilingual Arabic/English store:

- Home, categories, product pages, search
- Cart, checkout with transfer receipt upload, order tracking
- Account: orders, keys (reveal and copy), profile, support tickets
- About, contact, delivery, refund, privacy, and terms pages
- Search-engine and social previews (titles, share images, sitemap)

**Admin dashboard:**

- Products and images, orders, inventory and key import
- Promo codes, support tickets, settings, audit log, finance ledger

**Operations:**

- Manual payment verification (Vodafone Cash / InstaPay)
- Key delivery, replacement warranty, refunds
- Order and SLA alerts, daily sales summary
- EGP cash / USD procurement accounting
- Audit trail on every admin action

**Platform:**

- Storefront served through Cloudflare; backend and database on a VPS with HTTPS
- Automated backend deploys after tests pass
- Mobile-friendly layout in both languages

**Brand and documentation:**

- Design system, social media kit, OG share image
- Product copy sheet and pricing model
