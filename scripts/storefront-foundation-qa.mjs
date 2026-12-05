import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEBUG_PORT = Number(process.env.FORME_CDP_PORT || 9224);
const BASE = process.env.FORME_BASE_URL || 'http://localhost:5173/dev-vgckq3fssfhjewwi';
const OUTPUT_DIR = path.resolve(
  'specs/001-storefront-foundation/checklists/evidence/t069'
);
const FOOTER_ONLY = process.argv.includes('--footer-only');
// Preview-store imagery must be licensed before it is committed as documentation.
// Keep structural JSON evidence as the default and make image capture an explicit choice.
const CAPTURE_SCREENSHOTS = process.argv.includes('--screenshots');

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
        if (message.error) {
          waiter.reject(
            new Error(
              `${waiter.method}: ${message.error.message}\n${waiter.expression?.slice(0, 240) ?? ''}`
            )
          );
        }
        else waiter.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) ?? []) listener(message.params);
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { method, expression: params.expression, resolve, reject });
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

async function evaluateJson(cdp, expression) {
  const serialized = await evaluate(
    cdp,
    `(async () => JSON.stringify(await (${expression})))()`
  );
  return JSON.parse(serialized);
}

async function waitForExpression(cdp, expression, timeoutMs = 25_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await evaluate(cdp, expression);
    if (value) return value;
    await sleep(250);
  }
  throw new Error(`Timed out waiting for expression: ${expression}`);
}

async function setViewport(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    screenWidth: width,
    screenHeight: height,
    deviceScaleFactor: 1,
    mobile: width <= 640,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: width <= 640 });
}

async function navigate(cdp, url) {
  const loaded = cdp.waitFor('Page.loadEventFired');
  await cdp.send('Page.navigate', { url });
  await loaded;
  await waitForExpression(cdp, `document.readyState === 'complete'`);
  await waitForExpression(
    cdp,
    `Boolean(document.querySelector('.site-header') && document.querySelector('.store-footer') && window.salla)`
  );
  const unavailable = await evaluate(cdp, `/Store Unavailable/i.test(document.body?.innerText || '')`);
  if (unavailable) throw new Error(`Store unavailable: ${url}`);
  await sleep(900);
}

async function screenshot(cdp, filename, fullPage = false) {
  const params = { format: 'png', fromSurface: true, captureBeyondViewport: fullPage };
  if (fullPage) {
    const { contentSize } = await cdp.send('Page.getLayoutMetrics');
    params.clip = {
      x: 0,
      y: 0,
      width: contentSize.width,
      height: contentSize.height,
      scale: 1,
    };
  }
  const { data } = await cdp.send('Page.captureScreenshot', params);
  const output = path.join(OUTPUT_DIR, filename);
  await writeFile(output, Buffer.from(data, 'base64'));
  return path.relative(process.cwd(), output);
}

const pageAuditExpression = (expectedDirection) => `(() => {
  const visible = (el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
  };
  const name = (el) => (
    el.getAttribute('aria-label') || el.getAttribute('title') ||
    el.querySelector('img[alt]')?.getAttribute('alt') || el.textContent || ''
  ).trim();
  const interactiveWithoutName = [...document.querySelectorAll('button, a[href], input, select, textarea')]
    .filter(visible).filter((el) => !name(el)).map((el) => ({ tag: el.tagName.toLowerCase(), className: String(el.className).slice(0, 120) }));
  const imagesWithoutAlt = [...document.images].filter((img) => !img.hasAttribute('alt'))
    .map((img) => ({ src: img.currentSrc || img.src, className: String(img.className).slice(0, 120) }));
  const ids = [...document.querySelectorAll('[id]')].map((el) => el.id).filter(Boolean);
  const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  const width = document.documentElement.clientWidth;
  const overflow = [...document.querySelectorAll('body *')].filter((el) => {
    const r = el.getBoundingClientRect();
    return visible(el) && (r.right > width + 1 || r.left < -1);
  }).slice(0, 20).map((el) => {
    const r = el.getBoundingClientRect();
    return { tag: el.tagName.toLowerCase(), className: String(el.className).slice(0, 140), left: r.left, right: r.right };
  });
  const footer = document.querySelector('.store-footer');
  const label = document.querySelector('.store-footer__label');
  return {
    url: location.href,
    direction: document.documentElement.dir,
    expectedDirection: ${JSON.stringify(expectedDirection)},
    pageWidth: width,
    scrollWidth: document.documentElement.scrollWidth,
    bodyClasses: document.body.className,
    headerPresent: Boolean(document.querySelector('.site-header')),
    headerBarVisible: Boolean(document.querySelector('.site-header__bar') && visible(document.querySelector('.site-header__bar'))),
    footerVisible: Boolean(footer && visible(footer)),
    footerMode: document.body.classList.contains('footer-is-dark') ? 'dark' : 'light',
    footerLabel: label ? { color: getComputedStyle(label).color, opacity: getComputedStyle(label).opacity } : null,
    mobileBottomBarVisible: Boolean(document.querySelector('.mobile-bottom-bar') && visible(document.querySelector('.mobile-bottom-bar'))),
    interactiveWithoutName,
    imagesWithoutAlt,
    duplicateIds,
    overflow,
    passed: document.documentElement.dir === ${JSON.stringify(expectedDirection)} &&
      document.documentElement.scrollWidth <= width + 1 &&
      Boolean(document.querySelector('.site-header')) && Boolean(footer) && imagesWithoutAlt.length === 0
  };
})()`;

