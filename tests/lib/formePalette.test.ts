import { describe, expect, it } from 'vitest';
import {
  PRESETS,
  type PaletteId,
  type SchemeTokens,
  adColours,
  accentSource,
  buildBasePalette,
  buildSchemes,
  contrast,
  formeTokens,
  formeTokensCss,
  formeLayoutCss,
  resolveScheme,
  resolveScrollMode,
  normalizeHex,
  paletteChoice,
  readChoice,
} from '../../app/lib/formePalette';

// Gate G5 (specs/001-storefront-foundation, tasks T011): the invariants of data-model.md
// "Derived: FORME palette" hold for every preset in both schemes and for any custom input.

const HEX = /^#[0-9A-F]{6}$/;

/** Every invariant of data-model.md SchemeTokens, as [label, ratio, target]. */
function invariants(s: SchemeTokens): [string, number, number][] {
  return [
    ['text/bg', contrast(s.text, s.bg), 4.5],
    ['text/alt', contrast(s.text, s.alt), 4.5],
    ['muted/bg', contrast(s.muted, s.bg), 4.5],
    ['muted/alt', contrast(s.muted, s.alt), 4.5],
    ['onAccent/accent', contrast(s.onAccent, s.accent), 4.5],
    ['accentText/bg', contrast(s.accentText, s.bg), 4.5],
    ['accentText/alt', contrast(s.accentText, s.alt), 4.5],
    ['focus/bg', contrast(s.focus, s.bg), 3],
    ['focus/alt', contrast(s.focus, s.alt), 3],
    ['sale/bg', contrast(s.sale, s.bg), 4.5],
    ['sale/alt', contrast(s.sale, s.alt), 4.5],
    ['error/bg', contrast(s.error, s.bg), 4.5],
    ['error/alt', contrast(s.error, s.alt), 4.5],
    ['onSale/sale', contrast(s.onSale, s.sale), 4.5],
  ];
}

function expectReadable(s: SchemeTokens, context: string) {
  for (const value of Object.values(s)) expect(value, `${context} hex`).toMatch(HEX);
  for (const [label, ratio, target] of invariants(s)) {
    expect(ratio, `${context} ${label}`).toBeGreaterThanOrEqual(target);
  }
}

