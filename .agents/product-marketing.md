# Product Marketing Context

**Document version:** v3
**Last updated:** 2026-12-13

> Auto-drafted from the storefront codebase (`about.ts`, `delivery-policy.ts`, `refund-policy.ts`, `seo-en.json`, `seo-ar.json`, `AGENTS.md`) and the live local catalog. Lines marked `[NEED: ...]` are unknown and must be confirmed by the owner before any skill treats them as fact.

## Product Overview
**One-liner:** Genuine software license keys for Windows and Office, priced in EGP and paid locally with Vodafone Cash or InstaPay.
**What it does:** Muftahy sells digital license keys (Windows 10/11, Office 2019/2024, security software, subscriptions). Buyers pay by local transfer, upload the receipt, and receive the key in `Account → Keys` (masked, with reveal and copy) plus an email copy once the transfer is verified.
**Product category (shelf):** "مفتاح ويندوز اصلي" / "Windows key Egypt" / digital software keys store.
**Product type:** E-commerce marketplace for digital goods (no physical shipping).
**Business model:** One-time purchase per key. Each product has a base price and optional sale price in EGP. Separate Retail and OEM listings per edition.

## Target Audience
**Primary market:** Egypt (launch), GCC later. Arabic is the default locale (`x-default` → `/ar`).
**Primary use case:** Activate Windows or Office on a PC legally without an international card.
**Jobs to be done:**
- Activate Windows on a new FreeDOS laptop or a self-built PC.
- Remove the "Activate Windows" watermark after a format or reinstall.
- Get desktop Word/Excel/PowerPoint for study or work without paying a monthly Microsoft 365 fee.
**Use cases:**
- Students and freelancers on a budget (OEM keys).
- Gamers building or upgrading PCs (Windows 11 Home/Pro).
- Small offices that need Pro features (BitLocker, Remote Desktop) or Office for a few PCs.

## Problems & Pain Points
**Core problem:** Buying genuine software in Egypt usually needs an international card, comes with unclear pricing, or means trusting an unknown seller.
**Why alternatives fall short:**
- Microsoft Store: needs international card, USD-level pricing.
- Facebook/WhatsApp sellers: no written guarantee, no order record, edition often unclear.
- Cracked/KMS activators: security risk, activation drops after updates.
**Emotional tension:** "Will the key actually work, and who do I talk to if it doesn't?"

## Competitive Landscape
**Direct:** Other Egyptian/GCC key sellers on social media and small web stores — usually no published refund policy or edition guidance.
**Secondary:** Microsoft Store / retail boxes — official but expensive and card-dependent.
**Indirect:** Activators and cracked Office — free but unsafe and unstable.
[NEED: named competitors and their EGP prices for comparison.]

## Differentiation
**Key differentiators:**
- Prices in EGP, paid via Vodafone Cash or InstaPay.
- Edition, license type (Retail/OEM), and compatibility shown before checkout.
- Keys delivered to `Account → Keys` (masked, reveal and copy) plus email copy.
- Written replacement-or-refund guarantee for defective keys (claim within 7 days of delivery).
- Arabic and English support on WhatsApp and order-linked tickets.

## Objections
| Objection | Response |
|-----------|----------|
| "Is the key genuine?" | Published refund policy: working replacement of the same edition, or full refund if a replacement can't be supplied. |
| "Why is OEM cheaper than Retail?" | OEM binds to the first PC's motherboard; Retail can move to a new PC. Same features. |
| "How fast do I get it?" | After your transfer is verified: usually minutes during support hours, longer at peak or overnight. |
| "What if I bought the wrong edition?" | Not refundable after reveal. Check `winver` / Settings before buying; ask on WhatsApp if unsure. |
| "Does Office work on Mac?" | No. Office 2019/2024 listings are Windows-only. |

**Anti-persona:** Buyers who need volume/enterprise licensing with invoices for compliance audits; Mac users looking for Office; anyone expecting a refund after revealing a working key.

## Switching Dynamics
**Push:** Watermark and locked personalization; activator stopped working; Microsoft 365 renewal cost.
**Pull:** Local EGP payment, clear edition info, written guarantee, Arabic support.
**Habit:** Buying from a known Facebook seller or using an activator.
**Anxiety:** Paying by transfer before receiving the key; key not working.

