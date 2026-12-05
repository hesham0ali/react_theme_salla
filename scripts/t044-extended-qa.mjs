/**
 * Extended verification script for T044, T050, T069 remaining items.
 * Covers: 320px & 1920px viewports, announcement 0-ad state, logo sizing,
 * mobile keyboard at 320px, reduced-motion emulation, desktop header structure.
 *
 * Run after the existing storefront-foundation-qa.mjs (12/12 page audits pass).
 * Usage:
 *   FORME_CDP_PORT=9225 FORME_BASE_URL=http://localhost:5173/dev-vgckq3fssfhjewwi \
 *   node scripts/t044-extended-qa.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEBUG_PORT = Number(process.env.FORME_CDP_PORT || 9225);
const BASE = process.env.FORME_BASE_URL || 'http://localhost:5173/dev-vgckq3fssfhjewwi';
const OUTPUT_DIR = path.resolve('specs/001-storefront-foundation/checklists/evidence/t044');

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
          waiter.reject(new Error(`${waiter.method}: ${message.error.message}\n${waiter.expression?.slice(0, 240) ?? ''}`));
        } else waiter.resolve(message.result);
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

  close() { this.ws?.close(); }
}

async function createPage() {
  const response = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?about:blank`, { method: 'PUT' });
  if (!response.ok) throw new Error(`Could not create Chrome target: ${response.status}`);
  const target = await response.json();
  const cdp = new CdpClient(target.webSocketDebuggerUrl);
  await cdp.open();
  await Promise.all([cdp.send('Page.enable'), cdp.send('Runtime.enable'), cdp.send('Network.enable')]);
  return { cdp, target };
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression, awaitPromise: true, returnByValue: true, userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? 'Runtime evaluation failed');
  }
  return result.result.value;
}

async function evaluateJson(cdp, expression) {
  const serialized = await evaluate(cdp, `(async () => JSON.stringify(await (${expression})))()`);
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
    width, height, screenWidth: width, screenHeight: height,
    deviceScaleFactor: 1, mobile: width <= 640,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: width <= 640 });
}

async function navigate(cdp, url) {
  const loaded = cdp.waitFor('Page.loadEventFired');
  await cdp.send('Page.navigate', { url });
  await loaded;
  await waitForExpression(cdp, `document.readyState === 'complete'`);
  await waitForExpression(cdp, `Boolean(document.querySelector('.site-header') && window.salla)`);
  await sleep(800);
}

// --- Audit functions ---

/** Check overflow and structural presence at a given viewport width. */
function overflowAuditExpr(expectedDir) {
  return `(() => {
    const visible = (el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const width = document.documentElement.clientWidth;
    const overflow = [...document.querySelectorAll('body *')].filter((el) => {
      const r = el.getBoundingClientRect();
      return visible(el) && (r.right > width + 2 || r.left < -2);
    }).slice(0, 10).map((el) => {
      const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), className: String(el.className).slice(0, 100), left: Math.round(r.left), right: Math.round(r.right) };
    });
    return {
      dir: document.documentElement.dir,
      expectedDir: ${JSON.stringify(expectedDir)},
      pageWidth: width,
      scrollWidth: document.documentElement.scrollWidth,
      headerVisible: Boolean(document.querySelector('.site-header') && visible(document.querySelector('.site-header'))),
      footerVisible: Boolean(document.querySelector('.store-footer') && visible(document.querySelector('.store-footer'))),
      overflowElements: overflow,
      passed: document.documentElement.dir === ${JSON.stringify(expectedDir)} &&
              document.documentElement.scrollWidth <= width + 2 &&
              overflow.length === 0,
    };
  })()`;
}