/** A small seeded generator, so the random cases are the same on every run. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const randomHex = (next: () => number) =>
  `#${Math.floor(next() * 0xffffff)
    .toString(16)
    .padStart(6, '0')
    .toUpperCase()}`;

describe('settings parsing', () => {
  it.each([
    ['#abc', '#AABBCC'],
    ['abc', '#AABBCC'],
    ['#A1b2C3', '#A1B2C3'],
    [' #ffffff ', '#FFFFFF'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizeHex(input)).toBe(expected);
  });

  it.each([[''], ['#12'], ['red'], ['#GGGGGG'], ['url(x)'], [null], [undefined], [123]])(
    'rejects %s',
    (input) => {
      expect(normalizeHex(input)).toBeNull();
    }
  );

  it('reads a dropdown as a string or as [{ value }]', () => {
    expect(readChoice('ocean')).toBe('ocean');
    expect(readChoice([{ value: 'bloom' }])).toBe('bloom');
    expect(readChoice([])).toBeUndefined();
    expect(readChoice(null)).toBeUndefined();
  });

  it('defaults to olive and the palette accent', () => {
    expect(paletteChoice(undefined)).toBe('olive');
    expect(paletteChoice('nope')).toBe('olive');
    expect(paletteChoice([{ value: 'custom' }])).toBe('custom');
    expect(accentSource(undefined)).toBe('palette');
    expect(accentSource('store')).toBe('store');
    expect(accentSource('other')).toBe('palette');
  });
});

describe('presets (gate G5)', () => {
  const ids = Object.keys(PRESETS) as PaletteId[];

  it.each(ids)('%s meets every invariant in the light and dark schemes', (id) => {
    const { light, dark } = buildSchemes(buildBasePalette({ forme_palette: id }));
    expectReadable(light, `${id} light`);
    expectReadable(dark, `${id} dark`);
  });

  it.each(ids)('%s keeps its reference colours in the light scheme', (id) => {
    const { light } = buildSchemes(buildBasePalette({ forme_palette: id }));
    expect(light.bg).toBe(PRESETS[id].bg);
    expect(light.alt).toBe(PRESETS[id].surface);
    expect(light.text).toBe(PRESETS[id].text);
    expect(light.muted).toBe(PRESETS[id].muted);
    expect(light.accent).toBe(PRESETS[id].accent);
    expect(light.onAccent).toBe(PRESETS[id].onAccent);
  });
});

describe('custom colours (gate G5)', () => {
  it('falls back to the olive role for each missing or invalid colour', () => {
    const base = buildBasePalette({
      forme_palette: 'custom',
      forme_color_background: 'not a colour',
      forme_color_text: '#123456',
    });
    expect(base.bg).toBe(PRESETS.olive.bg);
    expect(base.surface).toBe(PRESETS.olive.surface);
    expect(base.text).toBe('#123456');
    expect(base.muted).toBe(PRESETS.olive.muted);
    expect(base.accent).toBe(PRESETS.olive.accent);
  });

  it('corrects low-contrast text (#999999 on white) to AA', () => {
    const { light } = buildSchemes(
      buildBasePalette({
        forme_palette: 'custom',
        forme_color_background: '#FFFFFF',
        forme_color_surface: '#FFFFFF',
        forme_color_text: '#999999',
        forme_color_muted: '#CCCCCC',
      })
    );
    expect(light.text).not.toBe('#999999');
    expectReadable(light, 'low-contrast custom');
  });

  it('moves a surface that no text could read on (white ground, black surface)', () => {
    const base = buildBasePalette({
      forme_palette: 'custom',
      forme_color_background: '#FFFFFF',
      forme_color_surface: '#000000',
    });
    expect(base.surface).not.toBe('#000000');
    const { light, dark } = buildSchemes(base);
    expectReadable(light, 'white/black light');
    expectReadable(dark, 'white/black dark');
  });

  it('keeps every invariant for 400 random palettes with either accent source', () => {
    const next = seeded(20261203);
    for (let i = 0; i < 400; i += 1) {
      const settings = {
        forme_palette: 'custom',
        forme_accent_source: i % 2 ? 'store' : 'palette',
        forme_color_background: randomHex(next),
        forme_color_surface: randomHex(next),
        forme_color_text: randomHex(next),
        forme_color_muted: randomHex(next),
        forme_color_accent: randomHex(next),
      };
      const { light, dark } = buildSchemes(buildBasePalette(settings, randomHex(next)));
      expectReadable(light, `random #${i} light`);
      expectReadable(dark, `random #${i} dark`);
    }
  });
});

describe('accent source', () => {
  it("uses the palette's accent by default", () => {
    expect(buildBasePalette({ forme_palette: 'ocean' }, '#FF0000').accent).toBe('#176799');
  });

  it("uses the store's primary colour when the merchant chooses it", () => {
    const base = buildBasePalette({ forme_palette: 'ocean', forme_accent_source: 'store' }, '#ff0000');
    expect(base.accent).toBe('#FF0000');
    expect(contrast(base.onAccent, base.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the palette accent when the store colour is not a valid hex', () => {
    const base = buildBasePalette({ forme_palette: 'ocean', forme_accent_source: 'store' }, 'rgb(1,2,3)');
    expect(base.accent).toBe('#176799');
  });
});

describe('announcement colours (data-model AdColours)', () => {
  it('keeps the background and corrects unreadable text', () => {
    const colours = adColours({ bg: '#FFFF00', text: '#FFFFFF' });
    expect(colours?.bg).toBe('#FFFF00');
    expect(contrast(colours!.text, colours!.bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('picks readable text when none is given', () => {
    const colours = adColours({ bg: '#101010' });
    expect(contrast(colours!.text, '#101010')).toBeGreaterThanOrEqual(4.5);
  });

  it('is null without a valid background', () => {
    expect(adColours({ bg: 'blue', text: '#000' })).toBeNull();
    expect(adColours(undefined)).toBeNull();
  });
});

describe('CSS output', () => {
  it('sets every light and dark token, and the engine primary family for the palette accent', () => {
    const tokens = formeTokens({ forme_palette: 'forest' });
    expect(Object.keys(tokens.scheme)).toHaveLength(24);
    expect(tokens.scheme['--forme-l-accent']).toBe('#24683E');
    expect(tokens.enginePrimary['--color-primary']).toBe('#24683E');
    const css = formeTokensCss(tokens);
    expect(css.startsWith(':root{')).toBe(true);
    expect(css).toContain('--forme-d-bg:#');
    expect(css).toContain('--color-primary:#24683E !important');
    expect(css.match(/!important/g)).toHaveLength(4);
  });

  it("leaves the engine's primary tokens alone when the store colour is the accent", () => {
    const tokens = formeTokens({ forme_palette: 'forest', forme_accent_source: 'store' }, '#336699');
    expect(tokens.enginePrimary).toEqual({});
    expect(formeTokensCss(tokens)).not.toContain('!important');
    expect(tokens.scheme['--forme-l-accent']).toBe('#336699');
  });

  it('writes only hex values, whatever the merchant entered', () => {
    const css = formeTokensCss(
      formeTokens({
        forme_palette: 'custom',
        forme_color_background: '#fff;}body{display:none',
        forme_color_text: '</style><script>',
      })
    );
    const values = css.slice(':root{'.length, -1).split(';').map((d) => d.split(':')[1]);
    for (const value of values) expect(value.replace(' !important', '')).toMatch(HEX);
  });
});

// T008 (specs/010-theme-settings): formeLayoutCss() outputs correct CSS custom properties.

/** Parse all declarations from the first :root{...} block in a CSS string. */
function parseRoot(css: string): Record<string, string> {
  const block = /^:root\{([^}]*)\}/.exec(css)?.[1] ?? '';
  return Object.fromEntries(
    block
      .split(';')
      .filter(Boolean)
      .map((d) => {
        const colon = d.indexOf(':');
        return [d.slice(0, colon), d.slice(colon + 1)];
      }),
  );
}

