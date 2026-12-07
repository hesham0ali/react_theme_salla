/**
 * The FORME colour system: six presets or the merchant's own colours, turned into a light
 * and a dark set of scheme tokens whose text and controls always meet WCAG 2.1 AA contrast.
 *
 * Ported from the FORME reference (`react_theme_salla/src/theme.js`, `buildTheme`), with the
 * settings model of `specs/001-storefront-foundation/contracts/theme-settings.md` and the
 * token roles of `contracts/design-tokens.md`. Every colour this module returns is a
 * normalised `#RRGGBB`; merchant strings never pass through unvalidated.
 */

export type PaletteId = 'monochrome' | 'forest' | 'luxury' | 'ocean' | 'bloom' | 'olive';
export type PaletteChoice = PaletteId | 'custom';
export type AccentSource = 'palette' | 'store';

/** The six base colours of a palette (the reference's `c`). */
export interface BasePalette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
}

/** One scheme's resolved tokens (the reference's `L` / `D`). */
export interface SchemeTokens {
  bg: string;
  alt: string;
  text: string;
  muted: string;
  accent: string;
  accentHover: string;
  onAccent: string;
  accentText: string;
  focus: string;
  sale: string;
  onSale: string;
  error: string;
}

export interface FormeSchemes {
  light: SchemeTokens;
  dark: SchemeTokens;
}

/** The theme settings this module reads (`twilight.json`, `contracts/theme-settings.md`). */
export interface FormeColourSettings {
  forme_palette?: unknown;
  forme_accent_source?: unknown;
  forme_color_background?: unknown;
  forme_color_surface?: unknown;
  forme_color_text?: unknown;
  forme_color_muted?: unknown;
  forme_color_accent?: unknown;
}

export const DEFAULT_PALETTE: PaletteId = 'olive';
export const DEFAULT_ACCENT_SOURCE: AccentSource = 'palette';

const WHITE = '#FFFFFF';
const BLACK = '#000000';

/** The reference presets (`theme.js` `PRESETS`). */
export const PRESETS: Readonly<Record<PaletteId, BasePalette>> = {
  monochrome: { bg: '#FFFFFF', surface: '#F3F3F3', text: '#171717', muted: '#666666', accent: '#111111', onAccent: WHITE },
  forest: { bg: '#FFFFFF', surface: '#E8EDE7', text: '#17251C', muted: '#59675C', accent: '#24683E', onAccent: WHITE },
  luxury: { bg: '#F8F5EF', surface: '#E9E2D8', text: '#2A231D', muted: '#665B50', accent: '#755437', onAccent: WHITE },
  ocean: { bg: '#FFFFFF', surface: '#E7EFF6', text: '#172B40', muted: '#506779', accent: '#176799', onAccent: WHITE },
  bloom: { bg: '#FFF8FA', surface: '#F4E4ED', text: '#351F32', muted: '#775B70', accent: '#A02C64', onAccent: WHITE },
  olive: { bg: '#F7F6F2', surface: '#EEEDE9', text: '#171717', muted: '#5B5B52', accent: '#565A42', onAccent: WHITE },
};

const PALETTE_IDS = Object.keys(PRESETS) as PaletteId[];

/** `#RGB` / `#RRGGBB` (any case) as `#RRGGBB`; anything else is `null`. */
export function normalizeHex(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const digits =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((char) => char + char)
          .join('')
      : match[1];
  return `#${digits.toUpperCase()}`;
}

/** A dropdown setting arrives as a string or `[{ value }]` (`guide/settings`). */
export function readChoice(raw: unknown): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'string') return first;
  const value = (first as { value?: unknown } | null | undefined)?.value;
  return typeof value === 'string' ? value : undefined;
}

export function paletteChoice(raw: unknown): PaletteChoice {
  const value = readChoice(raw);
  if (value === 'custom') return 'custom';
  return PALETTE_IDS.includes(value as PaletteId) ? (value as PaletteId) : DEFAULT_PALETTE;
}

export function accentSource(raw: unknown): AccentSource {
  const value = readChoice(raw);
  return value === 'store' || value === 'palette' ? value : DEFAULT_ACCENT_SOURCE;
}

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toHex = (values: number[]) =>
  `#${values
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
    .toUpperCase()}`;

