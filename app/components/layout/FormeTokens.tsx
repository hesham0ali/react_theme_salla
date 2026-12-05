import { useMemo } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { formeTokens, formeTokensCss, type FormeColourSettings } from '../../lib/formePalette';

/**
 * The merchant's FORME palette as CSS custom properties on `:root`: the light and dark scheme
 * tokens (`--forme-l-*`, `--forme-d-*`) and, when the palette accent is in use, the engine's
 * `--color-primary*` family so `<salla-*>` components match (`contracts/design-tokens.md`).
 *
 * Rendered by `ThemeLayout`, so it is in the server HTML and on `:root`, where portalled UI
 * (drawers, sheets, modals) inherits it too. Every value comes from `formePalette`, which only
 * ever returns normalised `#RRGGBB` colours.
 */
export function FormeTokens() {
  const { theme } = useTwilight();
  const settings = theme?.settings as FormeColourSettings | undefined;
  const primary = theme?.color?.primary;
  const css = useMemo(() => formeTokensCss(formeTokens(settings, primary)), [settings, primary]);

  return <style id="forme-tokens">{css}</style>;
}