describe('formeLayoutCss — border radius (T008)', () => {
  it('outputs sharp as 0px', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_border_radius: 'sharp' }));
    expect(tokens['--forme-radius']).toBe('0px');
  });

  it('outputs subtle as 2px (preserves SCSS static default — no visual regression)', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_border_radius: 'subtle' }));
    expect(tokens['--forme-radius']).toBe('2px');
  });

  it('outputs soft as 4px', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_border_radius: 'soft' }));
    expect(tokens['--forme-radius']).toBe('4px');
  });

  it('outputs rounded as 8px', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_border_radius: [{ value: 'rounded' }] }));
    expect(tokens['--forme-radius']).toBe('8px');
  });

  it('outputs extra-rounded as 16px', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_border_radius: 'extra-rounded' }));
    expect(tokens['--forme-radius']).toBe('16px');
  });

  it('defaults to 2px when setting is absent', () => {
    const tokens = parseRoot(formeLayoutCss({}));
    expect(tokens['--forme-radius']).toBe('2px');
  });

  it('defaults to 2px when setting is undefined', () => {
    const tokens = parseRoot(formeLayoutCss(undefined));
    expect(tokens['--forme-radius']).toBe('2px');
  });
});

describe('formeLayoutCss — section spacing (T008)', () => {
  it('outputs compact as a clamp() value', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_section_spacing: 'compact' }));
    expect(tokens['--forme-section-override']).toMatch(/^clamp\(/);
  });

  it('outputs default spacing as a clamp() value', () => {
    const tokens = parseRoot(formeLayoutCss({ forme_section_spacing: 'default' }));
    expect(tokens['--forme-section-override']).toMatch(/^clamp\(/);
  });

  it('outputs spacious as a clamp() value', () => {
    const tokens = parseRoot(
      formeLayoutCss({ forme_section_spacing: [{ value: 'spacious' }] }),
    );
    expect(tokens['--forme-section-override']).toMatch(/^clamp\(/);
  });

  it('omits --forme-section-override when setting is absent (SCSS static fallback takes over)', () => {
    const tokens = parseRoot(formeLayoutCss({}));
    expect(tokens['--forme-section-override']).toBeUndefined();
  });

  it('never outputs --forme-section-mobile (clamp covers all viewports)', () => {
    const css = formeLayoutCss({ forme_section_spacing: 'compact' });
    expect(css).not.toContain('--forme-section-mobile');
  });
});

