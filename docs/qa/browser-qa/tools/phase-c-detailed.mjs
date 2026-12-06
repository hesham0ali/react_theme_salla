import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PORT = Number(process.env.FORME_CDP_PORT || 9226);
const BASE = process.env.FORME_BASE_URL || 'http://127.0.0.1:5173/dev-vgckq3fssfhjewwi';
const OUT = path.resolve('docs/qa/browser-qa/evidence/phase-c-hero-category-arrivals');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class CDP {
  constructor(url) { this.url = url; this.id = 0; this.pending = new Map(); this.listeners = new Map(); }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', ({ data }) => {
      const message = JSON.parse(String(data));
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        message.error ? pending.reject(new Error(message.error.message)) : pending.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) || []) listener(message.params);
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, listener) {
    const set = this.listeners.get(method) || new Set();
    set.add(listener); this.listeners.set(method, set);
  }
  wait(method, timeout = 30000) {
    return new Promise((resolve, reject) => {
      const listener = (params) => { clearTimeout(timer); this.listeners.get(method)?.delete(listener); resolve(params); };
      const timer = setTimeout(() => { this.listeners.get(method)?.delete(listener); reject(new Error(`Timeout ${method}`)); }, timeout);
      const set = this.listeners.get(method) || new Set(); set.add(listener); this.listeners.set(method, set);
    });
  }
}

async function makePage() {
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = new CDP(target.webSocketDebuggerUrl); await cdp.open();
  await Promise.all([cdp.send('Page.enable'), cdp.send('Runtime.enable'), cdp.send('Network.enable')]);
  return cdp;
}
async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}
async function json(cdp, expression) { return JSON.parse(await evaluate(cdp, `JSON.stringify(${expression})`)); }
async function viewport(cdp, width, height = width < 500 ? 844 : 1000) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, screenWidth: width, screenHeight: height, deviceScaleFactor: 1, mobile: width < 500 });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: width < 500 });
}
async function navigate(cdp, url) {
  const loaded = cdp.wait('Page.loadEventFired'); await cdp.send('Page.navigate', { url }); await loaded; await sleep(1400);
}
async function scrollAll(cdp) {
  await evaluate(cdp, `(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0);await new Promise(r=>setTimeout(r,500));return true})()`);
}
async function screenshot(cdp, name, selector) {
  const clip = await json(cdp, `(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return{x:Math.max(0,r.left+scrollX-12),y:Math.max(0,r.top+scrollY-12),width:Math.min(document.documentElement.scrollWidth,r.right+scrollX+12)-Math.max(0,r.left+scrollX-12),height:r.height+24,scale:1}})()`);
  if (!clip) return null; await sleep(250);
  const image = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true, clip });
  const file = path.join(OUT, name); await writeFile(file, Buffer.from(image.data, 'base64')); return path.relative(process.cwd(), file);
}

const auditExpression = `(()=>{
  const box=(e)=>{if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{x:r.x,y:r.y,w:r.width,h:r.height,display:s.display,grid:s.gridTemplateColumns,overflowX:s.overflowX,scrollSnapType:s.scrollSnapType,direction:s.direction}};
  const hero=document.querySelector('.forme-hero'), active=document.querySelector('.hero__slide.is-active'), sbc=document.querySelector('.forme-sbc__grid'), rail=document.querySelector('.forme-na .scroll-carousel__track'), thumb=document.querySelector('.forme-na .scroll-carousel__progress-thumb');
  return {
    lang:document.documentElement.lang,dir:document.documentElement.dir,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
    hero: hero&&{classes:hero.className,box:box(hero),label:hero.getAttribute('aria-label'),slides:document.querySelectorAll('.hero__slide').length,active:active?.getAttribute('aria-label'),hidden:[...document.querySelectorAll('.hero__slide')].map(x=>x.getAttribute('aria-hidden')),count:document.querySelector('.hero__count')?.innerText.trim(),tabs:[...document.querySelectorAll('.hero__bar')].map(x=>({selected:x.getAttribute('aria-selected'),label:x.getAttribute('aria-label')})),buttons:[...document.querySelectorAll('.hero__nav button')].map(x=>x.getAttribute('aria-label')),dur:getComputedStyle(hero).getPropertyValue('--hero-dur').trim(),transition:getComputedStyle(hero).getPropertyValue('--hero-transition-dur').trim(),ctas:[...active?.querySelectorAll('.btn')||[]].map(x=>({text:x.innerText.trim(),href:x.getAttribute('href')})),overlay:Boolean(active?.querySelector('.hero__overlay')),image:active?.querySelector('.hero__img')&&{loading:active.querySelector('.hero__img').loading,priority:active.querySelector('.hero__img').fetchPriority,alt:active.querySelector('.hero__img').alt}},
    header:{classes:document.querySelector('.site-header')?.className,position:getComputedStyle(document.querySelector('.site-header')).position,bg:getComputedStyle(document.querySelector('.site-header')).backgroundColor},
    category:sbc&&{box:box(sbc),count:sbc.children.length,cards:[...sbc.children].map(x=>box(x)),links:[...sbc.querySelectorAll('a')].map(x=>({href:x.getAttribute('href'),name:x.querySelector('.forme-sbc__name')?.innerText.trim()})),snap:[...sbc.children].map(x=>getComputedStyle(x).scrollSnapAlign)},
    arrivals:rail&&{box:box(rail),children:rail.children.length,clientWidth:rail.clientWidth,scrollWidth:rail.scrollWidth,scrollLeft:rail.scrollLeft,count:document.querySelector('.forme-na .scroll-carousel__count')?.innerText.trim(),buttons:[...document.querySelectorAll('.forme-na .scroll-carousel__nav button')].map(x=>({label:x.getAttribute('aria-label'),disabled:x.disabled})),progress:thumb&&{visible:thumb.style.getPropertyValue('--sc-visible'),position:thumb.style.getPropertyValue('--sc-progress'),width:getComputedStyle(thumb).width,transform:getComputedStyle(thumb).transform},dots:document.querySelectorAll('.forme-na .carousel-dots button').length}
  };
})()`;