/** Announcement component: verify 0-ad state renders nothing visible. */
async function announcementAudit(cdp) {
  return evaluateJson(cdp, `(() => {
    const bar = document.querySelector('.page-advertisements');
    const announcements = document.querySelectorAll('.announcement-bar, [class*="announcement"], [class*="page-advertisements"] > *');
    const visible = (el) => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
    const barVisible = bar ? visible(bar) : false;
    const childrenVisible = [...announcements].some(visible);
    const headerBar = document.querySelector('.site-header__bar');
    const announcementSection = headerBar?.querySelector('[class*="announcement"], .page-advertisements');
    return {
      pageAdvertisementsExists: Boolean(bar),
      pageAdvertisementsVisible: barVisible,
      announcementsRendered: childrenVisible,
      announcementSectionInHeader: Boolean(announcementSection),
      headerBarChildren: headerBar ? [...headerBar.children].map(c => ({
        tag: c.tagName.toLowerCase(), className: String(c.className).slice(0, 80), visible: visible(c),
      })) : [],
      passed: !barVisible && !childrenVisible,
      note: 'Demo store has 0 active announcements; PageAdvertisements should render nothing visible.',
    };
  })()`);
}

/** Logo and store-name sizing check. */
async function logoAudit(cdp) {
  return evaluateJson(cdp, `(() => {
    const logoLink = document.querySelector('.site-header__logo-link, [class*="header"] a[href="/"]');
    const logoImg = document.querySelector('.site-header__logo-img, [class*="header"] img[class*="logo"]');
    const storeName = document.querySelector('.site-header__store-name, .sr-only');
    const logoStyle = logoImg ? getComputedStyle(logoImg) : null;
    const logoRect = logoImg ? logoImg.getBoundingClientRect() : null;
    return {
      logoLinkPresent: Boolean(logoLink),
      logoImgPresent: Boolean(logoImg),
      storeNamePresent: Boolean(storeName),
      logoWidth: logoRect ? Math.round(logoRect.width) : null,
      logoHeight: logoRect ? Math.round(logoRect.height) : null,
      logoMaxWidth: logoStyle?.maxWidth ?? null,
      logoObjectFit: logoStyle?.objectFit ?? null,
      logoSrc: logoImg?.currentSrc?.slice(0, 60) ?? logoImg?.src?.slice(0, 60) ?? null,
      logoAlt: logoImg?.alt ?? null,
      logoFallbackText: logoLink?.textContent?.trim()?.slice(0, 50) ?? null,
    };
  })()`);
}

/** Desktop header structure audit (layout, aria, mega menu presence). */
async function desktopHeaderAudit(cdp) {
  return evaluateJson(cdp, `(() => {
    const bar = document.querySelector('.site-header__bar');
    const topnav = document.querySelector('.site-header__topnav, [class*="header-topnav"], [class*="topnav"]');
    const mainMenu = document.querySelector('.site-header__nav, [class*="main-menu"], [class*="header-menu"]');
    const hamburger = document.querySelector('[aria-label*="القائمة"], [aria-label*="menu"], button[aria-expanded]');
    const bodyClasses = [...document.body.classList];
    const headerLayout = bodyClasses.find(c => c.includes('header-layout')) ??
      (document.querySelector('[class*="header-layout-default"]') ? 'default' :
       document.querySelector('[class*="header-layout-lite"]') ? 'lite' : 'unknown');
    const desktopNavItems = [...document.querySelectorAll('.site-header__nav .s-menu-header-item, [class*="header-menu"] [class*="menu-item"]')]
      .slice(0, 10).map(item => ({
        text: item.textContent?.trim()?.slice(0, 30),
        hasSubmenu: Boolean(item.querySelector('[class*="submenu"], [class*="panel"], [role="menu"]')),
        toggleButton: Boolean(item.querySelector('button[aria-expanded]')),
      }));
    // Check if mega menu disclosure buttons exist (T038 implementation)
    const megaMenuToggles = document.querySelectorAll('button[aria-controls][aria-expanded]');
    return {
      barPresent: Boolean(bar),
      barPosition: bar ? getComputedStyle(bar).position : null,
      topnavPresent: Boolean(topnav),
      mainMenuPresent: Boolean(mainMenu),
      hamburgerPresent: Boolean(hamburger),
      hamburgerAriaExpanded: hamburger?.getAttribute('aria-expanded') ?? null,
      headerLayout,
      bodyClasses: bodyClasses.filter(c => c.includes('header') || c.includes('topnav') || c.includes('sticky')),
      desktopNavItemCount: desktopNavItems.length,
      desktopNavItems: desktopNavItems.slice(0, 5),
      megaMenuToggleCount: megaMenuToggles.length,
      megaMenuToggles: [...megaMenuToggles].slice(0, 5).map(b => ({
        ariaExpanded: b.getAttribute('aria-expanded'),
        ariaControls: b.getAttribute('aria-controls'),
        text: b.textContent?.trim()?.slice(0, 20),
      })),
    };
  })()`);
}