describe('formeLayoutCss — logo widths (T008)', () => {
  it('outputs correct desktop logo widths for all four values', () => {
    expect(parseRoot(formeLayoutCss({ header_logo_width: 'small' }))['--forme-logo-max-width']).toBe('96px');
    expect(parseRoot(formeLayoutCss({ header_logo_width: 'medium' }))['--forme-logo-max-width']).toBe('128px');
    expect(parseRoot(formeLayoutCss({ header_logo_width: 'default' }))['--forme-logo-max-width']).toBe('160px');
    expect(parseRoot(formeLayoutCss({ header_logo_width: 'large' }))['--forme-logo-max-width']).toBe('200px');
  });

  it('defaults desktop logo to 160px when absent', () => {
    expect(parseRoot(formeLayoutCss({}))['--forme-logo-max-width']).toBe('160px');
  });

  it('outputs correct mobile logo widths for all three values', () => {
    expect(parseRoot(formeLayoutCss({ header_logo_width_mobile: 'small' }))['--forme-logo-max-width-mobile']).toBe('72px');
    expect(parseRoot(formeLayoutCss({ header_logo_width_mobile: 'medium' }))['--forme-logo-max-width-mobile']).toBe('96px');
    expect(parseRoot(formeLayoutCss({ header_logo_width_mobile: 'default' }))['--forme-logo-max-width-mobile']).toBe('120px');
  });

  it('defaults mobile logo to 120px when absent', () => {
    expect(parseRoot(formeLayoutCss({}))['--forme-logo-max-width-mobile']).toBe('120px');
  });

  it('reads saved dropdown format ([{ value }]) for logo widths', () => {
    const tokens = parseRoot(formeLayoutCss({ header_logo_width: [{ value: 'large' }] }));
    expect(tokens['--forme-logo-max-width']).toBe('200px');
  });
});

