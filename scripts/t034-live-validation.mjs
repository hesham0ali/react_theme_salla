import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEBUG_PORT = 9223;
const BASE = 'http://localhost:5173/dev-vgckq3fssfhjewwi';
const EVIDENCE_DIR = path.resolve(
  'specs/001-storefront-foundation/checklists/evidence/t034'
);
const PRODUCT_IDS = ['2106933489', '627583647'];
const INTERACTIONS_ONLY = process.argv.includes('--interactions-only');
const FAILURE_ONLY = process.argv.includes('--failure-only');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class CdpClient {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', ({ data }) => {
      const message = JSON.parse(String(data));
      if (message.id) {
        const waiter = this.pending.get(message.id);
        if (!waiter) return;
        this.pending.delete(message.id);
        if (message.error) waiter.reject(new Error(`${waiter.method}: ${message.error.message}`));
        else waiter.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) ?? []) {
        Promise.resolve(listener(message.params)).catch((error) => {
          console.error(`Listener failed for ${message.method}:`, error);
        });
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { method, resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, listener) {
    const listeners = this.listeners.get(method) ?? new Set();
    listeners.add(listener);
    this.listeners.set(method, listeners);
    return () => listeners.delete(listener);
  }

  waitFor(method, timeoutMs = 20_000) {
    return new Promise((resolve, reject) => {
      const off = this.on(method, (params) => {
        clearTimeout(timeout);
        off();
        resolve(params);
      });
      const timeout = setTimeout(() => {
        off();
        reject(new Error(`Timed out waiting for ${method}`));
      }, timeoutMs);
    });
  }

  close() {
    this.ws?.close();
  }
}