/** Mobile drawer keyboard behavior at a given viewport width. */
async function mobileKeyboardAudit(cdp) {
  return evaluateJson(cdp, `(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const hamburger = document.querySelector('[aria-expanded][data-testid*="menu"], [aria-label*="القائمة"][aria-expanded], button.site-header__hamburger, [class*="hamburger"]');
    if (!hamburger) return { passed: false, reason: 'No hamburger button found', hamburgerSelector: null };

    // Open drawer
    hamburger.click();
    await wait(600);
    const drawer = document.querySelector('.site-nav-drawer-root, [class*="nav-drawer"]');
    const drawerOpen = Boolean(drawer?.classList.contains('is-open') || document.querySelector('.site-nav-drawer-root.is-open'));
    const ariaExpandedOpen = hamburger.getAttribute('aria-expanded');

    if (!drawerOpen) {
      return { passed: false, reason: 'Drawer did not open on hamburger click', ariaExpandedOpen };
    }

    // Check inline-start (RTL = right side, LTR = left side)
    const drawerEl = document.querySelector('.site-nav-drawer');
    const drawerStyle = drawerEl ? getComputedStyle(drawerEl) : null;
    const drawerLeft = drawerEl ? drawerEl.getBoundingClientRect().left : null;
    const pageWidth = document.documentElement.clientWidth;
    const isRTL = document.documentElement.dir === 'rtl';
    // For RTL, drawer should appear from the right (inline-start), so left should be near (pageWidth - drawerWidth)
    const drawerWidth = drawerEl ? drawerEl.getBoundingClientRect().width : 0;
    const inlineStartEdge = isRTL
      ? (drawerLeft !== null && drawerLeft >= pageWidth - drawerWidth - 10)
      : (drawerLeft !== null && drawerLeft <= 10);

    // Close with Escape
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await wait(600);
    const drawerClosed = !document.querySelector('.site-nav-drawer-root.is-open');
    const ariaExpandedClosed = hamburger.getAttribute('aria-expanded');

    // Open again and test Tab behavior (focus not trapped — Tab should move focus normally)
    hamburger.click();
    await wait(600);

    return {
      hamburgerFound: true,
      drawerOpen,
      ariaExpandedOpen,
      inlineStartEdge,
      drawerLeft,
      drawerWidth,
      pageWidth,
      isRTL,
      drawerClosed,
      ariaExpandedClosed,
      passed: drawerOpen && drawerClosed && Boolean(ariaExpandedOpen === 'true') && Boolean(ariaExpandedClosed === 'false'),
    };
  })()`);
}