## Customer Language
**How they describe the problem:** "الويندوز مش متفعل" · "عايز مفتاح ويندوز اصلي" · "علامة Activate Windows" · "أوفيس بدون اشتراك" [NEED: real customer messages from WhatsApp to replace these assumptions.]
**Words to use:** genuine / أصلي (in descriptions, not titles), EGP / بالجنيه المصري, Retail, OEM, activation / تفعيل, Vodafone Cash / فودافون كاش, InstaPay / إنستاباي, `Account → Keys` / الحساب ← المفاتيح.
**Words to avoid:**
- "Instant delivery" / "تسليم فوري" unconditionally — delivery waits for payment confirmation.
- Hardcoding currency (`EGP` / `بالجنيه`) or payment methods (`Vodafone Cash` / `InstaPay`) inside product descriptions — payment channels and countries will expand.
- Relative price claims (`lowest price`, `cheaper than Retail`, `costs more`, `أقل سعر`, `أرخص`, `سعر أقل`, `أغلى`) inside product descriptions — they break whenever prices change.
- "نواة 64-bit" / "نواة 32-bit" in Arabic — use `إصدار 64 بت` and `إصدار 32 أو 64 بت` (`نواة` means CPU core).
- "Hardware-bound" in storefront product copy — keep it in Admin inventory pool descriptions only.
- "Lifetime warranty", "100% guaranteed forever" — the guarantee is replacement/refund for defective keys, claimed within 7 days.
- Pipeline or sci-fi jargon in merchant UI ("Vault", "Ingestion", "Zero-Trust") — per `AGENTS.md`.
- Eastern Arabic digits — always use Western digits `0-9`.
**Glossary:**
| Term | Meaning |
|------|---------|
| Retail | Transferable key; can move to a new PC (one PC at a time). |
| OEM | Key bound to the first PC's motherboard; survives reinstalls on that PC. |
| Pro Plus | Office edition sold by key marketplaces (Word, Excel, PowerPoint, Outlook, Access, OneNote; 2019 also Publisher). |

## Brand Values (candidates — confirm)
**1. Show the edition before the price.** You see license type, platform, and compatibility before you pay.
*Costs us:* Some sales lost to buyers who realize the edition doesn't fit.
**2. A key that fails gets replaced.** Defective keys get a same-edition replacement or a full refund.
*Costs us:* Replacement stock and refunds on supplier failures.
**3. Pay the way Egypt pays.** EGP via Vodafone Cash and InstaPay.
*Costs us:* Manual receipt verification time.
**Where enforced:** `refund-policy.ts`, `delivery-policy.ts`, product detail page badges (variant + SKU), reveal-and-copy pattern in `Account → Keys`.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Plain | Short sentences, concrete steps | Cold or robotic | "Transfer via Vodafone Cash or InstaPay and upload your receipt." |
| Honest about limits | States conditions next to claims | Hedging everything | "Delivered digital keys are non-refundable once revealed, unless proven defective." |
| Helpful | Tells you what to check before buying | Pushy upsell | "Always review the supported platform, edition, and region before checking out." |

**Tone by context:** Support — calm, step-by-step. Product pages & storefront UI — light, modern White Arabic (`العربية البيضاء`) that works naturally in both Egypt and GCC, factual and spec-first. Social & Egypt-targeted ads — friendly Egyptian Arabic is acceptable.

## Proof Points
**Metrics:** [NEED: orders delivered, average verification time, replacement rate.]
**Testimonials:** [NEED: real reviews — home page testimonials section is still placeholder skeletons.]
**Value themes:**
| Theme | Proof |
|-------|-------|
| Local payment | Vodafone Cash & InstaPay (delivery policy) |
| Buyer protection | Replacement or refund for defective keys (refund policy) |
| Secure delivery | Masked keys with reveal and copy in `Account → Keys` |

## Goals
**Business goal:** Grow organic and AI-search traffic for Windows and Office key queries in Egypt.
**Conversion action:** Add to cart → checkout → upload transfer receipt.
**Current metrics:** [NEED]

## Learnings
*Decisions and tested lessons. Newest first.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12-13 | Use light, modern White Arabic (`العربية البيضاء`) for product pages and storefront UI so copy works cleanly in both Egypt and GCC; reserve Egyptian dialect for Egypt-targeted social and ads. | Owner direction for GCC expansion. | copywriting, copy-editing, ai-seo | active |
| 2026-12-13 | Keep product descriptions free of currency, payment-method names, and relative price claims; include delivery method/timing and activation confirmation; use `إصدار 64 بت` (not `نواة`) and keep `hardware-bound` admin-only. | Owner feedback on Microsoft product catalog. | copywriting, copy-editing, cro | active |
| 2026-12-13 | Delivery copy must say "after payment verification", never unconditional "instant". | Owner-approved plan; matches `delivery-policy.ts`. | copywriting, ads, social | active |
| 2026-12-09 | Separate Windows 10 and Windows 11 listings; never "10/11" in titles. | Owner decision. | copywriting, seo | active |
| 2026-12-09 | Arabic Windows titles start with "مفتاح تفعيل"; Arabic titles end with "- Retail"/"- OEM"; no "أصلي" in titles; regular hyphen, no em dash. | Owner decision. | copywriting | active |

## Changelog
- v3 (2026-12-13) — Switched product-page Arabic standard to White Arabic (`العربية البيضاء`) for Egypt + GCC compatibility.
- v2 (2026-12-13) — Added product-copy rules banning currency/payment coupling, relative price claims, `نواة` mistranslation, and `hardware-bound` leakage to storefront copy.
- v1 (2026-12-13) — Initial context auto-drafted from storefront policies, SEO dictionaries, and catalog decisions.
