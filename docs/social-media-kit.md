# Social media kit

Asset sizes, brand rules, and Figma export settings for Muftahy Facebook and Instagram posters, carousels, stories, and page covers.

Every value here comes from the storefront's own design system ([design-system.md](./design-system.md),
[globals.css](../packages/ui/src/styles/globals.css), [index.css](../apps/storefront/src/index.css)). If a token changes there, change it here too.
Do not introduce colors, fonts, or sizes that are not listed in this file.

---

## 1. Asset sizes (Facebook & Instagram)

| Use | Size (px) | Ratio | Notes |
| :--- | :--- | :--- | :--- |
| Feed post (FB & IG) | 1080 × 1350 | 4:5 | Primary feed format; takes maximum vertical screen space on mobile |
| Carousel cards (FB & IG) | 1080 × 1350 | 4:5 | All cards in a carousel must use 4:5 (`1080 × 1350`) |
| Story (FB & IG) | 1080 × 1920 | 9:16 | Keep text out of the top 250 px and bottom 340 px (UI covers it) |
| Facebook page cover | 1640 × 624 upload | ~2.6:1 | Desktop shows 820 × 312, mobile shows 640 × 360. Keep text and logo centered |
| Profile picture | 720 × 720 | 1:1 | Displays as a circle, so keep the logo centered |
| Link preview / shared link | 1200 × 630 | 1.91:1 | Product page links and the site fallback (see §5) |

Design at the exact pixel sizes above in Figma and export at `1x`. Facebook and Instagram re-compress every upload, so scaling after the fact only loses quality.

---

## 2. Brand kit

### 2.1 Colors

Four colors. Use the same four on every poster.

| Role | Name | Hex | Use |
| :--- | :--- | :--- | :--- |
| Primary | Muftahy Blue | `#0068E3` | Buttons, links, selected states, the brand action color |
| Accent | Muftahy Gold | `#EFA831` | Prices, discount percentages, "70%" callouts, star ratings |
| Dark | Ink | `#1D1D1F` | Dark poster background, body text on light |
| Light | Paper | `#FFFFFF` | Light poster background, text on dark |

Supporting neutrals (only for surfaces and secondary text, never as accents):

| Token | Hex | Use |
| :--- | :--- | :--- |
| `--secondary` / `--muted` | `#F5F5F7` | Quiet panels, section bands |
| `--muted-foreground` | `#6E6E73` | Secondary text, captions |
| `--border` | `#D2D2D7` | Hairlines and dividers |
| `--input` | `#86868B` | Form-control borders (UI only) |

Status colors (badges and short messages only, never large fills):

| Token | Hex | Use |
| :--- | :--- | :--- |
| `--success` | `#1F7A3A` | In stock, instant delivery, confirmed |
| `--warning` | `#A15C01` | Low stock, warnings |
| `--discount` | `#C2410B` | Sale badges in the UI |
| `--destructive` | `#D70215` | Errors, irreversible actions |
| `--whatsapp` | `#008B1D` | WhatsApp buttons only |

