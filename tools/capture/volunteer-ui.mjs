// Records the Volunteer Opportunities page's Filters panel and search behaviour.
import { chromium } from 'playwright';
import fs from 'fs';
const S = (process.env.CAPTURE_DIR || '.') + '/'; // where captures are saved
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://neighbrhub.com/volunteer', { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
await page.getByRole('button', { name: 'Decline' }).click({ timeout: 1500 }).catch(() => {});
const out = {};
const main = () => page.evaluate(() => document.querySelector('main')?.outerHTML || document.querySelector('#root').innerHTML);
out.before = await main();
await page.evaluate(() => { window.__b = new Set([...document.body.children]); });
await page.getByRole('button', { name: 'Filters' }).click(); await page.waitForTimeout(800);
out.after = await main();
out.added = await page.evaluate(() => [...document.body.children].filter(e => !window.__b.has(e)).map(e => e.outerHTML));
await page.screenshot({ path: S + 'shots/volunteer-filters.png', fullPage: true });
// Any selects inside the filters: record their options.
out.selects = [];
const combos = page.locator('main [role=combobox]');
for (let k = 0; k < await combos.count(); k++) {
  const label = (await combos.nth(k).innerText()).trim();
  await combos.nth(k).click(); await page.waitForTimeout(500);
  out.selects.push({ label, options: await page.evaluate(() => [...document.querySelectorAll('[role=option]')].map(o => o.textContent.trim())) });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
}
await page.getByPlaceholder(/Search opportunities/).fill('park'); await page.waitForTimeout(1200);
out.searched = await main();
fs.writeFileSync(S + 'volunteer-ui.json', JSON.stringify(out, null, 1));
console.log('added', out.added.length, 'selects', JSON.stringify(out.selects), 'changed', out.before.length, out.after.length, out.searched.length);
await browser.close();