describe('formeLayoutCss — header colours (T008)', () => {
  it('outputs --forme-header-bg only when header_bg_color is a valid hex', () => {
    expect(parseRoot(formeLayoutCss({ header_bg_color: '#FFFFFF' }))['--forme-header-bg']).toBe('#FFFFFF');
    expect(parseRoot(formeLayoutCss({ header_bg_color: null }))['--forme-header-bg']).toBeUndefined();
    expect(parseRoot(formeLayoutCss({ header_bg_color: '' }))['--forme-header-bg']).toBeUndefined();
    expect(parseRoot(formeLayoutCss({}))['--forme-header-bg']).toBeUndefined();
  });

  it('outputs auto-contrast fallback for a light bg when text color is absent (FR-032)', () => {
    const tokens = parseRoot(formeLayoutCss({ header_bg_color: '#FFFFFF' }));
    expect(tokens['--forme-header-contrast-text']).toBeDefined();
    expect(contrast(tokens['--forme-header-contrast-text']!, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  });

  it('outputs auto-contrast fallback for a dark bg (FR-032)', () => {
    const tokens = parseRoot(formeLayoutCss({ header_bg_color: '#000000' }));
    expect(tokens['--forme-header-contrast-text']).toBeDefined();
    expect(contrast(tokens['--forme-header-contrast-text']!, '#000000')).toBeGreaterThanOrEqual(4.5);
  });

  it('omits --forme-header-contrast-text when explicit text color is provided', () => {
    const tokens = parseRoot(
      formeLayoutCss({ header_bg_color: '#FFFFFF', header_text_color: '#333333' }),
    );
    expect(tokens['--forme-header-text']).toBe('#333333');
    expect(tokens['--forme-header-contrast-text']).toBeUndefined();
  });
});

describe('formeLayoutCss — icon colour tokens (UX remediation)', () => {
  it('outputs --forme-header-icon only when header_icon_color is a valid hex', () => {
    expect(parseRoot(formeLayoutCss({ header_icon_color: '#FF5500' }))['--forme-header-icon']).toBe('#FF5500');
    expect(parseRoot(formeLayoutCss({ header_icon_color: null }))['--forme-header-icon']).toBeUndefined();
    expect(parseRoot(formeLayoutCss({ header_icon_color: '' }))['--forme-header-icon']).toBeUndefined();
    expect(parseRoot(formeLayoutCss({}))['--forme-header-icon']).toBeUndefined();
  });

  it('outputs --forme-header-icon-dark only when header_icon_color_dark is a valid hex', () => {
    expect(parseRoot(formeLayoutCss({ header_icon_color_dark: '#AABBCC' }))['--forme-header-icon-dark']).toBe('#AABBCC');
    expect(parseRoot(formeLayoutCss({ header_icon_color_dark: null }))['--forme-header-icon-dark']).toBeUndefined();
    expect(parseRoot(formeLayoutCss({}))['--forme-header-icon-dark']).toBeUndefined();
  });

  it('icon tokens are independent of text tokens', () => {
    const tokens = parseRoot(
      formeLayoutCss({ header_text_color: '#333333', header_icon_color: '#FF5500' }),
    );
    expect(tokens['--forme-header-text']).toBe('#333333');
    expect(tokens['--forme-header-icon']).toBe('#FF5500');
  });

  it('light and dark icon tokens coexist independently', () => {
    const tokens = parseRoot(
      formeLayoutCss({ header_icon_color: '#111111', header_icon_color_dark: '#FFFFFF' }),
    );
    expect(tokens['--forme-header-icon']).toBe('#111111');
    expect(tokens['--forme-header-icon-dark']).toBe('#FFFFFF');
  });

  it('icon token absent and text token present: icons inherit text via CSS cascade', () => {
    // When --forme-header-icon is absent, header.scss falls back to currentColor,
    // which inherits from the bar's color (--forme-header-text). No token output = correct.
    const tokens = parseRoot(formeLayoutCss({ header_text_color: '#333333' }));
    expect(tokens['--forme-header-text']).toBe('#333333');
    expect(tokens['--forme-header-icon']).toBeUndefined();
  });
});

describe('formeLayoutCss — dark scheme SSR block (T008)', () => {
  it('appends a second :root block remapping scheme tokens when forme_default_scheme is dark', () => {
    const css = formeLayoutCss({ forme_default_scheme: 'dark' });
    const blocks = css.match(/:root\{[^}]+\}/g) ?? [];
    expect(blocks.length).toBe(2);
    expect(blocks[1]).toContain('--forme-bg:var(--forme-d-bg)');
  });

  it('outputs only one :root block when forme_default_scheme is light or absent', () => {
    for (const v of ['light', undefined]) {
      const css = formeLayoutCss({ forme_default_scheme: v });
      expect((css.match(/:root\{/g) ?? []).length).toBe(1);
    }
  });
});

// T043/T044 (specs/010-theme-settings Phase 8): resolveScheme and resolveScrollMode edge cases.

describe('resolveScheme edge cases (T043)', () => {
  it("returns 'dark' when setting is 'dark'", () => {
    expect(resolveScheme('dark', undefined)).toBe('dark');
  });

  it("returns 'light' when setting is 'light'", () => {
    expect(resolveScheme('light', undefined)).toBe('light');
  });

  it("returns 'dark' when inherit + legacyBool true", () => {
    expect(resolveScheme('inherit', true)).toBe('dark');
  });

  it("returns 'light' when inherit + legacyBool false", () => {
    expect(resolveScheme('inherit', false)).toBe('light');
  });

  it('returns null when inherit + legacyBool undefined', () => {
    expect(resolveScheme('inherit', undefined)).toBeNull();
  });

  it('returns null when setting undefined + legacyBool undefined', () => {
    expect(resolveScheme(undefined, undefined)).toBeNull();
  });

  it("returns 'dark' when setting undefined + legacyBool true (backward compat)", () => {
    expect(resolveScheme(undefined, true)).toBe('dark');
  });

  it("returns 'light' when setting undefined + legacyBool false (backward compat)", () => {
    expect(resolveScheme(undefined, false)).toBe('light');
  });

  it('reads dropdown array format for setting', () => {
    expect(resolveScheme([{ value: 'dark' }], undefined)).toBe('dark');
  });
});

// T044 (specs/010-theme-settings Phase 8): resolveScrollMode edge cases.

describe('resolveScrollMode edge cases (T044)', () => {
  it("returns 'compact' for raw='compact'", () => {
    expect(resolveScrollMode('compact', undefined)).toBe('compact');
  });

  it("returns 'smart-hide' for raw='smart-hide'", () => {
    expect(resolveScrollMode('smart-hide', undefined)).toBe('smart-hide');
  });

  it("returns 'sticky' for raw='sticky'", () => {
    expect(resolveScrollMode('sticky', undefined)).toBe('sticky');
  });

  it("returns 'static' for raw='static'", () => {
    expect(resolveScrollMode('static', undefined)).toBe('static');
  });

  it("returns 'sticky' when raw undefined + legacySticky true (backward compat)", () => {
    expect(resolveScrollMode(undefined, true)).toBe('sticky');
  });

  it("returns 'static' when raw undefined + legacySticky false", () => {
    expect(resolveScrollMode(undefined, false)).toBe('static');
  });

  it("returns 'static' when both raw and legacySticky are undefined (FORME default)", () => {
    expect(resolveScrollMode(undefined, undefined)).toBe('static');
  });

  it("returns 'static' for invalid raw value (safe fallback)", () => {
    expect(resolveScrollMode('invalid-mode', undefined)).toBe('static');
  });

  it('reads dropdown array format [{ value }]', () => {
    expect(resolveScrollMode([{ value: 'compact' }], undefined)).toBe('compact');
  });

  it("explicit raw takes precedence over legacySticky", () => {
    expect(resolveScrollMode('compact', true)).toBe('compact');
  });
});
