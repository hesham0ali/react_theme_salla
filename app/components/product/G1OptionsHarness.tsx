import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { onSallaEvent, whenSallaReady } from '@salla.sa/twilight-theme-engine/utils';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { BottomSheet } from '../common/BottomSheet';
import { optionFormsFor, sallaSelectorMatches } from '../../lib/optionForms';
import { AddToCartForm } from './AddToCartForm';

/** The query parameter that opens the harness: `?forme-g1=<productId>`. */
export const G1_PARAM = 'forme-g1';

/** How often the open harness recounts the page's options forms. */
const RECOUNT_MS = 1000;

interface CartLine {
  product_id?: number | string;
  options?: unknown;
}

/** What an add put in the cart: each line's product and options, for comparing forms. */
function describeAdd(response: unknown, productId: unknown): string {
  const items = (response as { data?: { cart?: { items?: CartLine[] } } } | undefined)?.data?.cart
    ?.items;
  const lines = (items ?? []).map((line) => ({
    product_id: line.product_id,
    options: line.options,
  }));
  return `added ${String(productId)}: ${JSON.stringify(lines)}`;
}

interface Counts {
  /** Every options form for the product, found by `productId` property or attribute. */
  forms: number;
  /** The ones `<salla-add-product-button>`'s attribute selector finds. */
  sallaSelector: number;
  /** Whether the `salla-product-options` custom element is defined in this page. */
  elementDefined: boolean;
}

/**
 * Which settings snapshot rendered this page, read-only: the theme the settings name, the
 * theme version / draft the request asked for (`?versionId=` / `?draftId=` or the
 * `salla_vid` / `salla_did` cookies, published to the browser in `__SALLA_RUNTIME_ENV__`),
 * and the SDK build actually loaded. For tracing the AR 3.0.84 vs EN 3.0.85 SDK (research R2).
 */
interface Snapshot {
  requestedVersionId: string;
  requestedDraftId: string;
  versionCookie: string;
  draftCookie: string;
  sdkScript: string;
  sdkVersion: string;
}

const cookieValue = (name: string) =>
  document.cookie
    .split('; ')
    .find((pair) => pair.startsWith(`${name}=`))
    ?.slice(name.length + 1) ?? 'none (or not readable)';

function readSnapshot(): Snapshot {
  const env = (window as unknown as { __SALLA_RUNTIME_ENV__?: Record<string, unknown> })
    .__SALLA_RUNTIME_ENV__;
  const script = document.querySelector<HTMLScriptElement>('script[src*="twilight.esm.js"]');
  const sdk = window.salla as { versions?: { twilight?: string } } | undefined;
  return {
    requestedVersionId: String(env?.versionId ?? 'none'),
    requestedDraftId: String(env?.draftId ?? 'none'),
    versionCookie: cookieValue('salla_vid'),
    draftCookie: cookieValue('salla_did'),
    sdkScript: script?.src ?? 'not found',
    sdkVersion: sdk?.versions?.twilight ?? 'unknown',
  };
}

const countFor = (productId: string): Counts => ({
  forms: optionFormsFor(productId).length,
  sallaSelector: sallaSelectorMatches(productId).length,
  elementDefined: typeof customElements !== 'undefined' && !!customElements.get('salla-product-options'),
});

/**
 * Dev-only harness for gate G1 (`specs/001-storefront-foundation`, research R2).
 *
 * Open any page with `?forme-g1=<productId>` while running `pnpm dev`: it mounts a second
 * options form for that product — the theme `AddToCartForm` in a `BottomSheet`, the
 * flow the card's options sheet would use — and reports, every second, how many options
 * forms for that product are in the page (and how many the add button's selector finds),
 * whether the SDK is ready and the options element is defined, plus every
 * `cart::item.added` / `.failed` with the cart lines it produced. On a product page, open
 * it for the page's own product to reproduce the duplicate-form case, and for another
 * product as the control.
 *
 * Wired from `ThemeLayout` behind `import.meta.env.DEV`, so production builds drop it.
 * Its text is developer-facing and not translated.
 */
