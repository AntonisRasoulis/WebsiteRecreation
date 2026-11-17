// Usage: node buttons-all.mjs <routesFile> <out.json>
// For each route, clicks each distinct visible button (outside the shared header/footer)
// and records what happened: where it navigated, or that it opened a dialog/menu.
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const [routesFile, outFile] = process.argv.slice(2);
const routes = fs.readFileSync(routesFile, 'utf8').split('\n').filter(Boolean);
const browser = await chromium.launch();
const result = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
let i = 0;
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const load = async r => {
    await page.goto('https://neighbrhub.com' + r, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(700);
    const dec = page.getByRole('button', { name: 'Decline' });
    if (await dec.count()) await dec.first().click({ timeout: 1500 }).catch(() => {});
  };
  while (i < routes.length) {
    const r = routes[i++];
    if (result[r]) continue;
    const out = {};
    await load(r);
    const start = page.url();
    const list = await page.evaluate(() => [...document.querySelectorAll('button')].map((b, i) => {
      const skip = b.closest('header,footer,nav[aria-label="Mobile navigation"],[role=dialog]') || b.getAttribute('aria-expanded') !== null || b.getAttribute('role') === 'tab' || b.getAttribute('role') === 'combobox' || /slide|Previous|Next|Open help chat|Send Feedback|Decline|Accept All|cookie/i.test(b.getAttribute('aria-label') || b.innerText || '');
      const r = b.getBoundingClientRect();
      return { i, skip: !!skip, vis: r.width > 0 && r.height > 0, label: (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60) };
    }));
    for (const { i: idx, skip, vis, label } of list) {
      if (skip || !vis || !label || out[label]) continue;
      if (page.url() !== start) await load(r);
      const btn = page.locator('button').nth(idx);
      const nowLabel = ((await btn.innerText().catch(() => '')) || (await btn.getAttribute('aria-label').catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (nowLabel !== label) { await load(r); }
      await btn.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
      await btn.click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(900);
      const url = page.url();
      const st = await page.evaluate(() => ({ dialog: !!document.querySelector('[role=dialog],[role=alertdialog]'), menu: !!document.querySelector('[role=menu],[role=listbox]') }));
      out[label] = url !== start ? 'NAV ' + url.replace('https://neighbrhub.com', '') : st.dialog ? 'DIALOG' : st.menu ? 'MENU' : '-';
      if (url !== start || st.dialog || st.menu) await load(r);
    }
    result[r] = out;
    fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
    console.log('done', r, Object.keys(out).length);
  }
  await ctx.close();
}
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