async function createPage() {
  const response = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?about:blank`, {
    method: 'PUT',
  });
  if (!response.ok) throw new Error(`Could not create Chrome target: ${response.status}`);
  const target = await response.json();
  const cdp = new CdpClient(target.webSocketDebuggerUrl);
  await cdp.open();
  await Promise.all([
    cdp.send('Page.enable'),
    cdp.send('Runtime.enable'),
    cdp.send('Network.enable'),
  ]);
  return { cdp, target };
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? 'Runtime evaluation failed');
  }
  return result.result.value;
}

async function waitForExpression(cdp, expression, timeoutMs = 20_000) {
  const started = Date.now();
  let last;
  while (Date.now() - started < timeoutMs) {
    last = await evaluate(cdp, expression);
    if (last) return last;
    await sleep(250);
  }
  throw new Error(`Timed out waiting for expression: ${expression}\nLast value: ${String(last)}`);
}

async function setViewport(cdp, viewport) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    screenWidth: viewport.width,
    screenHeight: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.mobile,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', {
    enabled: false,
  });
}

async function navigate(cdp, url) {
  const loaded = cdp.waitFor('Page.loadEventFired');
  await cdp.send('Page.navigate', { url });
  await loaded;
  await waitForExpression(cdp, `document.readyState === 'complete'`);
  await waitForExpression(
    cdp,
    `document.querySelectorAll('.forme-card').length > 0 || /Store Unavailable/i.test(document.body?.innerText || '')`
  );
  const unavailable = await evaluate(
    cdp,
    `/Store Unavailable/i.test(document.body?.innerText || '')`
  );
  if (unavailable) throw new Error(`The local dev page reported Store Unavailable: ${url}`);
  await waitForExpression(
    cdp,
    `window.salla && customElements.get('salla-add-product-button') && document.querySelectorAll('.forme-card').length > 0`
  );
  await sleep(750);
}

async function elementBox(cdp, selector, padding = 8) {
  const box = await evaluate(
    cdp,
    `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      return {
        x: Math.max(0, r.left + scrollX - ${padding}),
        y: Math.max(0, r.top + scrollY - ${padding}),
        width: Math.min(document.documentElement.scrollWidth, r.right + scrollX + ${padding}) - Math.max(0, r.left + scrollX - ${padding}),
        height: Math.min(document.documentElement.scrollHeight, r.bottom + scrollY + ${padding}) - Math.max(0, r.top + scrollY - ${padding}),
      };
    })()`
  );
  if (!box) throw new Error(`Missing screenshot element: ${selector}`);
  await sleep(200);
  return box;
}

async function screenshotElement(cdp, selector, filename, padding = 8) {
  const clip = await elementBox(cdp, selector, padding);
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: true,
    clip: { ...clip, scale: 1 },
  });
  const output = path.join(EVIDENCE_DIR, filename);
  await writeFile(output, Buffer.from(data, 'base64'));
  return path.relative(process.cwd(), output);
}

async function screenshotViewport(cdp, filename) {
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
  });
  const output = path.join(EVIDENCE_DIR, filename);
  await writeFile(output, Buffer.from(data, 'base64'));
  return path.relative(process.cwd(), output);
}

async function badgeEvidence(cdp, language, viewportName) {
  const evidence = [];
  for (const productId of PRODUCT_IDS) {
    const selector = `.forme-card[data-product-id="${productId}"]`;
    const measurement = await evaluate(
      cdp,
      `(() => {
        const card = document.querySelector(${JSON.stringify(selector)});
        if (!card) return null;
        const row = card.querySelector('.forme-card__badges');
        const badges = [...(row?.children || [])].map((el) => {
          const r = el.getBoundingClientRect();
          return { text: el.textContent.trim(), className: el.className, left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
        });
        const overlaps = [];
        for (let i = 0; i < badges.length; i += 1) {
          for (let j = i + 1; j < badges.length; j += 1) {
            const a = badges[i];
            const b = badges[j];
            const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (width > 0.5 && height > 0.5) overlaps.push({ first: a.text, second: b.text, width, height });
          }
        }
        return {
          direction: document.documentElement.dir,
          cardTitle: card.querySelector('.s-product-card-content-title')?.textContent?.trim() || '',
          rowDisplay: row ? getComputedStyle(row).display : null,
          rowFlexWrap: row ? getComputedStyle(row).flexWrap : null,
          badges,
          overlaps,
        };
      })()`
    );
    if (!measurement) throw new Error(`Product ${productId} is missing from ${language} ${viewportName}`);
    const screenshot = await screenshotElement(
      cdp,
      selector,
      `badges-${language}-${viewportName}-${productId}.png`
    );
    evidence.push({ productId, measurement, screenshot, passed: measurement.badges.length >= 2 && measurement.overlaps.length === 0 });
  }
  return evidence;
}

async function hoverEvidence(cdp) {
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-reduced-motion', value: 'no-preference' },
      { name: 'hover', value: 'hover' },
      { name: 'any-hover', value: 'hover' },
      { name: 'pointer', value: 'fine' },
      { name: 'any-pointer', value: 'fine' },
    ],
  });
  const selector = '.forme-card[data-product-id="2106933489"]';
  const point = await evaluate(
    cdp,
    `(() => {
      const card = document.querySelector(${JSON.stringify(selector)});
      card?.scrollIntoView({ block: 'center', inline: 'center' });
      const image = card?.querySelector('.forme-card__media img');
      if (!image) return null;
      const r = image.getBoundingClientRect();
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        before: getComputedStyle(image).transform,
        hoverMedia: matchMedia('(hover: hover)').matches,
        motionMedia: matchMedia('(prefers-reduced-motion: no-preference)').matches,
      };
    })()`
  );
  if (!point) throw new Error('Could not locate the hover image for product 2106933489');
  await Promise.all([cdp.send('DOM.enable'), cdp.send('CSS.enable')]);
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector,
  });
  await cdp.send('CSS.forcePseudoState', {
    nodeId,
    forcedPseudoClasses: ['hover'],
  });
  await sleep(1_100);
  const after = await evaluate(
    cdp,
    `(() => {
      const card = document.querySelector(${JSON.stringify(selector)});
      const image = card.querySelector('.forme-card__media img');
      return {
        transform: getComputedStyle(image).transform,
        cardHovered: card.matches(':hover'),
        imageHovered: image.matches(':hover'),
      };
    })()`
  );
  const screenshot = await screenshotElement(cdp, selector, 'hover-en-desktop-2106933489.png');
  return {
    before: point.before,
    after: after.transform,
    hoverMedia: point.hoverMedia,
    motionMedia: point.motionMedia,
    cardHovered: after.cardHovered,
    imageHovered: after.imageHovered,
    technique: 'Chrome DevTools CSS.forcePseudoState(:hover)',
    screenshot,
    passed: point.before === 'none' && after.transform !== 'none',
  };
}

async function installCartObservers(cdp) {
  await evaluate(
    cdp,
    `(() => {
      window.__formeT034Events = [];
      if (!window.__formeT034ObserversInstalled) {
        window.__formeT034ObserversInstalled = true;
        window.salla.event.on('cart::item.added', (...args) => {
          window.__formeT034Events.push({
            type: 'added',
            cartCount: args[0]?.data?.cart?.count ?? args[0]?.data?.cart?.items?.length ?? null,
            args: args.map((value) => String(value?.id ?? value?.message ?? value)),
          });
        });
        window.salla.event.on('cart::item.added.failed', (...args) => {
          window.__formeT034Events.push({ type: 'failed', args: args.map((value) => String(value?.id ?? value?.message ?? value)) });
        });
      }
      return true;
    })()`
  );
}

async function cartCount(cdp) {
  return evaluate(
    cdp,
    `(() => {
      const counts = [...document.querySelectorAll('salla-cart-summary')]
        .map((el) => Number(el.cartSummaryCount))
        .filter(Number.isFinite);
      const stored = Number(window.salla?.storage?.get?.('cart.summary.count'));
      if (counts.length) return Math.max(...counts);
      return Number.isFinite(stored) ? stored : null;
    })()`
  );
}

async function stableCartCount(cdp, timeoutMs = 8_000) {
  await sleep(2_500);
  const started = Date.now();
  let previous;
  let stableReads = 0;
  while (Date.now() - started < timeoutMs) {
    const current = await cartCount(cdp);
    if (current === previous && current != null) stableReads += 1;
    else stableReads = 0;
    if (stableReads >= 3) return current;
    previous = current;
    await sleep(300);
  }
  return cartCount(cdp);
}

async function clickSelector(cdp, selector) {
  const point = await evaluate(
    cdp,
    `(() => {
      const host = document.querySelector(${JSON.stringify(selector)});
      if (!host) return null;
      host.scrollIntoView({ block: 'center', inline: 'center' });
      const el = host.querySelector('button') || host;
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        disabled: Boolean(el.disabled),
        width: r.width,
        height: r.height,
        targetTag: el.tagName.toLowerCase(),
        hitTag: hit?.tagName?.toLowerCase() || null,
        hitClass: hit?.className || '',
      };
    })()`
  );
  if (!point) throw new Error(`Missing click target: ${selector}`);
  if (point.disabled) throw new Error(`Click target is disabled: ${selector}`);
  await sleep(200);
  await evaluate(
    cdp,
    `(() => {
      const host = document.querySelector(${JSON.stringify(selector)});
      const target = host?.querySelector('button') || host;
      target?.click();
      return Boolean(target);
    })()`
  );
  return point;
}

async function simpleCandidates(cdp) {
  return evaluate(
    cdp,
    `(() => [...document.querySelectorAll('.forme-card')]
      .filter((card) => !card.classList.contains('is-sale') && !card.classList.contains('has-options') && !card.classList.contains('is-sold-out'))
      .map((card) => {
        const button = card.querySelector('salla-add-product-button');
        return {
          id: card.dataset.productId,
          name: card.querySelector('.s-product-card-content-title')?.textContent?.trim() || '',
          price: card.querySelector('.s-product-card-price, .s-product-card-starting-price')?.textContent?.trim() || '',
          hasButton: Boolean(button),
          productType: button?.productType ?? button?.getAttribute('product-type') ?? null,
          productStatus: button?.productStatus ?? button?.getAttribute('product-status') ?? null,
        };
      })
      .filter((product) => product.hasButton))()`
  );
}

async function successAndToastEvidence(cdp, networkRequests) {
  const candidates = await simpleCandidates(cdp);
  const candidate = candidates.find((item) => item.productType === 'product') ?? candidates[0];
  if (!candidate) throw new Error('No non-discounted, in-stock, option-free product card was found');
  const buttonSelector = `.forme-card[data-product-id="${candidate.id}"] salla-add-product-button`;
  await evaluate(
    cdp,
    `(async () => {
      const button = document.querySelector(${JSON.stringify(buttonSelector)});
      await button?.componentOnReady?.();
      return Boolean(button);
    })()`
  );
  await installCartObservers(cdp);
  const countBefore = await cartCount(cdp);
  const requestStart = networkRequests.length;
  const buttonState = await evaluate(
    cdp,
    `(() => {
      const host = document.querySelector(${JSON.stringify(buttonSelector)});
      const r = host.getBoundingClientRect();
      const root = host.shadowRoot;
      return {
        outerHTML: host.outerHTML,
        width: r.width,
        height: r.height,
        pointerEvents: getComputedStyle(host).pointerEvents,
        shadowText: root?.textContent?.trim() || '',
        shadowHTML: root?.innerHTML || '',
        componentReady: Boolean(host.componentOnReady),
        toastMounted: Boolean(document.querySelector('.s-add-product-toast')),
      };
    })()`
  );
  const beforeScreenshot = await screenshotElement(cdp, `.forme-card[data-product-id="${candidate.id}"]`, 'simple-product-en-desktop-before-add.png');
  const clickPoint = await clickSelector(cdp, buttonSelector);
  let observed = false;
  try {
    await waitForExpression(
      cdp,
      `window.__formeT034Events.some((event) => event.type === 'added') || document.querySelector('.s-add-product-toast--visible')`,
      15_000
    );
    observed = true;
  } catch {
    observed = false;
  }
  if (observed) {
    try {
      await waitForExpression(cdp, `document.querySelector('.s-add-product-toast--visible')`, 10_000);
    } catch {
      // Keep the event/count evidence even if the optional toast never becomes visible.
    }
  }
  const countAfter = await cartCount(cdp);
  const events = await evaluate(cdp, `window.__formeT034Events`);
  const toast = await evaluate(
    cdp,
    `(() => {
      const root = document.querySelector('.s-add-product-toast--visible');
      if (!root) return null;
      const style = (selector) => {
        const el = root.querySelector(selector);
        if (!el) return null;
        const computed = getComputedStyle(el);
        return { color: computed.color, backgroundColor: computed.backgroundColor, borderColor: computed.borderColor };
      };
      const rootStyle = getComputedStyle(root);
      return {
        text: root.innerText.trim(),
        root: { color: rootStyle.color, backgroundColor: rootStyle.backgroundColor },
        progress: style('.s-add-product-toast__progress-bar'),
        icon: style('.s-add-product-toast__icon'),
        title: style('.s-add-product-toast__title'),
        primary: style('.s-add-product-toast__button--primary'),
        tokens: {
          bg: getComputedStyle(document.documentElement).getPropertyValue('--forme-bg').trim(),
          text: getComputedStyle(document.documentElement).getPropertyValue('--forme-text').trim(),
          accent: getComputedStyle(document.documentElement).getPropertyValue('--forme-accent').trim(),
          onAccent: getComputedStyle(document.documentElement).getPropertyValue('--forme-on-accent').trim(),
        },
      };
    })()`
  );
  const screenshot = await screenshotViewport(cdp, 'toast-en-desktop.png');
  const requests = networkRequests.slice(requestStart);
  const addRequest = requests.find((request) =>
    request.method === 'POST' &&
    (/cart/i.test(request.url) || request.postData?.includes(String(candidate.id)))
  );
  return {
    candidate,
    candidates,
    buttonState,
    clickPoint,
    observed,
    countBefore,
    countAfter,
    events,
    toast,
    beforeScreenshot,
    screenshot,
    addRequest,
    requests: requests.filter((request) => request.method !== 'GET'),
    passed: Boolean(toast) && events.some((event) => event.type === 'added') && countAfter === countBefore + 1,
  };
}

async function failureEvidence(cdp, addRequest, candidate) {
  if (!addRequest) throw new Error('The successful add request URL was not captured');
  const url = new URL(addRequest.url);
  const matchUrl = `${url.origin}${url.pathname}`;
  const intercepted = [];
  const offPaused = cdp.on('Fetch.requestPaused', async (params) => {
    const isTargetAdd =
      params.request.method === 'POST' &&
      /\/quick-add(?:\?|$)/.test(params.request.url) &&
      (params.request.postData ?? '').includes(String(candidate.id));
    if (isTargetAdd) {
      intercepted.push({ url: params.request.url, method: params.request.method, postData: params.request.postData ?? null });
      await cdp.send('Fetch.failRequest', {
        requestId: params.requestId,
        errorReason: 'ConnectionRefused',
      });
      return;
    }
    await cdp.send('Fetch.continueRequest', { requestId: params.requestId });
  });

  const countBefore = await stableCartCount(cdp);
  await evaluate(cdp, `window.__formeT034Events = []`);
  const reactCapture = await evaluate(
    cdp,
    `(() => {
      window.__formeT034NotifyErrors = [];
      window.__formeT034ComponentEvents = [];
      const notify = window.salla?.notify;
      if (notify?.error && !notify.__formeT034Wrapped) {
        const originalError = notify.error;
        notify.error = function (...args) {
          window.__formeT034NotifyErrors.push(args.map(String));
          return originalError.apply(this, args);
        };
        notify.__formeT034Wrapped = true;
      }
      const footer = document.querySelector('.forme-card[data-product-id="${candidate.id}"] .forme-card__footer');
      const button = footer?.querySelector('salla-add-product-button');
      const record = (type, event) => {
        let detail = null;
        try { detail = JSON.parse(JSON.stringify(event.detail)); } catch { detail = String(event.detail); }
        window.__formeT034ComponentEvents.push({ type, detail });
      };
      button?.addEventListener('success', (event) => record('success', event));
      button?.addEventListener('failed', (event) => record('failed', event));
      footer?.addEventListener('click', () => window.__formeT034ComponentEvents.push({ type: 'native-click' }), true);
      const propsKey = footer && Object.keys(footer).find((key) => key.startsWith('__reactProps$'));
      return {
        propsKey: propsKey || null,
        hasClickCapture: Boolean(propsKey && footer[propsKey]?.onClickCapture),
      };
    })()`
  );
  await cdp.send('Fetch.enable', {
    patterns: [{ urlPattern: '*quick-add*', requestStage: 'Request' }],
  });
  let observed = false;
  try {
    await clickSelector(
      cdp,
      `.forme-card[data-product-id="${candidate.id}"] salla-add-product-button`
    );
    try {
      await waitForExpression(
        cdp,
        `(document.body?.innerText || '').includes('Could not add this product to the cart. Please try again.')`,
        15_000
      );
      observed = true;
    } catch {
      observed = false;
    }
  } finally {
    await cdp.send('Fetch.disable').catch(() => {});
    offPaused();
  }
  await sleep(300);
  const countAfter = await stableCartCount(cdp);
  const events = await evaluate(cdp, `window.__formeT034Events`);
  const errors = await evaluate(
    cdp,
    `(() => [...document.querySelectorAll('.swal2-container, [role="alert"], [role="status"], [data-sonner-toast], salla-alert')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
      .map((el) => ({ tag: el.tagName.toLowerCase(), className: el.className, text: (el.innerText || el.textContent || '').trim() }))
      .filter((entry) => entry.text))()`
  );
  const fallbackVisible = await evaluate(
    cdp,
    `(document.body?.innerText || '').includes('Could not add this product to the cart. Please try again.')`
  );
  const notifyErrors = await evaluate(cdp, `window.__formeT034NotifyErrors ?? []`);
  const componentEvents = await evaluate(cdp, `window.__formeT034ComponentEvents ?? []`);
  const screenshot = await screenshotViewport(cdp, 'forced-add-failure-en-desktop.png');
  return {
    countBefore,
    countAfter,
    events,
    errors,
    fallbackVisible,
    notifyErrors,
    componentEvents,
    reactCapture,
    intercepted,
    observed,
    screenshot,
    passed:
      intercepted.length > 0 &&
      countAfter <= countBefore &&
      fallbackVisible,
  };
}

async function main() {
  await mkdir(EVIDENCE_DIR, { recursive: true });
  const { cdp, target } = await createPage();
  const networkRequests = [];
  const consoleErrors = [];
  cdp.on('Network.requestWillBeSent', ({ request }) => {
    networkRequests.push({ url: request.url, method: request.method, postData: request.postData ?? null });
  });
  cdp.on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error') consoleErrors.push(args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  });

  let prior = null;
  if (INTERACTIONS_ONLY || FAILURE_ONLY) {
    try {
      prior = JSON.parse(
        await readFile(path.join(EVIDENCE_DIR, 't034-live-results.json'), 'utf8')
      );
    } catch {
      prior = null;
    }
  }
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE,
    chromeTarget: target.id,
    badgeChecks: prior?.badgeChecks ?? [],
    hover: null,
    simpleProductAndToast: null,
    forcedFailure: null,
    consoleErrors,
  };

  try {
    if (!INTERACTIONS_ONLY && !FAILURE_ONLY) {
      for (const language of ['ar', 'en']) {
        for (const viewport of [
          { name: 'desktop', width: 1440, height: 1000, mobile: false },
          { name: 'phone', width: 390, height: 844, mobile: true },
        ]) {
          await setViewport(cdp, viewport);
          await navigate(cdp, `${BASE}/${language}/products?source=latest`);
          const checks = await badgeEvidence(cdp, language, viewport.name);
          report.badgeChecks.push({ language, viewport: viewport.name, width: viewport.width, checks });
        }
      }
    }

    await setViewport(cdp, { width: 1440, height: 1000, mobile: false });
    if (!FAILURE_ONLY) {
      await navigate(cdp, `${BASE}/en/products?source=latest`);
      report.hover = await hoverEvidence(cdp);
      report.simpleProductAndToast = await successAndToastEvidence(cdp, networkRequests);
    } else {
      report.hover = prior?.hover ?? null;
      report.simpleProductAndToast = prior?.simpleProductAndToast ?? null;
    }

    await navigate(cdp, `${BASE}/en/products?source=latest`);
    await installCartObservers(cdp);
    const capturedPost = report.simpleProductAndToast?.requests?.find(
      (request) =>
        request.method === 'POST' &&
        /quick-add/.test(request.url) &&
        request.postData?.includes(String(report.simpleProductAndToast.candidate.id))
    );
    const addRequest = capturedPost ?? report.simpleProductAndToast?.addRequest;
    report.forcedFailure = addRequest
      ? await failureEvidence(
          cdp,
          addRequest,
          report.simpleProductAndToast.candidate
        )
      : {
          passed: false,
          limitation: 'The successful add request URL was not captured, so no request was intercepted.',
        };
  } finally {
    const output = path.join(EVIDENCE_DIR, 't034-live-results.json');
    await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
    await cdp.send('Page.close').catch(() => {});
    cdp.close();
  }

  console.log(JSON.stringify(report, null, 2));
  if (
    report.badgeChecks.some((group) => group.checks.some((check) => !check.passed)) ||
    !report.hover?.passed ||
    !report.simpleProductAndToast?.passed ||
    !report.forcedFailure?.passed
  ) {
    process.exitCode = 1;
  }
}

await main();
