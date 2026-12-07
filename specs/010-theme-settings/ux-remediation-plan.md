# Specification 010 Follow-up — Theme Settings UX Remediation Plan

**Status:** Proposed; awaiting merchant/product approval  
**Scope:** Information architecture, field presentation, wording, and safe legacy handling  
**Out of scope until approval:** application code, `twilight.json`, engine changes, commits, and publishing  
**Baseline reviewed:** commit `a64c774`, `@salla.sa/twilight-theme-engine` 1.0.228

## 1. Tracking decision

Track this work as a follow-up inside specification 010, not as specification 011.

Reasons:

- It remediates the merchant experience of settings delivered by 010.
- It does not introduce a new storefront capability set.
- It must retain 010's setting IDs, defaults, fallback rules, tests, and QA evidence.
- A separate numbered feature would obscure the compatibility relationship with 010.

If the missing independent header icon-colour requirement is confirmed, implement that small
delta in this follow-up and amend the 010 contract explicitly. Do not silently reinterpret the
existing text-colour fields.

## 2. Evidence and editor boundary

### 2.1 Sources reviewed

- Official React settings guide: <https://docs.salla.dev/twilight/react/guide/settings>
- Official `twilight.json` reference: <https://docs.salla.dev/twilight/react/guide/twilight-json>
- Official local editor guide: <https://docs.salla.dev/twilight/react/local-development/run-locally>
- Official theme data reference: <https://docs.salla.dev/twilight/react/data/theme>
- Installed engine 1.0.228:
  - `dist/vite/plugins/twilight-schema` source map
  - `dist/dev/editor/fields` source map
  - `dist/dev/editor/SettingsPanel` source map
- Current `twilight.json`, all application references, engine template references, 010 documents,
  and browser QA evidence.

### 2.2 Capability matrix

| Capability | Marketplace / production contract | Local editor 1.0.228 | Decision for FORME |
|---|---|---|---|
| Arbitrary setting groups | The dashboard reads top-level `groups`, and FORME already maps 26 Header settings plus 3 Footer settings to its two declared groups. The React reference does not document the group shape or authorize arbitrary nested categories. | Group metadata is ignored; all settings become one list. | Preserve the existing Header/Footer mappings, but do not invent eight more group types without portal proof. |
| Section headings | Supported with `static/title`. | `static` entries are dropped by `buildTwilightSchema`. | Use plain production headings; accept that local will remain flat. |
| Separators | Supported with `static/line`. | Dropped. | Use sparingly between subsections. |
| Informational fields | Supported with `static/description`. | Dropped. | Use for one-sentence guidance and legacy notes. |
| Collapsible setting sections | Not documented for global settings. | Not supported. Collection rows only are collapsible. | Do not promise collapsible categories. |
| Toggle | `boolean/switch` is supported. | Native checkbox control. | Keep for all booleans. |
| Native colour picker | `string/color` is supported. | Incorrectly classified as a one-line text input. | Keep `color`; judge the production UI, not local rendering. |
| Image selection | `string/image` is supported. | URL input, preview, and local file upload. | Keep for alternate logos. |
| Conditional visibility | `conditions` is supported. | Implemented by `conditionsMet`. | Use only for direct, deterministic dependencies. |
| Setting order | Settings are declared and presented in array order; official guidance groups them with ordered static entries. | Array order is preserved. | Reorder the manifest without changing functional IDs. |
| Visual option previews | No documented per-option image/thumbnail contract for global settings. A component-level `image` is documented only for the add-block gallery. | Dropdowns render text-only `<option>` elements. | Do not add Aali-style setting images without production portal proof. |
| Localized setting labels/help | Per-field `label` and `description` are documented as text strings, not `{ar,en}` objects. `multilanguage` changes the merchant-entered value, not the editor label. | One string is shown in both AR and EN editor modes. | Use concise Arabic. Do not invent localized label objects. |
| Hidden field | `string/hidden` is documented for string values. There is no generic hidden/deprecated flag for existing booleans/dropdowns. | `hidden` is incorrectly rendered as text. | Do not change legacy boolean types or use fake impossible conditions. |
| Deprecated metadata | Not documented. | Not supported. | Explain compatibility fields if they must remain visible. |
| Custom HTML/CSS/JS in editor | `labelHTML` is mentioned as dashboard-read, but its visual contract is not specified. Injecting editor CSS/JS is unsupported. | Static entries are absent; no parity. | Replace current styled HTML titles with plain static fields. |

### 2.3 Required distinction

The local editor is a developer preview, not the production acceptance oracle. In 1.0.228 it:

