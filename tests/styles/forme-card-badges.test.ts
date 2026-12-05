// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';
import postcss from 'postcss';

// T034 defect (specs/001-storefront-foundation): the engine's Tailwind theme makes
// `.s-product-card-promotion-title`, `.s-product-card-quantity` and `.s-product-card-out-badge`
// `position: absolute` (with a centring transform), so inside the FORME badge row the merchant
// promotion badge left the row and overlapped the Sale badge. The row must lay them out in flow.

const themeRoot = fileURLToPath(new URL('../../', import.meta.url));

function rules(): Map<string, Record<string, string>> {
  const { css } = sass.compile(`${themeRoot}app/styles/04-components/forme-card.scss`);
  const found = new Map<string, Record<string, string>>();
  postcss.parse(css).walkRules((rule) => {
    const decls: Record<string, string> = {};
    rule.walkDecls((d) => void (decls[d.prop] = d.value));
    for (const selector of rule.selectors) found.set(selector.replace(/\s+/g, ' '), decls);
  });
  return found;
}

describe('FORME card badge row', () => {
  const css = rules();

  it.each(['.s-product-card-promotion-title', '.s-product-card-quantity', '.s-product-card-out-badge'])(
    'keeps %s in the row instead of absolutely positioned',
    (badge) => {
      const decls = css.get(`.forme-card .forme-card__badges ${badge}`);
      expect(decls?.position).toBe('static');
      expect(decls?.transform).toBe('none');
      expect(decls?.inset).toBe('auto');
    }
  );

  it('wraps long badges and keeps clear of the wishlist corner', () => {
    const row = css.get('.forme-card .forme-card__badges');
    expect(row?.['flex-wrap']).toBe('wrap');
    expect(row?.['max-width']).toBe('calc(100% - 64px)');
  });
});
