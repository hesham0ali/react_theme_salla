# Demo-store fixtures (T002)

Store: the dev store linked in `.env` (`VITE_STORE_DOMAIN`, store id 1510890315). The developer
completes this checklist in the Salla dashboard; the agent cannot change store data.

**Agent pre-check, 2026-12-03** — read-only `GET` requests to the public storefront API
(`https://api.salla.dev/store/v1`, header `store-identifier`), the same API the theme uses. Only
the first page of `products?source=latest` (15 items) was inspected; the catalogue may hold
more. Nothing was written. The Salla merchant tools connected to this session point at a
different, live store (id 1436297934) and were **not** used.

Legend: ✅ present per pre-check · ⚠️ partly present · ❌ missing per pre-check · ❓ not
checkable through the public API.

## Navigation and announcements

- [ ] Header menu with ≥ 7 top-level items — ✅ 23 top-level items.
- [ ] Nested sub-items 3 levels deep — ✅ depth 3.
- [ ] At least one menu item with an image (mega panel images) — ❌ 0 items with an image.
- [ ] Footer menu — ✅ 7 items.
- [ ] Two or more active announcements, one with merchant colours, one without a link — ❌ the
      `advertisements` endpoint returns none.

## Store information

- [ ] Arabic and English enabled — ✅ `ar` and `en` in store settings.
- [ ] Two or more currencies — ✅ several currencies listed (AED, AUD, BHD, …).
- [ ] Contact details — ✅ mobile, phone, email, Telegram.
- [ ] Social profiles — ✅ Instagram, X, TikTok, YouTube.
- [ ] Payment methods shown in the footer — ❓ verify in the running theme.
- [ ] Tax number (and certificate) — ❌ no `tax` value in store settings.

## Products (card states)

- [ ] Simple product, in stock, no options — ✅ several.
- [ ] Product with **required** options (size + colour) — ✅ e.g. 1303461379 (colour, thumbnail,
      single-option, all required), 73203761 (colour, required).
- [ ] One **unavailable** option combination on that product — ❓ needs SKU data in the dashboard.
- [ ] Discounted product — ✅ 5 on sale (e.g. 2106933489).
- [ ] Sold-out product with notify enabled — ⚠️ 3 sold out (e.g. 915301909); whether notify is
      enabled is a store setting to confirm.
- [ ] Pre-order product — ❌ none found.
- [ ] Booking product — ❌ none found (2 products of type `service`, not `booking`).
- [ ] Product with no image — ❌ none found.
- [ ] Long product names in both languages — ❓ check English names in the dashboard.
- [ ] Product with options whose required option has no list values (e.g. a required date
      field) — ✅ 677709975 (required `date` option); useful for G1 and the option sheet.

## Required for gate G1 (T004)

- [ ] A product page for a product with required options (e.g. 73203761 or 1303461379) and a
      second product with required options to use as the control. On 73203761 only green
      (أخضر) is in stock (5); the other colours show "نفدت الكمية" by design. Every
      combination of 1303461379 is unlimited.
- [ ] A shopper session on the dev store in a browser (guest is enough for adding to cart).
