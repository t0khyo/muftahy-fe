# Shared inventory frontend handoff

**Status:** Approved design, pending backend and admin implementation. The current API still uses product-owned keys. The inventory contract below is for the coordinated release.

Merchants will create a pool, import license keys into it, and link multiple products to it. Each product keeps its own SKU, price, and order history. The admin portal manages pools and product links, while the storefront continues to read stock from its existing product response.

## API changes

All routes below are admin-only. Use the existing authenticated HTTP adapters.

| Operation | Planned contract |
| --- | --- |
| List pools | `GET /api/v1/inventories` returns pool UUIDs and names for selectors. Send `view=summary` for the management screen and import UI, which also need descriptions, counts, and linked products. |
| Create a pool | `POST /api/v1/inventories` with `name` and optional nullable `description`. Expect 201. Duplicate names return 409 `INVENTORY_NAME_EXISTS`. |
| Edit a pool | `PATCH /api/v1/inventories/{inventory_id}` with changed fields. Omit description to preserve it, or send `null` to clear it. Expect 200, 404 for a missing pool, or 409 for a duplicate name. |
| Delete a pool | `DELETE /api/v1/inventories/{inventory_id}`. Expect 204 or 404. A product, key, or import record can prevent deletion with 409 `INVENTORY_IN_USE`, even if the pool has zero keys. |
| Import keys | `POST /api/v1/keys/import` takes `inventory_id` in place of `product_id`. Keep the existing serial, cost, replacement-only, and row-result handling. |
| Filter keys and stats | `GET /api/v1/keys` and `GET /api/v1/keys/stats` take optional `inventory_id`. Inventory-scoped responses use `inventory_id` and `inventory_name`. Key detail and update responses use the same identity fields. |
| Create or edit a product | `POST /api/v1/admin/products` and `PATCH /api/v1/admin/products/{product_id}` accept nullable `inventory_id`. Omit it on PATCH to preserve the current assignment. Explicit `null` requests a clear. Admin product responses include `inventory_id`, `inventory_name`, and `waiting_preorders_count`. |

Legacy key-management `product_id` filters and request fields receive 422 after cutover. Refresh stale admin clients as part of the release. The storefront keeps using `available_stock` and receives no inventory metadata.

Pool summaries distinguish `available_count`, the regular available key count, from `net_available`, the sellable quantity after reservations. The pool’s `waiting_preorder_count` and the product’s `waiting_preorders_count` count outstanding approved units at their respective scopes.

## Admin flows

- **Inventory page.** List pools, show linked products and key counts, and allow create, edit, and delete. Filter the key table by the selected pool. Keep delete conflict feedback visible so the merchant knows what blocked the action.
- **Import keys.** Select a pool, show which products draw from it, and submit its UUID. Open from `/{lang}/inventory?inventory={id}&import=1` only when the pool exists. For a missing, deleted, or unassigned pool, clear the selection and suppress automatic import. Resolve old `?product=` links through the product’s current admin assignment when available.
- **Product editor.** Start new drafts unassigned with activation and preorders off. Require a pool before enabling either flag. Inline creation selects the new pool while preserving unsaved form fields. Cancelling inline creation preserves the prior selection.
- **Reassignment.** Confirm a changed inventory on existing products before sending the PATCH. Show the old and new pools, the number of waiting preorder units that will move, and the effect on stock and automatic ticket replacements. Dismissal sends zero PATCH requests. Confirmation sends one with the displayed destination.
- **Product errors.** Show 409 `PRODUCT_HAS_PENDING_RESERVATIONS` when a move or clear is blocked by an ordinary reservation. Show 422 `PRODUCT_HAS_WAITING_PREORDERS` when attempting to clear a product that still has waiting preorders. Show 422 `INVENTORY_REQUIRED` when an active or preorder-enabled product would be unassigned.
- **Navigation.** Pass the current inventory UUID from Products, Dashboard, and receipt review. Update both dashboard navigation and its direct import sheet action. When no inventory is assigned, disable preselected import and keep the general inventory page accessible.

## Frontend change map

Paths are relative to the `muftahy-fe` repository.

| Area | Files or directories |
| --- | --- |
| Domain schemas | `packages/domain/src/schemas/inventory.ts`, `product.ts`, and `admin-dashboard.ts` in the same directory, plus their tests. Keep admin product parsing separate from the public product schema. |
| Service and HTTP adapters | `packages/api/src/services/inventory-service.ts`, `packages/api/src/adapters/http/http-inventory-adapter.ts`, and `packages/api/src/adapters/http/http-product-adapter.ts`, plus adapter tests. |
| Inventory hooks and UI | `apps/admin/src/features/inventory/hooks/use-inventory.ts`, `apps/admin/src/features/inventory/components/`, and `apps/admin/src/routes/admin-inventory-route.tsx`. Update the key update dialog and fixtures as part of the response change. |
| Product editor and entry points | `apps/admin/src/features/products/components/product-editor-page.tsx`, `apps/admin/src/features/orders/components/receipt-review-dialog.tsx`, and the products and dashboard routes under `apps/admin/src/routes/`, plus their tests. |
| Locales | `packages/i18n/src/locales/en.json` and `packages/i18n/src/locales/ar.json`. Use existing Base UI primitives and verify English LTR and Arabic RTL. |

Refresh pool, key, product, and dashboard queries affected by successful writes. In particular, importing keys or changing key eligibility can update stock on every linked product and fulfill waiting preorders.

## Acceptance checks

- Create one pool, import keys, and link two products. The import UI shows both linked products, the key dialog shows the pool name, and the two products retain separate prices and SKUs.
- Verify the lightweight selector and management summary parse their own payloads. Verify admin product fields survive HTTP parsing and public product responses still use the public schema.
- Check missing and deleted links, draft activation, inline creation and cancellation, explicit clear versus omission, and the exact reassignment request count after dismissal and confirmation.
- Check blocked reassignment and manifest-only pool deletion with localized feedback. Exercise dashboard and receipt-review import entry points in both locales.
- From the frontend root run `pnpm typecheck`, `pnpm lint`, `pnpm --filter @workspace/domain test`, `pnpm --filter @workspace/api test`, `pnpm --filter admin test`, and `pnpm build`.

[Approved shared inventory design](designs/decoupled-shared-inventories-for-products-and-keys.md)