async function stickyAudit(cdp) {
  const before = await evaluateJson(cdp, `(() => {
    const bar = document.querySelector('.site-header__bar');
    return { className: bar?.className, position: bar ? getComputedStyle(bar).position : null };
  })()`);
  await evaluate(cdp, `window.scrollTo(0, Math.min(700, document.documentElement.scrollHeight - innerHeight)); true`);
  await sleep(500);
  const after = await evaluateJson(cdp, `(() => {
    const bar = document.querySelector('.site-header__bar');
    const style = bar && getComputedStyle(bar);
    return {
      className: bar?.className,
      position: style?.position,
      top: style?.top,
      zIndex: style?.zIndex,
      scrollY,
      stickyConfigured: bar?.classList.contains('is-scrolled') || null,
    };
  })()`);
  const forced = await evaluateJson(cdp, `(() => {
    const bar = document.querySelector('.site-header__bar');
    bar?.classList.add('is-scrolled');
    const style = bar && getComputedStyle(bar);
    const result = {
      position: style?.position,
      top: style?.top,
      zIndex: style?.zIndex,
    };
    bar?.classList.remove('is-scrolled');
    return result;
  })()`);
  await evaluate(cdp, `window.scrollTo(0, 0); true`);
  const settingIntegrationPassed = Boolean(
    after.className?.includes('is-scrolled') && after.position === 'fixed'
  );
  const mechanismPassed =
    forced.position === 'fixed' && forced.top === '0px' && Number(forced.zIndex) >= 40;
  return {
    before,
    after,
    forced,
    settingIntegrationPassed,
    mechanismPassed,
    passed: settingIntegrationPassed || mechanismPassed,
    limitation: settingIntegrationPassed ? null : 'header_is_sticky is disabled in the active preview settings; the fixed/top/z-index CSS mechanism passed with the state class applied',
  };
}

async function mobileInteractions(cdp) {
  const result = await evaluateJson(cdp, `(async () => {
    const visible = (el) => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
    const category = document.querySelector('[data-testid="mobile-bottom-bar-categories"]');
    const account = document.querySelector('[data-testid="mobile-bottom-bar-account"]');
    const search = document.querySelector('[data-testid="mobile-bottom-bar-search"]');
    if (!category || !account || !search) return { passed: false, reason: 'A mobile navigation trigger is missing' };
    category.click();
    await new Promise((resolve) => setTimeout(resolve, 500));
    const drawer = document.querySelector('.site-nav-drawer-root');
    const drawerOpen = Boolean(drawer?.classList.contains('is-open'));
    const drawerDirection = drawer ? getComputedStyle(document.querySelector('.site-nav-drawer')).direction : null;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 500));
    const drawerClosed = !document.querySelector('.site-nav-drawer-root.is-open');
    account.click();
    await new Promise((resolve) => setTimeout(resolve, 500));
    const accountSheet = document.querySelector('.account-sheet');
    const accountOpen = Boolean(account.getAttribute('aria-expanded') === 'true' && accountSheet && visible(accountSheet));
    account.click();
    await new Promise((resolve) => setTimeout(resolve, 350));
    search.click();
    await new Promise((resolve) => setTimeout(resolve, 500));
    const searchOpen = Boolean(document.querySelector('salla-modal.s-search-modal[visible]'));
    return {
      drawerOpen,
      drawerDirection,
      drawerClosed,
      accountOpen,
      searchOpen,
      categoryExpandedAfterClose: category.getAttribute('aria-expanded'),
      passed: drawerOpen && drawerClosed && accountOpen && searchOpen,
    };
  })()`);
  await evaluate(cdp, `document.querySelector('salla-modal.s-search-modal')?.removeAttribute('visible'); true`);
  return result;
}