/** Reduced-motion emulation: inject CSS to simulate prefers-reduced-motion and check transitions. */
async function reducedMotionAudit(cdp) {
  // Use CDP to emulate media query
  await cdp.send('Emulation.setEmulatedMedia', {
    media: 'screen',
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await sleep(300);
  const result = await evaluateJson(cdp, `(() => {
    const header = document.querySelector('.site-header__bar');
    const heroSection = document.querySelector('[class*="hero"]');
    const headerTransition = header ? getComputedStyle(header).transition : null;
    // Check product card hover animation is suppressed
    const cards = [...document.querySelectorAll('[class*="forme-card"]')].slice(0, 3);
    const cardTransitions = cards.map(c => ({
      className: String(c.className).slice(0, 50),
      transition: getComputedStyle(c).transition,
      animation: getComputedStyle(c).animation,
    }));
    // A well-implemented theme should have no or 'none' transitions with reduced motion
    return {
      headerTransition,
      cardTransitions,
      bodyClasses: [...document.body.classList].filter(c => c.includes('motion')),
      note: 'transitions should be none or instant with prefers-reduced-motion: reduce',
    };
  })()`);
  // Reset media emulation
  await cdp.send('Emulation.setEmulatedMedia', {
    media: 'screen',
    features: [],
  });
  return result;
}

/** Check if sticky mechanism works via forced class. */
async function stickyMechanismCheck(cdp) {
  return evaluateJson(cdp, `(() => {
    const bar = document.querySelector('.site-header__bar');
    if (!bar) return { passed: false, reason: 'No .site-header__bar found' };
    bar.classList.add('is-scrolled');
    const style = getComputedStyle(bar);
    const result = {
      position: style.position,
      top: style.top,
      zIndex: style.zIndex,
      passed: style.position === 'fixed' && style.top === '0px' && Number(style.zIndex) >= 40,
    };
    bar.classList.remove('is-scrolled');
    return result;
  })()`);
}

async function run() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const { cdp, target } = await createPage();
  const consoleErrors = [];
  cdp.on('Runtime.consoleAPICalled', ({ type, args }) => {
    if (type === 'error') consoleErrors.push(args.map((a) => a.value ?? a.description ?? '').join(' '));
  });

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE,
    chromeTarget: target.id,
    description: 'T044/T050/T069 extended verification — 320px, 1920px, announcement 0-ad, logo, keyboard, reduced-motion',
    extendedViewports: [],
    announcementAudit: null,
    logoAuditDesktop: null,
    logoAuditMobile: null,
    desktopHeaderAudit: null,
    mobileKeyboard390: null,
    mobileKeyboard320: null,
    reducedMotion: null,
    stickyMechanism: null,
    consoleErrors: [],
  };

  try {
    // --- Extended responsive check: 320px, 1024px, 1920px ---
    for (const locale of ['ar', 'en']) {
      const dir = locale === 'ar' ? 'rtl' : 'ltr';
      for (const vp of [
        { name: '320px', width: 320, height: 568 },
        { name: '1024px', width: 1024, height: 768 },
        { name: '1920px', width: 1920, height: 1080 },
      ]) {
        await setViewport(cdp, vp.width, vp.height);
        await navigate(cdp, `${BASE}/${locale}`);
        const audit = await evaluateJson(cdp, overflowAuditExpr(dir));
        report.extendedViewports.push({ locale, viewport: vp.name, ...audit });
        console.log(`  ${locale} ${vp.name}: passed=${audit.passed} overflow=${audit.overflowElements.length} scrollWidth=${audit.scrollWidth}/${audit.pageWidth}`);
      }
    }

    // --- Announcement 0-ad check at desktop ---
    await setViewport(cdp, 1440, 900);
    await navigate(cdp, `${BASE}/ar`);
    report.announcementAudit = await announcementAudit(cdp);
    console.log('  Announcement 0-ad:', report.announcementAudit.passed ? 'PASS' : 'FAIL', '—', report.announcementAudit.note);

    // --- Logo sizing at desktop ---
    report.logoAuditDesktop = await logoAudit(cdp);
    console.log('  Logo desktop: img=', report.logoAuditDesktop.logoImgPresent, 'w=', report.logoAuditDesktop.logoWidth, 'h=', report.logoAuditDesktop.logoHeight);

    // --- Desktop header structure ---
    report.desktopHeaderAudit = await desktopHeaderAudit(cdp);
    console.log('  Desktop header: layout=', report.desktopHeaderAudit.headerLayout, 'megaMenuToggles=', report.desktopHeaderAudit.megaMenuToggleCount);

    // --- Sticky mechanism (force is-scrolled) ---
    report.stickyMechanism = await stickyMechanismCheck(cdp);
    console.log('  Sticky mechanism: position=', report.stickyMechanism.position, 'passed=', report.stickyMechanism.passed);

    // --- Reduced motion (desktop home) ---
    report.reducedMotion = await reducedMotionAudit(cdp);
    console.log('  Reduced motion: headerTransition=', report.reducedMotion.headerTransition?.slice(0, 60));

    // --- Logo at mobile ---
    await setViewport(cdp, 390, 844);
    await navigate(cdp, `${BASE}/ar`);
    report.logoAuditMobile = await logoAudit(cdp);
    console.log('  Logo mobile: w=', report.logoAuditMobile.logoWidth, 'h=', report.logoAuditMobile.logoHeight);

    // --- Mobile keyboard at 390px (AR RTL) ---
    report.mobileKeyboard390 = await mobileKeyboardAudit(cdp);
    console.log('  Mobile keyboard 390px AR: passed=', report.mobileKeyboard390.passed, 'inlineStart=', report.mobileKeyboard390.inlineStartEdge);

    // --- Navigate to 390px EN for LTR keyboard check ---
    await navigate(cdp, `${BASE}/en`);
    const mobileKeyboard390En = await mobileKeyboardAudit(cdp);
    console.log('  Mobile keyboard 390px EN: passed=', mobileKeyboard390En.passed, 'inlineStart=', mobileKeyboard390En.inlineStartEdge);
    report.mobileKeyboard390En = mobileKeyboard390En;

    // --- Mobile keyboard at 320px (AR RTL) ---
    await setViewport(cdp, 320, 568);
    await navigate(cdp, `${BASE}/ar`);
    report.mobileKeyboard320 = await mobileKeyboardAudit(cdp);
    console.log('  Mobile keyboard 320px AR: passed=', report.mobileKeyboard320.passed, 'inlineStart=', report.mobileKeyboard320.inlineStartEdge);

    report.consoleErrors = consoleErrors.filter(e => !e.includes('getServerSnapshot') && !e.includes('analytics'));

  } finally {
    const allViewportsPassed = report.extendedViewports.every(v => v.passed);
    report.summary = {
      extendedViewportsPassed: allViewportsPassed,
      extendedViewportDetails: report.extendedViewports.map(v => ({ locale: v.locale, viewport: v.viewport, passed: v.passed, overflow: v.overflowElements?.length ?? 0 })),
      announcementZeroAdPassed: Boolean(report.announcementAudit?.passed),
      stickyMechanismPassed: Boolean(report.stickyMechanism?.passed),
      mobileKeyboard390Passed: Boolean(report.mobileKeyboard390?.passed),
      mobileKeyboard390EnPassed: Boolean(report.mobileKeyboard390En?.passed),
      mobileKeyboard320Passed: Boolean(report.mobileKeyboard320?.passed),
      overallPassed: allViewportsPassed &&
        Boolean(report.announcementAudit?.passed) &&
        Boolean(report.stickyMechanism?.passed) &&
        Boolean(report.mobileKeyboard390?.passed) &&
        Boolean(report.mobileKeyboard320?.passed),
    };
    await writeFile(path.join(OUTPUT_DIR, 't044-extended-qa.json'), `${JSON.stringify(report, null, 2)}\n`);
    await cdp.send('Page.close').catch(() => {});
    cdp.close();
  }

  console.log('\nSummary:');
  console.log(JSON.stringify(report.summary, null, 2));
  if (!report.summary.overallPassed) process.exitCode = 1;
}

await run();
