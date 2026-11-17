// Usage: node crawl2.mjs <routesFile> <outDir> [concurrency]
// Like crawl.mjs, but before saving it opens every collapsed part of the page
// (accordion answers, tab panels) one by one and copies their content back in,
// still closed, so the saved page has everything the visitor could reveal.
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const [routesFile, outDir, conc = '4'] = process.argv.slice(2);
const routes = fs.readFileSync(routesFile, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
fs.mkdirSync(outDir, { recursive: true });
const slug = r => (r === '/' ? 'home' : r.replace(/^\//, '').replace(/[\/?=&#]+/g, '__'));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
let i = 0;
async function expandAll(page) {
  return page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const store = {}; let n = 0;
    const isChrome = b => b.closest('header,footer,[role=dialog],[aria-label="Mobile navigation"]');
    // Accordions and other collapsibles.
    // Radix only sets aria-controls while open, so find the content by the
    // region that names this button with aria-labelledby (or by aria-controls).
    const trig = [...document.querySelectorAll('button[aria-expanded="false"]')]
      .filter(b => !isChrome(b) && !b.getAttribute('aria-haspopup') && b.getAttribute('role') !== 'combobox' && b.getAttribute('role') !== 'tab');
    const target = b => (b.getAttribute('aria-controls') && document.getElementById(b.getAttribute('aria-controls'))) || (b.id && document.querySelector(`[aria-labelledby="${CSS.escape(b.id)}"]`));
    for (const b of trig) {
      b.scrollIntoView({ block: 'center' }); b.click(); await sleep(320);
      const el = target(b);
      if (el && el.id && el.innerHTML.trim()) { store[el.id] = el.innerHTML; n++; }
      if (b.getAttribute('aria-expanded') === 'true') { b.click(); await sleep(260); }
    }
    // Tabs: visit every tab, then go back to the one that was selected.
    const lists = [...document.querySelectorAll('[role=tablist]')].filter(l => !isChrome(l));
    for (const l of lists) {
      const tabs = [...l.querySelectorAll('[role=tab]')];
      const orig = tabs.find(t => t.getAttribute('aria-selected') === 'true');
      for (const t of tabs) {
        t.scrollIntoView({ block: 'center' });
        t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); t.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); t.click(); await sleep(350);
        const id = t.getAttribute('aria-controls'); const el = id && document.getElementById(id);
        if (el && el.innerHTML.trim()) { store[id] = el.innerHTML; n++; }
      }
      if (orig) { orig.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); orig.click(); await sleep(350); }
    }
    for (const [id, html] of Object.entries(store)) { const el = document.getElementById(id); if (el && !el.innerHTML.trim()) el.innerHTML = html; }
    window.scrollTo(0, 0);
    return n;
  });
}
async function worker() {
  while (i < routes.length) {
    const r = routes[i++];
    const s = slug(r);
    if (fs.existsSync(`${outDir}/${s}.json`)) continue;
    const page = await ctx.newPage();
    const res = new Set();
    page.on('response', x => { const t = x.request().resourceType(); if (['stylesheet', 'image', 'font', 'media'].includes(t)) res.add(t + ' ' + x.url()); });
    try {
      await page.goto('https://neighbrhub.com' + r, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
      await page.waitForTimeout(1200);
      const dec = page.getByRole('button', { name: 'Decline' });
      if (await dec.count()) await dec.first().click({ timeout: 2000 }).catch(() => {});
      let H = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H && y < 40000; y += 400) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(70); H = await page.evaluate(() => document.documentElement.scrollHeight); }
      await page.waitForTimeout(1000);
      const expanded = await expandAll(page);
      await page.waitForTimeout(600);
      const meta = await page.evaluate(() => ({
        title: document.title,
        description: document.querySelector('meta[name=description]')?.content || '',
        canonical: document.querySelector('link[rel=canonical]')?.href || '',
        robots: document.querySelector('meta[name=robots]')?.content || '',
        url: location.href,
        height: document.documentElement.scrollHeight,
        links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))],
        ldjson: [...document.querySelectorAll('head script[type="application/ld+json"]')].map(s => s.textContent),
      }));
      meta.route = r; meta.resources = [...res]; meta.expanded = expanded;
      fs.writeFileSync(`${outDir}/${s}.html`, await page.evaluate(() => document.body.outerHTML));
      fs.writeFileSync(`${outDir}/${s}.json`, JSON.stringify(meta, null, 1));
      console.log('ok', r, '->', meta.url.replace('https://neighbrhub.com', ''), 'expanded', expanded);
    } catch (e) { console.log('ERR', r, e.message); }
    await page.close();
  }
}
await Promise.all(Array.from({ length: +conc }, worker));
await browser.close();