async function run() {
  await mkdir(OUT, { recursive: true });
  const cdp = await makePage(); const consoleIssues = [], networkFailures = [];
  cdp.on('Runtime.consoleAPICalled', (p) => { if (['warning','error'].includes(p.type)) consoleIssues.push({ type:p.type, text:p.args.map(a=>a.value??a.description??'').join(' ').slice(0,700) }); });
  cdp.on('Network.loadingFailed', (p) => { if (!p.canceled) networkFailures.push({ error:p.errorText, type:p.type }); });
  const report = { generatedAt:new Date().toISOString(), matrix:[], interactions:{}, headerTransition:{}, reducedMotion:{}, consoleIssues, networkFailures };
  for (const lang of ['ar','en']) for (const width of [320,390,768,1024,1440,1920]) {
    await viewport(cdp,width); await navigate(cdp,`${BASE}/${lang}`); await scrollAll(cdp); report.matrix.push(await json(cdp,auditExpression));
  }
  await viewport(cdp,1440); await navigate(cdp,`${BASE}/ar`); await scrollAll(cdp);
  report.interactions.before = await json(cdp,auditExpression);
  await evaluate(cdp,`document.querySelectorAll('.hero__nav button')[1]?.click()`); await sleep(500);
  report.interactions.heroAfterNext = await json(cdp,`(()=>({active:document.querySelector('.hero__slide.is-active')?.getAttribute('aria-label'),count:document.querySelector('.hero__count')?.innerText.trim(),selected:[...document.querySelectorAll('.hero__bar')].map(x=>x.getAttribute('aria-selected'))}))()`);
  await evaluate(cdp,`document.querySelectorAll('.hero__bar')[0]?.click()`); await sleep(300);
  await evaluate(cdp,`document.querySelector('.forme-na .scroll-carousel__nav button:not(:disabled):last-child')?.click()`); await sleep(900);
  report.interactions.arrivalsAfterNext = await json(cdp,`(()=>{const rail=document.querySelector('.forme-na .scroll-carousel__track'),thumb=document.querySelector('.forme-na .scroll-carousel__progress-thumb');return{scrollLeft:rail?.scrollLeft,count:document.querySelector('.forme-na .scroll-carousel__count')?.innerText.trim(),buttons:[...document.querySelectorAll('.forme-na .scroll-carousel__nav button')].map(x=>x.disabled),progress:thumb&&{visible:thumb.style.getPropertyValue('--sc-visible'),position:thumb.style.getPropertyValue('--sc-progress'),width:getComputedStyle(thumb).width,transform:getComputedStyle(thumb).transform}}})()`);
  report.interactions.heroScreenshot = await screenshot(cdp,'hero-ar-1440.png','.forme-hero');
  report.interactions.categoryScreenshot = await screenshot(cdp,'category-ar-1440.png','.forme-sbc');
  report.interactions.arrivalsScreenshot = await screenshot(cdp,'arrivals-ar-1440.png','.forme-na');
  await evaluate(cdp,`scrollTo(0,0)`); await sleep(300); report.headerTransition.top = await json(cdp,`(()=>{const e=document.querySelector('.site-header'),s=getComputedStyle(e);return{class:e.className,position:s.position,bg:s.backgroundColor,rect:e.getBoundingClientRect().toJSON()}})()`);
  await evaluate(cdp,`scrollTo(0,900)`); await sleep(600); report.headerTransition.scrolled = await json(cdp,`(()=>{const e=document.querySelector('.site-header'),s=getComputedStyle(e);return{class:e.className,position:s.position,bg:s.backgroundColor,rect:e.getBoundingClientRect().toJSON()}})()`);
  await evaluate(cdp,`scrollTo(0,0)`); await sleep(600); report.headerTransition.returned = await json(cdp,`(()=>{const e=document.querySelector('.site-header'),s=getComputedStyle(e);return{class:e.className,position:s.position,bg:s.backgroundColor,rect:e.getBoundingClientRect().toJSON()}})()`);
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await navigate(cdp,`${BASE}/ar`); await sleep(3500);
  report.reducedMotion = await json(cdp,`(()=>({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,heroClass:document.querySelector('.forme-hero')?.className,active:document.querySelector('.hero__slide.is-active')?.getAttribute('aria-label'),imageAnimations:[...document.querySelectorAll('.hero__img')].map(x=>getComputedStyle(x).animationName),transitions:[...document.querySelectorAll('.hero__slide')].map(x=>getComputedStyle(x).transitionDuration)}))()`);
  await writeFile(path.join(OUT,'phase-c-detailed-results.json'),JSON.stringify(report,null,2));
  cdp.ws.close(); console.log(JSON.stringify({matrix:report.matrix.map(x=>({lang:x.lang,width:x.width,hero:x.hero,category:x.category,arrivals:x.arrivals,scrollWidth:x.scrollWidth})),interactions:report.interactions,headerTransition:report.headerTransition,reducedMotion:report.reducedMotion,consoleCount:consoleIssues.length,networkFailures},null,2));
}
run().catch((error)=>{console.error(error);process.exitCode=1});