async function footerClearanceAudit(cdp) {
  await evaluate(cdp, `(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.body.style.scrollBehavior = 'auto';
    for (let attempt = 0; attempt < 5; attempt += 1) {
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return true;
  })()`);
  await sleep(250);
  return evaluateJson(cdp, `(() => {
    const footer = document.querySelector('.store-footer');
    const bottom = document.querySelector('.store-footer__bottom');
    const nav = document.querySelector('.mobile-bottom-bar');
    const footerStyle = footer && getComputedStyle(footer);
    const navRect = nav?.getBoundingClientRect();
    const bottomRect = bottom?.getBoundingClientRect();
    return {
      footerPaddingBottom: footerStyle?.paddingBottom,
      footerVisible: Boolean(footer && footer.getBoundingClientRect().height > 0),
      bottomRowVisible: Boolean(bottomRect && bottomRect.height > 0),
      bottomRowBottom: bottomRect?.bottom ?? null,
      navTop: navRect?.top ?? null,
      clearance: bottomRect && navRect ? navRect.top - bottomRect.bottom : null,
      scrollY,
      maxScrollY: document.documentElement.scrollHeight - innerHeight,
      passed: Boolean(footer && bottomRect?.height > 0 && navRect && Number.parseFloat(footerStyle.paddingBottom) >= 64 && scrollY > 0 && bottomRect.bottom <= navRect.top),
    };
  })()`);
}

async function run() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const { cdp, target } = await createPage();
  const consoleErrors = [];
  cdp.on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error') consoleErrors.push(args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  });
  let report;
  if (FOOTER_ONLY) {
    report = JSON.parse(
      await readFile(path.join(OUTPUT_DIR, 'storefront-foundation-qa.json'), 'utf8')
    );
    report.generatedAt = new Date().toISOString();
    report.chromeTarget = target.id;
    report.consoleErrors = consoleErrors;
  } else {
    report = {
      generatedAt: new Date().toISOString(),
      baseUrl: BASE,
      chromeTarget: target.id,
      pages: [],
      sticky: null,
      mobileInteractions: null,
      footerClearance: null,
      consoleErrors,
    };
  }

  try {
    if (FOOTER_ONLY) {
      await setViewport(cdp, 390, 844);
      await navigate(cdp, `${BASE}/ar`);
      report.footerClearance = await footerClearanceAudit(cdp);
    } else for (const locale of ['ar', 'en']) {
      const direction = locale === 'ar' ? 'rtl' : 'ltr';
      for (const viewport of [
        { name: 'desktop', width: 1440, height: 1000 },
        { name: 'tablet', width: 768, height: 1024 },
        { name: 'phone', width: 390, height: 844 },
      ]) {
        for (const page of [
          { name: 'home', path: '' },
          { name: 'products', path: '/products?source=latest' },
        ]) {
          await setViewport(cdp, viewport.width, viewport.height);
          await navigate(cdp, `${BASE}/${locale}${page.path}`);
          const audit = await evaluateJson(cdp, pageAuditExpression(direction));
          const evidence = CAPTURE_SCREENSHOTS
            ? await screenshot(cdp, `${locale}-${page.name}-${viewport.name}.png`, false)
            : null;
          report.pages.push({ locale, viewport, page: page.name, audit, evidence });
          if (locale === 'ar' && page.name === 'home' && viewport.name === 'desktop') {
            report.sticky = await stickyAudit(cdp);
          }
          if (locale === 'ar' && page.name === 'home' && viewport.name === 'phone') {
            report.mobileInteractions = await mobileInteractions(cdp);
            await navigate(cdp, `${BASE}/${locale}`);
            report.footerClearance = await footerClearanceAudit(cdp);
          }
        }
      }
    }
  } finally {
    report.summary = {
      pageAuditsPassed: report.pages.filter((entry) => entry.audit.passed).length,
      pageAuditsTotal: report.pages.length,
      stickyPassed: Boolean(report.sticky?.passed),
      mobileInteractionsPassed: Boolean(report.mobileInteractions?.passed),
      footerClearancePassed: Boolean(report.footerClearance?.passed),
    };
    const output = path.join(OUTPUT_DIR, 'storefront-foundation-qa.json');
    await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
    await cdp.send('Page.close').catch(() => {});
    cdp.close();
  }

  console.log(JSON.stringify(report.summary, null, 2));
  if (FOOTER_ONLY) {
    if (!report.summary.footerClearancePassed) process.exitCode = 1;
    return;
  }
  if (
    report.summary.pageAuditsPassed !== report.summary.pageAuditsTotal ||
    !report.summary.mobileInteractionsPassed ||
    !report.summary.footerClearancePassed
  ) process.exitCode = 1;
}

await run();