- removes the nine current `static` headings/dividers;
- renders the eleven current `string/color` fields as plain text (and would also render
  `string/hidden` as text);
- does preserve ordering and conditional visibility;
- does support image picking more richly than a plain text input.

Therefore the flat local screenshot and text-like colour inputs do not prove that the production
dashboard lacks headings or native colour controls. Conversely, the local editor must not be used
to claim production support for undocumented grouping, collapsible panels, or option thumbnails.
Traditional Twig themes and another theme's production configuration may use dashboard behavior
that is undocumented for Twilight React; Aali is a visual reference, not an API contract.

## 3. Confirmed problems in FORME

1. The global list has 64 entries: 55 functional settings and 9 static decorations. The functional
   settings are ordered by implementation history, not merchant task.
2. The current static titles embed styled HTML. Plain `static/title|description|line` fields are the
   supported, portable alternative.
3. Only four global settings currently use `conditions`: desktop menu overflow, two store-info
   fields, and bottom-nav categories. The five custom palette fields are always shown.
4. Header settings added by 010 appear after unrelated product, footer, and colour settings.
5. Legacy and replacement controls are both exposed: `header_is_sticky` vs. `header_scroll_*`,
   `topnav_is_dark` vs. `header_scheme`, and `footer_is_dark` vs. `footer_scheme`.
6. Several labels describe implementation concepts (`Lite`, `Default`, `Contain`, `Cover`, pixel
   values) instead of the visible outcome.
7. `is_more_button_enabled` is labelled as a homepage-wide control, but FORME consumes it only for
   the Brands block. It also has no explicit boolean default.
8. `imageZoom` has no consumer in FORME's forked `ProductGallery`; the visible control currently
   cannot be relied on to change storefront behavior.
9. `header_text_color` and `header_text_color_dark` deliberately control text and icons together.
   No independent `header_icon_color` setting, token, consumer, or 010 contract exists.
10. Global setting labels/descriptions are Arabic-only by the supported schema. The local EN/AR
    switch does not localize them.
11. Architecture/task notes that say “23 new settings” are incorrect. Specification 010 correctly
    says 22; the manifest moved from 33 to 55 functional settings.

## 4. Proposed production information architecture

Use one ordered settings array with plain static category/subsection headings, while preserving the
29 existing `header`/`footer` group assignments. In production those mappings may surface Header and
Footer separately; in the local editor they do not. For every other category, ordered static fields
are the strongest officially documented alternative to nested or collapsible groups.

The exact order below includes every existing functional ID once.

### 4.1 الهوية البصرية والألوان

1. `forme_palette`
2. `forme_default_scheme`
3. `forme_accent_source`
4. `forme_color_background` — show only when `forme_palette = custom`
5. `forme_color_surface` — show only when `forme_palette = custom`
6. `forme_color_text` — show only when `forme_palette = custom`
7. `forme_color_muted` — show only when `forme_palette = custom`
8. `forme_color_accent` — show only when `forme_palette = custom` and
   `forme_accent_source = palette`

### 4.2 رأس الصفحة

#### التخطيط

1. `header_layout`
2. `header_full_width`

#### الشعار

3. `header_logo_width`
4. `header_logo_width_mobile`
5. `header_logo_dark`
6. `header_logo_transparent`

#### سطح المكتب

7. `enable_more_menu` — only for `header_layout = default`
8. `important_links` — only for `header_layout = default`
9. `header_show_store_info` — only for `header_layout = lite`
10. `header_store_info_home_only` — only for lite layout with store info enabled

#### سلوك التمرير

11. `header_scroll_desktop`
12. `header_scroll_mobile`
13. `header_show_shadow`

#### الألوان والحدود

14. `header_scheme`
15. `header_bg_color`
16. `header_text_color`
17. `header_border_color`
18. `header_bg_color_dark`
19. `header_text_color_dark`
20. `header_border_color_dark`

#### الأيقونات

21. `header_cart_icon`

#### توافق الإصدارات السابقة

22. `header_is_sticky`
23. `topnav_is_dark`

The last two are fallback inputs only. There is no documented safe way to hide these existing
booleans while guaranteeing retention of saved values. Keep them at the end behind a short static
compatibility note unless a production portal experiment proves a non-destructive hiding path.

### 4.3 التنقل والجوال

1. `mobile_bottom_nav`
2. `mobile_bottom_nav_categories` — only when the bottom bar is enabled
3. `mobile_header_menu_btn`

### 4.4 شريط الإعلانات

1. `announcement_is_dark`

### 4.5 بطاقات المنتجات وصفحات القوائم

