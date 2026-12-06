import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PORT = Number(process.env.FORME_CDP_PORT || 9226);
const BASE = process.env.FORME_BASE_URL || 'http://127.0.0.1:5173/dev-vgckq3fssfhjewwi';
const OUT = path.resolve('docs/qa/browser-qa/evidence/phase-b-foundation');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class Cdp {
  constructor(url) { this.url = url; this.id = 0; this.pending = new Map(); this.listeners = new Map(); }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', ({ data }) => {
      const msg = JSON.parse(String(data));
      if (msg.id) {
        const waiter = this.pending.get(msg.id);
        if (!waiter) return;
        this.pending.delete(msg.id);
        if (msg.error) waiter.reject(new Error(`${waiter.method}: ${msg.error.message}`));
        else waiter.resolve(msg.result);
      } else {
        for (const fn of this.listeners.get(msg.method) || []) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    const set = this.listeners.get(method) || new Set();
    set.add(fn); this.listeners.set(method, set); return () => set.delete(fn);
  }
  waitFor(method, timeout = 30000) {
    return new Promise((resolve, reject) => {
      const off = this.on(method, (value) => { clearTimeout(timer); off(); resolve(value); });
      const timer = setTimeout(() => { off(); reject(new Error(`Timeout: ${method}`)); }, timeout);
    });
  }
  close() { this.ws?.close(); }
}

async function newPage() {
  const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
  if (!res.ok) throw new Error(`CDP target creation failed: ${res.status}`);
  const target = await res.json();
  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.open();
  await Promise.all([
    cdp.send('Page.enable'), cdp.send('Runtime.enable'), cdp.send('Network.enable'),
    cdp.send('Log.enable'), cdp.send('Accessibility.enable'), cdp.send('Performance.enable'),
  ]);
  return { cdp, target };
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression, awaitPromise: true, returnByValue: true, userGesture: true,
  });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || 'Evaluation failed');
  return result.result.value;
}

async function json(cdp, expression) {
  return JSON.parse(await evaluate(cdp, `(async()=>JSON.stringify(await (${expression})))()`));
}

async function waitFor(cdp, expression, timeout = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(cdp, expression)) return;
    await sleep(250);
  }
  throw new Error(`Timeout waiting for ${expression}`);
}

function cleanUrl(raw) {
  try { const u = new URL(raw); return `${u.origin}${u.pathname}`; } catch { return String(raw).slice(0, 180); }
}

async function setViewport(cdp, width, height = width <= 430 ? 844 : 1000) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width, height, screenWidth: width, screenHeight: height, deviceScaleFactor: 1, mobile: width <= 430,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: width <= 430 });
}

async function screenshot(cdp, filename, full = false) {
  let params = { format: 'png', fromSurface: true, captureBeyondViewport: full };
  if (full) {
    const { contentSize } = await cdp.send('Page.getLayoutMetrics');
    params.clip = { x: 0, y: 0, width: Math.min(contentSize.width, 2200), height: Math.min(contentSize.height, 16000), scale: 1 };
  }
  const { data } = await cdp.send('Page.captureScreenshot', params);
  const file = path.join(OUT, filename);
  await writeFile(file, Buffer.from(data, 'base64'));
  return path.relative(process.cwd(), file);
}