/** Mix `a` toward `b` by `t` (0–1), per channel. */
export function mix(a: string, b: string, t: number): string {
  const A = rgb(a);
  const B = rgb(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
}

/** WCAG relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours. */
export function contrast(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const minContrast = (color: string, against: string[]) =>
  Math.min(...against.map((bg) => contrast(color, bg)));

/**
 * `color` if it reaches `target` against every background, else the first mix of it toward
 * black or white (darker grounds try white first) that does — the reference's `ensure`.
 */
export function ensure(color: string, against: string[], target: number): string {
  if (minContrast(color, against) >= target) return color;
  const average = against.reduce((sum, bg) => sum + luminance(bg), 0) / against.length;
  const ends = average > 0.18 ? [BLACK, WHITE] : [WHITE, BLACK];
  for (const end of ends) {
    for (let step = 1; step <= 25; step += 1) {
      const candidate = mix(color, end, step / 25);
      if (minContrast(candidate, against) >= target) return candidate;
    }
  }
  return BLACK;
}

/** Whether black or white text reaches AA on both grounds. */
const textFitsBoth = (bg: string, surface: string) =>
  [BLACK, WHITE].some((c) => contrast(c, bg) >= 4.5 && contrast(c, surface) >= 4.5);

/**
 * The surface as chosen, unless no text colour could reach AA on both it and the background
 * (e.g. white background with a black surface): then it is moved toward the background just
 * far enough. Without this, FR-030's "always readable" could not hold for every custom pair.
 */
function readableSurface(bg: string, surface: string): string {
  for (let step = 0; step <= 20; step += 1) {
    const candidate = step === 0 ? surface : mix(surface, bg, step / 20);
    if (textFitsBoth(bg, candidate)) return candidate;
  }
  return bg;
}

/**
 * The palette the merchant chose: a preset, or the custom colours with each missing or
 * invalid one taken from the default preset. The accent is the palette's (default) or the
 * store's dashboard primary colour; the colour of text on it is always derived.
 */
export function buildBasePalette(
  settings: FormeColourSettings | null | undefined,
  storePrimary?: unknown
): BasePalette {
  const choice = paletteChoice(settings?.forme_palette);
  const fallback = PRESETS[DEFAULT_PALETTE];
  const base: BasePalette =
    choice === 'custom'
      ? {
          bg: normalizeHex(settings?.forme_color_background) ?? fallback.bg,
          surface: normalizeHex(settings?.forme_color_surface) ?? fallback.surface,
          text: normalizeHex(settings?.forme_color_text) ?? fallback.text,
          muted: normalizeHex(settings?.forme_color_muted) ?? fallback.muted,
          accent: normalizeHex(settings?.forme_color_accent) ?? fallback.accent,
          onAccent: WHITE,
        }
      : { ...PRESETS[choice] };

  if (accentSource(settings?.forme_accent_source) === 'store') {
    base.accent = normalizeHex(storePrimary) ?? base.accent;
  }
  base.surface = readableSurface(base.bg, base.surface);
  base.onAccent = ensure(WHITE, [base.accent], 4.5);
  return base;
}

/** The light and dark scheme tokens for a palette (the reference's `buildTheme`). */
export function buildSchemes(c: BasePalette): FormeSchemes {
  const lBg = c.bg;
  const lAlt = c.surface;
  const lAccent = c.accent;
  const lOnAccent = ensure(c.onAccent, [lAccent], 4.5);
  const lSale = ensure('#9C3F2A', [lBg, lAlt], 4.5);
  const light: SchemeTokens = {
    bg: lBg,
    alt: lAlt,
    text: ensure(c.text, [lBg, lAlt], 4.5),
    muted: ensure(c.muted, [lBg, lAlt], 4.5),
    accent: lAccent,
    accentHover: mix(lAccent, luminance(lOnAccent) > 0.5 ? BLACK : WHITE, 0.16),
    onAccent: lOnAccent,
    accentText: ensure(c.accent, [lBg, lAlt], 4.5),
    focus: ensure(c.accent, [lBg, lAlt], 3),
    sale: lSale,
    onSale: ensure(WHITE, [lSale], 4.5),
    error: ensure('#A3321F', [lBg, lAlt], 4.5),
  };

  const textIsDarker = luminance(c.text) <= luminance(c.bg);
  let dBg = textIsDarker ? c.text : c.bg;
  for (let guard = 0; guard < 100 && luminance(dBg) > 0.045; guard += 1) {
    dBg = mix(dBg, BLACK, 0.12);
  }
  let dText = ensure(textIsDarker ? c.bg : c.text, [dBg], 7);
  const dAlt = mix(dBg, dText, 0.07);
  // Narrowing of the reference: it only checked text against the dark background; text must
  // also stay readable on the dark alternate surface (data-model.md invariants).
  dText = ensure(dText, [dBg, dAlt], 4.5);
  const dAccent = contrast(c.accent, dBg) >= 3 ? c.accent : ensure(c.accent, [dBg, dAlt], 3);
  const dOnAccent = ensure(c.onAccent, [dAccent], 4.5);
  const dSale = ensure(mix('#9C3F2A', WHITE, 0.45), [dBg, dAlt], 4.5);
  const dark: SchemeTokens = {
    bg: dBg,
    alt: dAlt,
    text: dText,
    muted: ensure(mix(dText, dBg, 0.3), [dBg, dAlt], 4.5),
    accent: dAccent,
    accentHover: mix(dAccent, luminance(dOnAccent) > 0.5 ? BLACK : WHITE, 0.16),
    onAccent: dOnAccent,
    accentText: ensure(mix(c.accent, dText, 0.35), [dBg, dAlt], 4.5),
    focus: ensure(c.accent, [dBg, dAlt], 3),
    sale: dSale,
    onSale: ensure(dBg, [dSale], 4.5),
    error: ensure('#F08A75', [dBg, dAlt], 4.5),
  };

  return { light, dark };
}

/**
 * A merchant announcement's colours (`Advertisement.colors`): the background as chosen, the
 * text corrected to AA on it. `null` when the background is not a valid colour.
 */
export function adColours(
  colors: { bg?: unknown; text?: unknown } | null | undefined
): { bg: string; text: string } | null {
  const bg = normalizeHex(colors?.bg);
  if (!bg) return null;
  const text = normalizeHex(colors?.text) ?? (luminance(bg) > 0.18 ? BLACK : WHITE);
  return { bg, text: ensure(text, [bg], 4.5) };
}

const TOKEN_NAMES: Record<keyof SchemeTokens, string> = {
  bg: 'bg',
  alt: 'alt',
  text: 'text',
  muted: 'muted',
  accent: 'accent',
  accentHover: 'accent-hover',
  onAccent: 'on-accent',
  accentText: 'accent-text',
  focus: 'focus',
  sale: 'sale',
  onSale: 'on-sale',
  error: 'error',
};

/** The engine's brand tokens FORME takes over when the palette accent is used. */
export const ENGINE_PRIMARY_TOKENS = [
  '--color-primary',
  '--color-primary-dark',
  '--color-primary-light',
  '--color-primary-reverse',
] as const;

export interface FormeTokenSet {
  /** `--forme-l-*` and `--forme-d-*`. */
  scheme: Record<string, string>;
  /** The engine's `--color-primary*` family, only when the accent source is the palette. */
  enginePrimary: Record<string, string>;
}

/** Every CSS custom property FORME sets for the given settings. */
export function formeTokens(
  settings: FormeColourSettings | null | undefined,
  storePrimary?: unknown
): FormeTokenSet {
  const { light, dark } = buildSchemes(buildBasePalette(settings, storePrimary));
  const scheme: Record<string, string> = {};
  for (const key of Object.keys(TOKEN_NAMES) as (keyof SchemeTokens)[]) {
    scheme[`--forme-l-${TOKEN_NAMES[key]}`] = light[key];
    scheme[`--forme-d-${TOKEN_NAMES[key]}`] = dark[key];
  }
  const enginePrimary: Record<string, string> =
    accentSource(settings?.forme_accent_source) === 'palette'
      ? {
          '--color-primary': light.accent,
          // The engine derives these by darkening / lightening the primary by 15 %.
          '--color-primary-dark': mix(light.accent, BLACK, 0.15),
          '--color-primary-light': mix(light.accent, WHITE, 0.15),
          '--color-primary-reverse': light.onAccent,
        }
      : {};
  return { scheme, enginePrimary };
}

/**
 * The stylesheet `FormeTokens` renders. The engine writes `--color-primary*` as inline styles
 * on `<html>`, which a plain `:root` rule cannot override, so those four (and only those) are
 * `!important` when the palette accent is in use.
 */
export function formeTokensCss(tokens: FormeTokenSet): string {
  const declarations = [
    ...Object.entries(tokens.scheme).map(([name, value]) => `${name}:${value}`),
    ...Object.entries(tokens.enginePrimary).map(([name, value]) => `${name}:${value} !important`),
  ];
  return `:root{${declarations.join(';')}}`;
}

// ─── Layout + header colour tokens (010-theme-settings) ─────────────────────

/** Settings read by {@link formeLayoutCss}. */
export interface FormeLayoutSettings {
  forme_default_scheme?: unknown;
  forme_border_radius?: unknown;
  forme_section_spacing?: unknown;
  header_logo_width?: unknown;
  header_logo_width_mobile?: unknown;
  header_bg_color?: unknown;
  header_text_color?: unknown;
  header_border_color?: unknown;
  header_bg_color_dark?: unknown;
  header_text_color_dark?: unknown;
  header_border_color_dark?: unknown;
  /** Independent icon colour for the solid header in light/default scheme. Falls back to text colour when unset. */
  header_icon_color?: unknown;
  /** Independent icon colour for the solid header in dark scheme. Falls back to dark text colour when unset. */
  header_icon_color_dark?: unknown;
}

const SCROLL_MODES = ['static', 'sticky', 'compact', 'smart-hide'] as const;
export type ScrollMode = (typeof SCROLL_MODES)[number];

/**
 * Resolve a `header_scroll_desktop` / `header_scroll_mobile` dropdown
 * (static | sticky | compact | smart-hide) with backward compat fallback
 * to the legacy `header_is_sticky` boolean.
 * - `header_is_sticky: true` → `'sticky'`
 * - `header_is_sticky: false` → `'static'`
 * - Both absent → `'static'` (FORME default — no sticky)
 */
export function resolveScrollMode(raw: unknown, legacySticky: unknown): ScrollMode {
  const v = readChoice(raw);
  if (v && (SCROLL_MODES as readonly string[]).includes(v)) return v as ScrollMode;
  if (legacySticky === true) return 'sticky';
  if (legacySticky === false) return 'static';
  return 'static';
}

/**
 * Resolve a `header_scheme` / `footer_scheme` dropdown (inherit | light | dark)
 * with fallback to the legacy boolean (`topnav_is_dark` / `footer_is_dark`).
 * Returns `null` when the section should inherit the global page scheme.
 */
export function resolveScheme(
  value: unknown,
  legacyBool: unknown,
): 'dark' | 'light' | null {
  const v = readChoice(value);
  if (v === 'dark') return 'dark';
  if (v === 'light') return 'light';
  if (legacyBool === true) return 'dark';
  if (legacyBool === false) return 'light';
  return null;
}

export const RADIUS_MAP: Record<string, string> = {
  sharp: '0px',
  subtle: '2px',
  soft: '4px',
  rounded: '8px',
  'extra-rounded': '16px',
};

export const SPACING_MAP: Record<string, string> = {
  compact: 'clamp(40px, 3.6vw + 28px, 80px)',
  default: 'clamp(56px, 5vw + 40px, 112px)',
  spacious: 'clamp(72px, 6.4vw + 52px, 144px)',
};

const LOGO_W_MAP: Record<string, string> = {
  small: '96px', medium: '128px', default: '160px', large: '200px',
};

const LOGO_WM_MAP: Record<string, string> = {
  small: '72px', medium: '96px', default: '120px',
};

/** WCAG AA auto-contrast fallback for a custom header background. */
function contrastText(bg: string): string {
  return luminance(bg) > 0.179 ? '#171717' : '#F7F6F2';
}

/** Dark-scheme token override — mirrors `@include forme-scheme('dark')` in SCSS. */
const DARK_SCHEME_CSS =
  '--forme-bg:var(--forme-d-bg);' +
  '--forme-alt:var(--forme-d-alt);' +
  '--forme-text:var(--forme-d-text);' +
  '--forme-muted:var(--forme-d-muted);' +
  '--forme-accent:var(--forme-d-accent);' +
  '--forme-accent-hover:var(--forme-d-accent-hover);' +
  '--forme-on-accent:var(--forme-d-on-accent);' +
  '--forme-accent-text:var(--forme-d-accent-text);' +
  '--forme-focus:var(--forme-d-focus);' +
  '--forme-sale:var(--forme-d-sale);' +
  '--forme-on-sale:var(--forme-d-on-sale);' +
  '--forme-error:var(--forme-d-error);' +
  '--forme-border:color-mix(in srgb,var(--forme-text) 12%,var(--forme-bg));' +
  '--forme-border-strong:color-mix(in srgb,var(--forme-text) 28%,var(--forme-bg))';

/**
 * CSS custom properties for layout tokens, logo sizes, and header colour
 * overrides. Rendered by {@link FormeTokens} inside the SSR HTML — `:root` rules
 * placed after the linked SCSS override the default light scheme values.
 *
 * When `forme_default_scheme` is `'dark'`, appends a second `:root` block that
 * re-maps the scheme tokens to their dark variants — SSR-safe, no FOUC.
 */
export function formeLayoutCss(settings: FormeLayoutSettings | undefined): string {
  const d: string[] = [];

  // Border radius (subtle = 2px matches SCSS static default → no visual regression)
  d.push(`--forme-radius:${RADIUS_MAP[readChoice(settings?.forme_border_radius) ?? ''] ?? '2px'}`);

  // Section spacing — clamp() for fluid interpolation (FR-005)
  const spacing = SPACING_MAP[readChoice(settings?.forme_section_spacing) ?? ''];
  if (spacing) d.push(`--forme-section-override:${spacing}`);

  // Logo widths
  d.push(`--forme-logo-max-width:${LOGO_W_MAP[readChoice(settings?.header_logo_width) ?? ''] ?? '160px'}`);
  d.push(`--forme-logo-max-width-mobile:${LOGO_WM_MAP[readChoice(settings?.header_logo_width_mobile) ?? ''] ?? '120px'}`);

  // Header colours — light/default scheme context
  const hBg = normalizeHex(settings?.header_bg_color);
  if (hBg) d.push(`--forme-header-bg:${hBg}`);
  const hText = normalizeHex(settings?.header_text_color);
  if (hText) {
    d.push(`--forme-header-text:${hText}`);
  } else if (hBg) {
    // Auto-contrast fallback when bg is set but text is not (FR-032)
    d.push(`--forme-header-contrast-text:${contrastText(hBg)}`);
  }
  const hBorder = normalizeHex(settings?.header_border_color);
  if (hBorder) d.push(`--forme-header-border:${hBorder}`);

  // Header colours — dark scheme context
  const hBgDark = normalizeHex(settings?.header_bg_color_dark);
  if (hBgDark) d.push(`--forme-header-bg-dark:${hBgDark}`);
  const hTextDark = normalizeHex(settings?.header_text_color_dark);
  if (hTextDark) {
    d.push(`--forme-header-text-dark:${hTextDark}`);
  } else if (hBgDark) {
    d.push(`--forme-header-contrast-text-dark:${contrastText(hBgDark)}`);
  }
  const hBorderDark = normalizeHex(settings?.header_border_color_dark);
  if (hBorderDark) d.push(`--forme-header-border-dark:${hBorderDark}`);

  // Icon colours — independent from text; fall back through CSS cascade when unset (FR-032 extension)
  const hIcon = normalizeHex(settings?.header_icon_color);
  if (hIcon) d.push(`--forme-header-icon:${hIcon}`);
  const hIconDark = normalizeHex(settings?.header_icon_color_dark);
  if (hIconDark) d.push(`--forme-header-icon-dark:${hIconDark}`);

  let css = `:root{${d.join(';')}}`;

  // SSR-safe dark mode override — prevents FOUC without useDocumentClass (FR-030)
  if (readChoice(settings?.forme_default_scheme) === 'dark') {
    css += `:root{${DARK_SCHEME_CSS}}`;
  }

  return css;
}