1. `product_card_layout`
2. `product_card_img_ratio` — only when `product_card_layout = vertical`
3. `notify_when_available_in_card`
4. `product_index_show_breadcrumbs`

### 4.6 صفحة المنتج ومعرض الصور

1. `product_show_breadcrumbs`
2. `show_tags`
3. `slider_background_size`
4. `imageZoom` — mark as unresolved until its consumer is restored or production ownership is proven

### 4.7 السلة وتجربة الشراء

1. `enable_add_product_toast`
2. `sticky_add_to_cart`
3. `product_options_collapsible`

### 4.8 أقسام الصفحة الرئيسية الجاهزة

1. `squar_photo_bg_image_size`
2. `vertical_fixed_products`
3. `is_more_button_enabled`

### 4.9 تذييل الصفحة

1. `footer_scheme`
2. `footer_show_watermark`
3. `footer_is_dark` — legacy fallback, after a compatibility note

### 4.10 التخطيط والحركة

1. `forme_border_radius`
2. `forme_section_spacing`
3. `forme_animations`

## 5. Complete field audit and presentation recommendation

Legend: **keep** preserves the current control; **condition** adds supported visibility rules;
**reword** changes merchant-facing text only; **legacy** preserves ID/value for fallback.

### 5.1 Visual identity and colours

| ID | Purpose / consumer | Current → recommended | Dependency / finding |
|---|---|---|---|
| `forme_palette` | Palette tokens in `app/lib/formePalette.ts` | dropdown → keep; label `لوحة ألوان المتجر` | Root choice. |
| `forme_default_scheme` | Global light/dark class and SSR tokens | dropdown → keep; label `مظهر المتجر` | Replaces no palette value. |
| `forme_accent_source` | Chooses palette or native store accent | dropdown → keep; label `مصدر لون الأزرار والروابط` | Always relevant. |
| `forme_color_background` | Custom page background token | color → keep + condition; label `خلفية الصفحة` | `forme_palette = custom`. |
| `forme_color_surface` | Custom card/surface token | color → keep + condition; label `خلفية البطاقات والأقسام` | `forme_palette = custom`. |
| `forme_color_text` | Custom primary text token | color → keep + condition; label `النص الأساسي` | `forme_palette = custom`. |
| `forme_color_muted` | Custom secondary text token | color → keep + condition; label `النص الثانوي` | `forme_palette = custom`. |
| `forme_color_accent` | Custom accent token | color → keep + two conditions; label `الأزرار والروابط` | Custom palette + palette accent source. |

### 5.2 Header

| ID | Purpose / consumer | Current → recommended | Dependency / finding |
|---|---|---|---|
| `header_layout` | Selects `Header` lite/default structure | dropdown → keep; options `مبسّط` / `شريط علوي وقائمة أفقية` | Add original guide only if production supports it. |
| `header_full_width` | Full-width body class | switch → keep; label `تمديد الرأس بعرض الشاشة` | None. |
| `header_logo_width` | Desktop logo max-width token | dropdown → keep; remove pixels from primary labels | Use short help for approximate sizes. |
| `header_logo_width_mobile` | Mobile logo max-width token | dropdown → keep | Independent from desktop. |
| `header_logo_dark` | Alternate logo in dark scheme | image → keep; label `شعار للخلفية الداكنة` | Optional; dark may come from inherit. |
| `header_logo_transparent` | Alternate logo over first hero | image → keep; label `شعار فوق صورة الواجهة` | Cross-block state cannot be conditioned safely. |
| `enable_more_menu` | One-line desktop menu with overflow | switch → keep + existing condition; shorter label `تجميع الروابط الزائدة ضمن «المزيد»` | `header_layout = default`. |
| `important_links` | Important links in desktop top bar | switch → keep + condition; correct punctuation | `header_layout = default`. |
| `header_show_store_info` | Store intro under lite header | switch → keep + existing condition; shorter help | `header_layout = lite`. |
| `header_store_info_home_only` | Limits intro to home | switch → keep + existing conditions | Lite + store info enabled. |
| `header_scroll_desktop` | Desktop scroll mode | dropdown → keep; concise visible-effect options | New setting; precedence over legacy. |
| `header_scroll_mobile` | Mobile scroll mode | dropdown → keep | New setting; precedence over legacy. |
| `header_show_shadow` | Shadow on solid sticky header | switch → keep; label `إظهار ظل عند تثبيت الرأس` | OR dependencies cannot be expressed with documented conditions. |
| `header_scheme` | Header light/dark/inherit mode | dropdown → keep; label `مظهر رأس الصفحة` | Precedence over `topnav_is_dark`. |
| `header_bg_color` | Light header background override | color → keep; label `خلفية الرأس — المظهر الفاتح` | Optional. |
| `header_text_color` | Light header text **and icons** | color → keep; accurately label `النص والأيقونات — المظهر الفاتح` | Combined by current contract. |
| `header_border_color` | Light header bottom border | color → keep; label `الحد السفلي — المظهر الفاتح` | Optional. |
| `header_bg_color_dark` | Dark header background override | color → keep; label `خلفية الرأس — المظهر الداكن` | Optional. |
| `header_text_color_dark` | Dark header text **and icons** | color → keep; accurately label `النص والأيقونات — المظهر الداكن` | Combined by current contract. |
| `header_border_color_dark` | Dark header bottom border | color → keep; label `الحد السفلي — المظهر الداكن` | Optional. |
| `header_cart_icon` | Cart SVG variant in `Header.tsx` | dropdown → keep; text-only options until visual previews are proven | Independent icon colours are missing. |
| `header_is_sticky` | Fallback used by `resolveScrollMode` | switch → legacy section; label `تثبيت الرأس للمتاجر القديمة` | Read only if new scroll setting is absent. |
| `topnav_is_dark` | Fallback used by `resolveScheme` | switch → legacy section; label `رأس داكن للمتاجر القديمة` | Read only if `header_scheme` is absent. |