function auditExpression(width) {
  return `(() => {
    const visible = (el) => { if (!el) return false; const s=getComputedStyle(el),r=el.getBoundingClientRect(); return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0; };
    const vw=document.documentElement.clientWidth;
    const overflow=[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();return visible(el)&&(r.right>vw+2||r.left<-2)}).slice(0,30).map(el=>{const r=el.getBoundingClientRect();return{tag:el.tagName.toLowerCase(),cls:String(el.className).slice(0,140),left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width)}});
    const box = (sel) => { const el=document.querySelector(sel); if(!el)return null; const r=el.getBoundingClientRect(),s=getComputedStyle(el); return {visible:visible(el),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),display:s.display,position:s.position,color:s.color,bg:s.backgroundColor,fontSize:s.fontSize,direction:s.direction}; };
    const missingNames=[...document.querySelectorAll('button,a[href],input,select,textarea')].filter(visible).filter(el=>!(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.textContent.trim()||el.getAttribute('title')||el.querySelector('img[alt]'))).slice(0,30).map(el=>({tag:el.tagName.toLowerCase(),cls:String(el.className).slice(0,100),type:el.getAttribute('type')}));
    const missingAlt=[...document.querySelectorAll('img')].filter(visible).filter(el=>!el.hasAttribute('alt')).slice(0,30).map(el=>({cls:String(el.className).slice(0,100),src:(el.currentSrc||el.src||'').split('?')[0].slice(0,140)}));
    const focusable=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(visible).filter(el=>el.tabIndex>=0);
    const cards=[...document.querySelectorAll('.forme-card')];
    const comp = {
      hero:document.querySelectorAll('.forme-hero').length,
      categories:document.querySelectorAll('.forme-sbc').length,
      arrivals:document.querySelectorAll('.forme-na').length,
      faq:document.querySelectorAll('.faq').length,
      perks:document.querySelectorAll('.perks').length,
      story:document.querySelectorAll('.story').length,
      reviews:document.querySelectorAll('.revs').length,
      lookbook:document.querySelectorAll('.look__grid').length,
    };
    return {
      width:${width}, url:location.origin+location.pathname, title:document.title,
      lang:document.documentElement.lang, dir:document.documentElement.dir,
      ready:document.readyState, sallaReady:Boolean(window.salla),
      sdkScripts:[...document.querySelectorAll('script#salla-sdk')].length,
      bodyClasses:[...document.body.classList], viewport:vw, scrollWidth:document.documentElement.scrollWidth,
      overflow, components:comp, productCards:cards.length,
      optionLinks:cards.filter(c=>c.querySelector('a[href*="/p"],a[href*="product"]')).length,
      addControls:cards.filter(c=>c.querySelector('salla-add-product-button')).length,
      outOfStock:cards.filter(c=>/نفد|out of stock|notify/i.test(c.textContent)).length,
      missingNames, missingAlt, focusableCount:focusable.length,
      header:box('.site-header'), nav:box('.site-header__nav'), hamburger:box('button[aria-expanded],.site-header__hamburger'),
      hero:box('.forme-hero'), categories:box('.forme-sbc'), arrivals:box('.forme-na'), faq:box('.faq'),
      footer:box('.store-footer'), bottomNav:box('.mobile-bottom-bar,[class*="mobile-bottom"]'), firstCard:box('.forme-card'),
      cssTokens:{bg:getComputedStyle(document.documentElement).getPropertyValue('--forme-bg').trim(),text:getComputedStyle(document.documentElement).getPropertyValue('--forme-text').trim(),accent:getComputedStyle(document.documentElement).getPropertyValue('--forme-accent').trim()},
      jsonLdFaq:[...document.querySelectorAll('script[type="application/ld+json"]')].filter(s=>s.textContent.includes('FAQPage')).length,
    };
  })()`;
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const { cdp, target } = await newPage();
  const consoleEvents = [], logEvents = [], failures = [], requests = [];
  cdp.on('Runtime.consoleAPICalled', (p) => consoleEvents.push({ type:p.type, text:p.args.map(a=>a.value ?? a.description ?? '').join(' ').slice(0,500), url:cleanUrl(p.stackTrace?.callFrames?.[0]?.url || '') }));
  cdp.on('Runtime.exceptionThrown', (p) => consoleEvents.push({ type:'exception', text:(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || '').slice(0,800), url:cleanUrl(p.exceptionDetails?.url || '') }));
  cdp.on('Log.entryAdded', ({ entry }) => logEvents.push({ level:entry.level, source:entry.source, text:String(entry.text).slice(0,700), url:cleanUrl(entry.url || '') }));
  cdp.on('Network.loadingFailed', (p) => failures.push({ requestId:p.requestId, error:p.errorText, type:p.type, canceled:p.canceled }));
  cdp.on('Network.requestWillBeSent', (p) => requests.push({ id:p.requestId, url:cleanUrl(p.request.url), type:p.type, method:p.request.method }));

  const report = { generatedAt:new Date().toISOString(), commit:'5eebca0', base:BASE, target:target.id, matrix:[], interactions:{}, editor:{}, performance:{} };
  const widths = [320,390,430,768,1024,1280,1440,1920];
  for (const locale of ['ar','en']) {
    for (const width of widths) {
      await setViewport(cdp, width);
      const startConsole=consoleEvents.length,startLogs=logEvents.length,startFail=failures.length,startReq=requests.length;
      await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source:`window.__qaCLS=0;new PerformanceObserver(l=>{for(const e of l.getEntries()){if(!e.hadRecentInput)window.__qaCLS+=e.value}}).observe({type:'layout-shift',buffered:true});` }).catch(()=>{});
      const loaded=cdp.waitFor('Page.loadEventFired');
      await cdp.send('Page.navigate',{url:`${BASE}/${locale}`}); await loaded;
      await waitFor(cdp,`document.readyState==='complete'`);
      await waitFor(cdp,`Boolean(document.querySelector('.site-header')&&window.salla)`);
      await sleep(1800);
      const audit=await json(cdp,auditExpression(width));
      audit.cls=await evaluate(cdp,'window.__qaCLS||0');
      audit.console=consoleEvents.slice(startConsole);
      audit.logs=logEvents.slice(startLogs);
      audit.networkFailures=failures.slice(startFail);
      const reqs=requests.slice(startReq);
      const counts={}; for(const req of reqs) counts[`${req.method} ${req.url}`]=(counts[`${req.method} ${req.url}`]||0)+1;
      audit.requestCount=reqs.length;
      audit.duplicateRequests=Object.entries(counts).filter(([,n])=>n>1).map(([url,count])=>({url,count})).slice(0,40);
      if ([390,1440].includes(width)) audit.screenshot=await screenshot(cdp,`baseline-${locale}-${width}.png`,true);
      report.matrix.push(audit);
    }
  }

  await setViewport(cdp,1440,1000);
  let loaded=cdp.waitFor('Page.loadEventFired'); await cdp.send('Page.navigate',{url:`${BASE}/ar`}); await loaded; await waitFor(cdp,`Boolean(document.querySelector('.site-header')&&window.salla)`); await sleep(1200);
  report.interactions.hero=await json(cdp,`(async()=>{const before=document.querySelector('.hero__slide.is-active')?.getAttribute('aria-label');const b=document.querySelector('.hero__nav button:last-child');if(!b)return{blocked:'next button missing'};b.click();await new Promise(r=>setTimeout(r,1400));return{before,after:document.querySelector('.hero__slide.is-active')?.getAttribute('aria-label'),focused:document.activeElement===b};})()`);
  report.interactions.faq=await json(cdp,`(async()=>{const bs=[...document.querySelectorAll('.acc__btn')];if(bs.length<2)return{blocked:'fewer than two FAQ buttons'};const initial=bs.map(b=>b.getAttribute('aria-expanded'));bs[0].focus();bs[0].click();await new Promise(r=>setTimeout(r,300));const afterFirst=bs.map(b=>b.getAttribute('aria-expanded'));bs[1].focus();bs[1].dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));bs[1].click();await new Promise(r=>setTimeout(r,300));return{count:bs.length,initial,afterFirst,afterSecond:bs.map(b=>b.getAttribute('aria-expanded')),focusedIndex:bs.indexOf(document.activeElement)};})()`);
  report.interactions.headerScroll=await json(cdp,`(async()=>{const h=document.querySelector('.site-header');const before={cls:h?.className,pos:h&&getComputedStyle(h).position,bg:h&&getComputedStyle(h).backgroundColor};scrollTo(0,900);await new Promise(r=>setTimeout(r,600));const after={cls:h?.className,pos:h&&getComputedStyle(h).position,bg:h&&getComputedStyle(h).backgroundColor};scrollTo(0,0);return{before,after};})()`);
  report.interactions.cardInventory=await json(cdp,`(()=>[...document.querySelectorAll('.forme-card')].slice(0,20).map(c=>({id:c.getAttribute('data-product-id'),title:c.querySelector('.s-product-card-content-title,.forme-card__title')?.textContent?.trim().slice(0,100),add:Boolean(c.querySelector('salla-add-product-button')),links:[...c.querySelectorAll('a[href]')].map(a=>({text:a.textContent.trim().slice(0,60),href:new URL(a.href).pathname})).slice(0,5),text:c.textContent.trim().replace(/\s+/g,' ').slice(0,180)})))()`);
  report.interactions.desktopScreenshot=await screenshot(cdp,'phase-b-ar-1440-after-interactions.png',false);

  await setViewport(cdp,390,844); loaded=cdp.waitFor('Page.loadEventFired'); await cdp.send('Page.navigate',{url:`${BASE}/ar`}); await loaded; await waitFor(cdp,`Boolean(document.querySelector('.site-header')&&window.salla)`); await sleep(1200);
  report.interactions.mobileNav=await json(cdp,`(async()=>{const b=[...document.querySelectorAll('button[aria-expanded]')].find(x=>/قائمة|menu/i.test(x.getAttribute('aria-label')||x.textContent));if(!b)return{blocked:'hamburger missing',buttons:[...document.querySelectorAll('button[aria-expanded]')].map(x=>x.getAttribute('aria-label'))};b.focus();b.click();await new Promise(r=>setTimeout(r,500));const open=b.getAttribute('aria-expanded');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(r=>setTimeout(r,400));return{open,afterEscape:b.getAttribute('aria-expanded'),focusReturned:document.activeElement===b};})()`);
  report.interactions.mobileScreenshot=await screenshot(cdp,'phase-b-ar-390-mobile.png',true);

  await setViewport(cdp,1440,1000); loaded=cdp.waitFor('Page.loadEventFired'); await cdp.send('Page.navigate',{url:'http://127.0.0.1:5173/__twilight/editor?path=%2Fdev-vgckq3fssfhjewwi%2Far'}); await loaded; await sleep(2500);
  report.editor=await json(cdp,`(()=>({url:location.origin+location.pathname+location.search,title:document.title,bodyText:document.body.innerText.replace(/\s+/g,' ').slice(0,3000),buttons:[...document.querySelectorAll('button')].filter(b=>getComputedStyle(b).display!=='none').map(b=>({text:b.textContent.trim().slice(0,100),aria:b.getAttribute('aria-label')})).slice(0,80),inputs:[...document.querySelectorAll('input,select,textarea')].map(x=>({tag:x.tagName.toLowerCase(),type:x.type||'',name:x.name||'',value:String(x.value||'').slice(0,80),label:x.getAttribute('aria-label')})).slice(0,100)}))()`);
  report.editor.screenshot=await screenshot(cdp,'theme-editor-baseline.png',false);

  const metrics=await cdp.send('Performance.getMetrics');
  report.performance=Object.fromEntries(metrics.metrics.filter(m=>['Documents','Frames','JSEventListeners','Nodes','LayoutCount','RecalcStyleCount','TaskDuration','ScriptDuration','JSHeapUsedSize','JSHeapTotalSize'].includes(m.name)).map(m=>[m.name,m.value]));
  const ax=await cdp.send('Accessibility.getFullAXTree');
  report.accessibility={nodes:ax.nodes.length,emptyNamedInteractive:ax.nodes.filter(n=>['button','link','textbox','combobox'].includes(n.role?.value)&&!n.name?.value).slice(0,50).map(n=>({role:n.role?.value,name:n.name?.value||'',ignored:n.ignored}))};

  await writeFile(path.join(OUT,'phase-b-results.json'),JSON.stringify(report,null,2));
  cdp.close();
  console.log(JSON.stringify({matrix:report.matrix.length,components:report.matrix.find(x=>x.lang?.startsWith('ar')&&x.width===1440)?.components,editorTitle:report.editor.title,output:path.join(OUT,'phase-b-results.json')},null,2));
}

run().catch((error)=>{console.error(error);process.exitCode=1;});
