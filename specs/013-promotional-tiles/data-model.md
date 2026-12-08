# Data Model: 013 — Promotional Tiles

**Date**: 2026-12-08

---

## نموذج بيانات المكوّن

```typescript
// حقول البلاطة الواحدة (من collection في twilight.json)
interface TileData {
  // الصور
  'tiles.image'?: string | null;
  'tiles.mobile_image'?: string | null;
  'tiles.image_fit'?: 'cover' | 'contain';
  'tiles.desktop_focal'?: 'center' | 'top-left' | 'top-center' | 'top-right' |
                           'center-left' | 'center-right' |
                           'bottom-left' | 'bottom-center' | 'bottom-right';
  'tiles.mobile_focal'?: 'inherit-desktop' | 'center' | 'top-left' | 'top-center' |
                          'top-right' | 'center-left' | 'center-right' |
                          'bottom-left' | 'bottom-center' | 'bottom-right';
  // النص
  'tiles.eyebrow'?: string | null;
  'tiles.title'?: string | null;
  'tiles.description'?: string | null;
  // الزر والوجهة
  'tiles.url'?: string | null;
  'tiles.cta_label'?: string | null;
  'tiles.cta_style'?: 'outline' | 'solid' | 'text-link';
  'tiles.clickable_area'?: 'tile' | 'cta-only';
  'tiles.cta_color'?: string | null;
  // موضع النص
  'tiles.text_placement'?: 'overlay' | 'below';
  'tiles.text_h_align'?: 'start' | 'center' | 'end';
  'tiles.text_v_align'?: 'top' | 'center' | 'bottom';
  // التراكب والألوان
  'tiles.overlay_type'?: 'gradient' | 'solid' | 'none';
  'tiles.overlay_opacity'?: 'light' | 'medium' | 'strong';
  'tiles.text_color'?: string | null;
  'tiles.content_bg_color'?: string | null;
}

// نموذج الكتلة الكامل (data prop)
interface PromoTilesBlockData {
  tiles?: TileData[];
  // تخطيط
  promo_desktop_layout?: 'two-equal' | 'three-equal' | 'asymmetric' | 'four-equal';
  promo_asymmetric_position?: 'start' | 'end';
  promo_mobile_layout?: 'stacked' | 'two-col' | 'carousel';
  promo_section_width?: 'contained' | 'full-width';
  promo_aspect_ratio_desktop?: 'original' | 'square' | 'portrait' | 'landscape' | 'wide';
  promo_aspect_ratio_mobile?: 'original' | 'square' | 'portrait' | 'landscape' | 'wide';
  // مسافات وزوايا
  promo_section_spacing?: 'inherit' | 'compact' | 'default' | 'spacious';
  promo_section_radius?: 'inherit' | 'sharp' | 'subtle' | 'soft' | 'rounded' | 'extra-rounded';
  promo_tile_gap?: 'none' | 'small' | 'medium' | 'large';
  // ألوان ومظهر
  promo_section_scheme?: 'inherit' | 'light' | 'dark';
  promo_section_bg_color?: string | null;
  promo_section_title_color?: string | null;
  promo_section_description_color?: string | null;
  promo_image_hover?: boolean;
  // كاروسيل
  promo_carousel_show_arrows?: boolean;
  promo_carousel_show_pagination?: boolean;
  promo_carousel_autoplay?: boolean;
  // رأس القسم
  promo_section_eyebrow?: string | null;
  promo_section_title?: string | null;
  promo_section_description?: string | null;
  promo_section_heading_align?: 'start' | 'center' | 'end';
  // من المحرك
  position?: number;
  [key: string]: unknown;
}
```

---

## خريطة القيم الافتراضية

| الحقل | الافتراضي | القيم |
|-------|-----------|-------|
| `promo_desktop_layout` | `two-equal` | two-equal / three-equal / asymmetric / four-equal |
| `promo_asymmetric_position` | `start` | start / end |
| `promo_mobile_layout` | `stacked` | stacked / two-col / carousel |
| `promo_section_width` | `contained` | contained / full-width |
| `promo_aspect_ratio_desktop` | `portrait` | original / square / portrait / landscape / wide |
| `promo_aspect_ratio_mobile` | `portrait` | original / square / portrait / landscape / wide |
| `promo_section_spacing` | `inherit` | inherit / compact / default / spacious |
| `promo_section_radius` | `inherit` | inherit / sharp / subtle / soft / rounded / extra-rounded |
| `promo_tile_gap` | `medium` | none / small / medium / large |
| `promo_section_scheme` | `inherit` | inherit / light / dark |
| `promo_image_hover` | `true` | boolean |
| `promo_carousel_show_arrows` | `true` | boolean |
| `promo_carousel_show_pagination` | `true` | boolean |
| `promo_carousel_autoplay` | `false` | boolean |
| `tiles.image_fit` | `cover` | cover / contain |
| `tiles.desktop_focal` | `center` | (9 options) |
| `tiles.mobile_focal` | `inherit-desktop` | inherit-desktop + (9 options) |
| `tiles.cta_style` | `outline` | outline / solid / text-link |
| `tiles.clickable_area` | `tile` | tile / cta-only |
| `tiles.text_placement` | `overlay` | overlay / below |
| `tiles.text_h_align` | `start` | start / center / end |
| `tiles.text_v_align` | `bottom` | top / center / bottom |
| `tiles.overlay_type` | `gradient` | gradient / solid / none |
| `tiles.overlay_opacity` | `medium` | light / medium / strong |

---

## خريطة CSS Variables

| المتغير CSS | قيمة افتراضية | المصدر |
|------------|--------------|--------|
| `--promo-ratio-desktop` | `3/4` | aspect_ratio_desktop → portrait |
| `--promo-ratio-mobile` | `3/4` | aspect_ratio_mobile |
| `--promo-gap` | `12px` | tile_gap → medium |
| `--promo-radius` | `var(--forme-radius, 2px)` | section_radius → inherit |
| `--promo-spacing` | `var(--forme-section)` | section_spacing → inherit |
| `--promo-overlay-opacity` | `0.45` | overlay_opacity → medium |
| `--promo-overlay-opacity-light` | `0.25` | overlay_opacity → light |
| `--promo-overlay-opacity-strong` | `0.65` | overlay_opacity → strong |

---

## نموذج collection في twilight.json

```json
{
  "id": "tiles",
  "type": "collection",
  "format": "collection",
  "required": true,
  "minLength": 1,
  "maxLength": 4,
  "label": null,
  "item_label": "بلاطة ترويجية",
  "value": [
    {
      "tiles.image": null,
      "tiles.title": "",
      "tiles.url": "/",
      "tiles.cta_label": "تسوّق الآن",
      "tiles.text_placement": "overlay",
      "tiles.overlay_type": "gradient"
    }
  ],
  "fields": [ ... ]
}
```