### 5.3 Navigation, announcement, footer, and global layout

| ID | Purpose / consumer | Current → recommended | Dependency / finding |
|---|---|---|---|
| `mobile_bottom_nav` | Enables `MobileBottomBar` | switch → keep; label `شريط التنقل أسفل الجوال` | Drives safe hamburger fallback. |
| `mobile_bottom_nav_categories` | Categories tab in bottom bar | switch → keep + existing condition; label `إظهار «الفئات»` | Bottom bar enabled. |
| `mobile_header_menu_btn` | Requests mobile header menu button | switch → keep; label `زر القائمة في رأس الجوال` | Effective button may be forced on for accessibility. |
| `announcement_is_dark` | Fallback scheme for ads without native colours | switch → keep; label `استخدام خلفية داكنة افتراضيًا` | Native ad colours take precedence. |
| `footer_scheme` | Footer scheme in `Footer.tsx` | dropdown → keep; label `مظهر التذييل` | Precedence over legacy. |
| `footer_show_watermark` | Large store-name mark | switch → keep; label `إظهار اسم المتجر الكبير` | Explain visible result, not “watermark”. |
| `footer_is_dark` | Footer fallback | switch → legacy section; label `تذييل داكن للمتاجر القديمة` | Read only if `footer_scheme` absent. |
| `forme_border_radius` | Global radius token | dropdown → keep; labels `حادة/خفيفة/ناعمة/مستديرة/مستديرة جدًا` | Move pixels to help text. |
| `forme_section_spacing` | Global home-section spacing token | dropdown → keep; labels `متقاربة/متوازنة/واسعة` | Move pixels out of merchant labels. |
| `forme_animations` | Global motion kill-switch | switch → keep; label `الحركات والانتقالات` | Existing reduced-motion behavior remains. |

### 5.4 Product, commerce, and built-in homepage blocks

| ID | Purpose / consumer | Current → recommended | Dependency / finding |
|---|---|---|---|
| `product_card_layout` | Default card orientation | dropdown → keep; label `اتجاه بطاقة المنتج` | Applies to home/list defaults. |
| `product_card_img_ratio` | Vertical card image ratio | dropdown → keep + condition; label `نسبة صورة البطاقة` | `product_card_layout = vertical`. |
| `notify_when_available_in_card` | Out-of-stock card CTA | switch → keep; label `زر «أعلمني عند التوفر»` | Product cards only. |
| `product_index_show_breadcrumbs` | Breadcrumbs on product listings | switch → keep; label `مسار التنقل في صفحات المنتجات` | Listing pages. |
| `product_show_breadcrumbs` | Product page breadcrumbs | switch → keep; label `مسار التنقل` | Product page. |
| `show_tags` | Product tags | switch → keep; label `إظهار وسوم المنتج` | Product page. |
| `slider_background_size` | Product gallery image fit | dropdown → keep; options `إظهار الصورة كاملة` / `ملء الإطار` | Product gallery. |
| `imageZoom` | Intended product image zoom | switch → retain ID but flag unresolved | No FORME consumer found. |
| `enable_add_product_toast` | Enhanced add-to-cart notice | switch → keep; label `إشعار بعد الإضافة للسلة` | Hook + engine toaster. |
| `sticky_add_to_cart` | Mobile sticky add controls | switch → keep; label `تثبيت الشراء أسفل الجوال` | Product page. |
| `product_options_collapsible` | Collapsible options in product/cart | switch → keep; shorten help to one sentence | Only affects products with more than two options. |
| `squar_photo_bg_image_size` | Fit for built-in square-photo block | dropdown → keep/reword; label `عرض صور قسم الصور المربعة` | Preserve misspelled ID. |
| `vertical_fixed_products` | Card orientation in fixed-products block | switch → keep/reword; label `بطاقات عمودية في قسم المنتجات الثابتة` | Built-in home block. |
| `is_more_button_enabled` | “View all” in FORME Brands block | switch → keep/reword; label `إظهار «عرض الكل» في قسم العلامات التجارية` | Add explicit false default after compatibility test. |

