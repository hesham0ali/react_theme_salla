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