export function G1OptionsHarness() {
  const [productId, setProductId] = useState<string | null>(null);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get(G1_PARAM);
    if (id && /^\d+$/.test(id)) setProductId(id);
  }, []);

  return productId ? <G1Sheet productId={productId} /> : null;
}

function G1Sheet({ productId }: { productId: string }) {
  const [open, setOpen] = useState(true);
  const [counts, setCounts] = useState<Counts>({ forms: 0, sallaSelector: 0, elementDefined: false });
  const [sdkReady, setSdkReady] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const { data: detail, isError } = useQuery(product.queries.detail(productId));
  const { theme, settings } = useTwilight();
  const answer = settings?.answer;
  const fetchedAt = settings?.devFetchedAt;
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  // Forms mount late (they wait for the SDK), so recount while the harness is up.
  useEffect(() => {
    const recount = () => setCounts(countFor(productId));
    recount();
    const timer = window.setInterval(recount, RECOUNT_MS);
    return () => window.clearInterval(timer);
  }, [productId]);

  useEffect(
    () =>
      whenSallaReady(() => {
        setSdkReady(true);
        setSnapshot(readSnapshot());
      }),
    []
  );

  useEffect(() => {
    const offAdded = onSallaEvent('cart::item.added', (response, addedId) =>
      setLog((entries) => [...entries, describeAdd(response, addedId)])
    );
    const offFailed = onSallaEvent('cart::item.added.failed', (error, failedId) =>
      setLog((entries) => [...entries, `failed ${String(failedId)}: ${String(error)}`])
    );
    return () => {
      offAdded();
      offFailed();
    };
  }, []);

  return (
    <>
      <button type="button" className="g1-harness__reopen" onClick={() => setOpen(true)}>
        G1 harness
      </button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={`G1 harness: ${productId}`}>
        <div className="g1-harness" data-testid="g1-harness">
          <ul data-testid="g1-diagnostics">
            <li>SDK ready: {sdkReady ? 'yes' : 'no'}</li>
            <li>salla-product-options defined: {counts.elementDefined ? 'yes' : 'no'}</li>
            <li>
              Product options loaded:{' '}
              {detail ? (detail.options?.length ?? 0) : isError ? 'error' : 'loading'}
            </li>
          </ul>
          <ul data-testid="g1-snapshot">
            <li>
              Settings theme: {theme?.name ?? 'unknown'} · profile {String(theme?.profile?.id ?? 'none')}{' '}
              · mode {theme?.mode ?? 'unknown'} · twilight pin {theme?.twilight?.version ?? 'none'}
            </li>
            <li>
              Settings answer: cf-cache-status {answer?.cacheStatus ?? 'unknown'} · age{' '}
              {answer?.age ?? 'unknown'} s · request {answer?.requestId ?? 'unknown'} · dev fetched{' '}
              {fetchedAt ? new Date(fetchedAt).toISOString() : 'unknown'}
            </li>
            <li>
              Requested version: {snapshot?.requestedVersionId ?? '…'} · draft:{' '}
              {snapshot?.requestedDraftId ?? '…'}
            </li>
            <li>
              Cookies: salla_vid={snapshot?.versionCookie ?? '…'} · salla_did=
              {snapshot?.draftCookie ?? '…'}
            </li>
            <li>
              SDK loaded: {snapshot?.sdkScript ?? '…'} · reports {snapshot?.sdkVersion ?? '…'}
            </li>
          </ul>
          <p data-testid="g1-form-count">
            Options forms for {productId} in this page: {counts.forms}
          </p>
          <p data-testid="g1-selector-count">
            Found by the add button&apos;s selector: {counts.sallaSelector}
          </p>
          {counts.forms > 1 && (
            <p role="alert" data-testid="g1-duplicate">
              Duplicate options forms: an add may use the wrong form.
            </p>
          )}
          {isError && <p role="alert">Could not load product {productId}.</p>}
          <ol data-testid="g1-log">
            {log.map((entry, index) => (
              <li key={index}>{entry}</li>
            ))}
          </ol>
          {detail && <AddToCartForm product={detail} />}
        </div>
      </BottomSheet>
    </>
  );
}