## 6. Precedence and legacy strategy

| Concern | Primary setting | Legacy fallback | Presentation rule |
|---|---|---|---|
| Header scroll | `header_scroll_desktop`, `header_scroll_mobile` | `header_is_sticky` | New settings first. Legacy at end of Header under a compatibility note. |
| Header scheme | `header_scheme` | `topnav_is_dark` | New setting first. Do not imply both are applied. |
| Footer scheme | `footer_scheme` | `footer_is_dark` | New setting first. Legacy at end of Footer. |
| Global palette vs. header | Global palette/scheme | Header optional colours | Header explicit values override derived global tokens. |
| Mobile navigation | Bottom bar + categories + requested header button | Safety rule in `computeEffectiveHeaderBtn` | Explain that FORME may keep a menu entry visible when needed for navigation. |
| Product image display | Card ratio, gallery fit, square-photo fit | None | Keep in their separate surfaces; similar wording must not imply shared behavior. |

Do not:

- rename IDs;
- change a legacy boolean to `string/hidden`;
- remove a declared legacy setting before production retention behavior is proven;
- use impossible conditions as a hiding hack;
- copy Aali images or editor markup;
- fork or patch the engine to improve the merchant editor.

## 7. Visual guidance decision

The settings that would benefit most from original visual examples are header layout, scroll mode,
cart icon, card orientation, image ratio, radius, and spacing. The current documented global-setting
schema does not provide per-option preview images, and the local editor renders text-only selects.

Plan:

1. First use outcome-based Arabic labels and short descriptions.
2. Use original FORME images only if a production portal experiment confirms an official,
   Marketplace-safe field for global-setting guides.
3. Use component `image` previews only for the add-home-block gallery, where they are documented.
4. Do not use instructional images for switches, colour pickers, or self-explanatory controls.

## 8. Missing or unresolved approved behavior

### 8.1 Independent Header icon colours

Not implemented. Current 010 requirements explicitly define `header_text_color` and
`header_text_color_dark` as combined text-and-icon controls using `currentColor`. If an external
approved decision supersedes that contract, the safe remediation is to add two new IDs:

- `header_icon_color`
- `header_icon_color_dark`

They would fall back to the corresponding text colour when unset. This requires explicit approval
because it adds settings and changes the 010 contract; it must not repurpose the existing text IDs.

### 8.2 Product image zoom

`imageZoom` is declared and typed by the engine, but FORME's forked `ProductGallery` does not read it.
Before implementation, decide whether to restore this existing control's behavior or classify it as
legacy after verifying production ownership. Leaving a visible no-op control is not acceptable.

## 9. Focused remediation sequence after approval

1. **Production proof:** validate a minimal manifest in a real Salla preview for plain static fields,
   native colours/images, conditions, order, and any proposed visual guide mechanism.
2. **Manifest-only IA pass:** reorder the 55 IDs; preserve the 29 existing Header/Footer group
   assignments; replace styled HTML static fields with plain static headings/descriptions/lines;
   add the safe conditions listed above; shorten Arabic copy.
3. **Compatibility pass:** preserve all defaults/selected values and IDs; keep three legacy fallbacks;
   add explicit regression cases for old payloads with new keys absent.
4. **Behavior gap pass:** only with approval, restore `imageZoom` and add independent icon-colour
   settings if the prior decision is confirmed.
5. **Verification:** `pnpm check:manifest`, `pnpm build`, `pnpm typecheck`, `pnpm test`, then production
   editor screenshots in Arabic and storefront verification at `/ar` and `/en`.
6. **Documentation:** update the 010 contract/data model and QA handoff only for approved deltas.

## 10. Approval gates

Implementation must not start until the owner approves:

1. the ordered hierarchy in section 4;
2. the conservative visible legacy section pending production proof;
3. whether independent icon colours are a binding prior requirement and may add two IDs;
4. whether `imageZoom` behavior should be restored in this follow-up.