Dark-mode counterparts (for any poster styled as the site's dark theme):

| Token | Light | Dark |
| :--- | :--- | :--- |
| `--background` | `#FFFFFF` | `#000000` |
| `--card` | `#FFFFFF` | `#1D1D1F` |
| `--foreground` | `#1D1D1F` | `#F5F5F7` |
| `--muted-foreground` | `#6E6E73` | `#A1A1A6` |
| `--discount` | `#C2410B` | `#FF7A3D` |

All hex values in this section are sRGB conversions of the `oklch()` tokens, rounded. The token in
`packages/ui/src/styles/globals.css` stays authoritative; re-convert when a token changes.

### Home page category colors

Sourced from the storefront home page category cards (`apps/storefront/src/index.css`: `.apple-card-os`, `.apple-card-office`, `.apple-card-security`), converted from `oklch()` to sRGB hex for Figma:

| Category | Class | Gradient (`135deg`: Start → Mid → End) | Top-right glow | Text on card |
| :--- | :--- | :--- | :--- | :--- |
| **Operating Systems** (Windows) | `.apple-card-os` | `#008EED` → `#0060DE` → `#322BB0` | `#00C1F9` (45% opacity) | `#FFFFFF` |
| **Office Suites** (Office) | `.apple-card-office` | `#D7AD00` → `#C28600` → `#A35C00` | `#FBD509` (55% opacity) | `#FFFFFF` |
| **Security & Antivirus** | `.apple-card-security` | `#00AB72` → `#008470` → `#005661` | `#55C975` (45% opacity) | `#FFFFFF` |

Rules:

- Follow the site's **60 / 30 / 10** balance: ~60% neutral background, ~30% quiet surfaces, ≤10% color — or use a single category gradient as the poster background with `#FFFFFF` text and `#EFA831` / `#FFFFFF` price callouts.
- One accent per poster. If price and discount both appear, they share the same gold (`#EFA831`).
- Never mix two category palettes in one poster.
- Never use the logo's colors (below) as poster accents. They belong to the mark only.
- The approved OG banner uses a deep-blue backdrop (`#003690` → `#010F3E`) and a brighter gold
  (`#FEC540`). Treat the navy as a **background wash only** and keep `#EFA831` for text and numbers,
  so posters match the storefront badges. Do not add other background colors.

### 2.2 Typography

The storefront uses two families. Do not substitute Cairo, Tajawal, or Almarai.

| Script | Family | Source | Weights |
| :--- | :--- | :--- | :--- |
| Latin + digits | **Inter Variable** | `@fontsource-variable/inter` | 400, 500, 700 |
| Arabic | **IBM Plex Sans Arabic** | `@fontsource/ibm-plex-sans-arabic` | 400, 500, 700 |

- Stack: `'Inter Variable', 'IBM Plex Sans Arabic', system-ui, sans-serif`. Arabic falls through to
  IBM Plex Sans Arabic automatically.
- Headlines 700, labels and buttons 500, body 400.
- Line height: Latin 1.5 body / 1.2 headings; Arabic 1.7 body / 1.4 headings.
- Arabic has no uppercase, letter-spacing, italics, or faux bold. Bump Arabic ~6% larger than the
  matching Latin size.
- Prices and percentages use tabular figures (`tabular-nums` in the UI).

### 2.3 Logo

Source SVGs live in `temp/media/logos/` (import these directly into Figma as master components):

| Asset | Path | ViewBox |
| :--- | :--- | :--- |
| Mark (icon) | `temp/media/logos/logo.svg` | 362.976 × 390.619 |
| Horizontal, Arabic (default) | `temp/media/logos/logo-horizontal-rtl.svg` | 829.82 × 390.619 |
| Horizontal, English | `temp/media/logos/logo-horizontal-ltr.svg` | 1102.481 × 390.619 |
| Horizontal lockup (alt) | `temp/media/logos/muftahy-horizontal-logo.svg` | — |

- The mark is four fixed brand colors: green `#009245`, red `#ED1C24`, orange `#F7931E`, blue `#0071BC`. Do not recolor, outline, or recrop it.
- Use `logo-horizontal-rtl.svg` in Arabic poster footers and page covers; use `logo.svg` alone in the profile picture.
- Clear space around the logo: at least the height of the mark's inner counter, never less than 24 px at 1080 width.
- There is currently **no monochrome (white) logo file**. On dark or category-gradient backgrounds use the full-color mark,
  or a white cutout produced from the existing artwork in Figma — never invent a new mark. Keep both light and
  dark PNG exports in the Figma brand library once produced.
- Minimum sizes: mark 64 px, horizontal lockup 240 px wide.

### 2.4 Fixed footer strip

Every poster carries the same Arabic strip at the bottom, above the 60 px margin:

```
[logo]   واتساب: +20 115 817 2869   ·   muftahy.com   ·   تسليم رقمي فوري
```

- The WhatsApp number comes from store settings (`whatsapp_number`), currently `201158172869`
  (`+20 115 817 2869`). Confirm it in **Admin → Settings** before exporting a batch.
- Website is always `muftahy.com` (no `https://`, no trailing slash).
- Height: 90–110 px at 1080 width, one line, secondary text `#F5F5F7` on dark/category backgrounds or `#6E6E73` on light.

### 2.5 Layout

- **Margins: 60 px on all sides at 1080 width.** Nothing important sits closer than that.
- Story/Reel: keep content out of the top 250 px and bottom 340 px. Design inside a 1080 × 1330 safe area.

Text sizes on a 1080 px canvas:

| Element | Size |
| :--- | :--- |
| Headline | 90–130 px, bold |
| Price / discount | 140 px and up, bold |
| Body | 40–50 px |

- If it is hard to read on a phone at arm's length, it is too small.
- Hierarchy comes from size, weight, and spacing before color.
- One product family per poster. Do not stack Windows, Office, and security offers in one frame.

### 2.6 Language

- **Arabic-only copy for now.** Do not produce English-only or bilingual dual-line posters currently.
- Western digits (`0-9`) on all numbers and prices. Prices include the currency: `499 ج.م`.
- Keep English product/edition names (`Windows 11 Pro`, `Office 2024 LTSC`, `Retail`, `OEM`) in their natural LTR direction (`dir="auto"` / `<bdi>` mentally) when mixed into Arabic copy.
- Keep copy consistent with the storefront: no relative price claims ("أرخص سعر", "الأقل في مصر"),
  no currency- or payment-method-specific claims in evergreen posters.

---

## 3. Figma organization & export

Organize all creative templates and campaign batches in **Figma** using one file with structured pages:

- `01 · Brand & Tokens` — color styles (primary + category gradients), text styles (`IBM Plex Sans Arabic` + `Inter`), logo components from `temp/media/logos/`, and the fixed footer strip component.
- `02 · Feed & Carousel (1080×1350)` — `4:5` single feed posts and multi-slide carousels.
- `03 · Stories (1080×1920)` — `9:16` story frames with locked top `250 px` and bottom `340 px` safe-zone guides.
- `04 · Page Cover & Profile` — `1640 × 624` Facebook cover (with `820 × 312` desktop / `640 × 360` mobile crop guides) and `720 × 720` profile picture.

| Content | Format | Settings |
| :--- | :--- | :--- |
| Text-heavy posters, flat color, category gradients | PNG | `1x`, sRGB, exact pixel size |
| Photo or product renders | JPG | `1x`, 85–90% quality, sRGB |
| Anything with transparency (logo handoff) | PNG | `1x`, transparent background |

- Target under 1 MB per exported asset.
- Export at the exact sizes in §1 (`1x`), not larger and downscaled by the platform.
- Re-check Facebook's current specs once before building a new template batch — they change occasionally.

---

## 4. Microsoft and third-party marks

- Use product names factually: "Windows 11 Pro", "Office 2024 Professional Plus", "Windows 10 Home".
- Never present a poster as an official Microsoft advertisement. No Microsoft logo as the poster's brand,
  no Microsoft typography imitation, no "official partner" wording.
- Do not alter, recolor, or rebuild Microsoft product artwork. Use approved packaging renders or
  supplier assets, keep them unmodified, and never overlap them with your own text.
- The storefront's approved OG banner uses Windows/Office box renders. Keep that usage limited to
  factual product depiction and follow Microsoft's current trademark guidelines before reusing it in
  paid campaigns.

---

## 5. Where these assets already live

| Asset | Path | Size / Notes |
| :--- | :--- | :--- |
| Logo mark & horizontal lockups | `temp/media/logos/` | `logo.svg`, `logo-horizontal-rtl.svg`, `logo-horizontal-ltr.svg`, `muftahy-horizontal-logo.svg` |
| Profile picture (exported) | `temp/media/link-og-img/muftahy-profile.png` | Profile picture export |
| Hero / OG banner source | `temp/media/hero/muftahy-banner.webp`, `temp/muftahy-link-og-banner.webp` | Brand banner assets |
| Default link preview (OG / Twitter) | `apps/storefront/public/og-default.jpg` | 1200 × 630, JPEG, ~130 KB |
| Product page link preview | Product's main image, resolved at runtime | At least 1200 px wide, ~1.91:1 recommended |

The OG image is served with `Cache-Control: public, max-age=86400` and is referenced by
`index.html` and `DEFAULT_OG_IMAGE_PATH` in `apps/storefront/src/seo/meta.ts`. Replacing it under the
same filename keeps every reference valid; use a new filename only when you deliberately need to bust
social caches.

---

## 6. Pre-flight checklist

- [ ] Exact pixel size from §1 (`1080×1350` feed/carousel, `1080×1920` story, `1640×624` cover), sRGB, `1x` from Figma, under 1 MB
- [ ] 60 px margins respected; story safe zones (`250 px` top / `340 px` bottom) respected
- [ ] Only core colors, neutrals, or one matching category gradient; one accent (`#EFA831`)
- [ ] `IBM Plex Sans Arabic` for Arabic, `Inter` for Latin product names/digits; no substitutes
- [ ] Arabic-only copy with Western digits (`0-9`) and `ج.م` currency on every price
- [ ] Logo imported from `temp/media/logos/`, unmodified with clear space (`logo-horizontal-rtl.svg` for footers/covers)
- [ ] Footer strip: logo, WhatsApp number, `muftahy.com`, `تسليم رقمي فوري`
- [ ] Nothing implies an official Microsoft ad
- [ ] Readable at phone size, unzoomed
