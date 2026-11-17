// Records the job search page's pop-ups, list options and filtered states.
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const S = CAP + '/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = {};
const added = async fn => {
  await page.evaluate(() => { window.__b = new Set([...document.body.children]); });
  await fn(); await page.waitForTimeout(800);
  return page.evaluate(() => [...document.body.children].filter(e => !window.__b.has(e)).map(e => e.outerHTML));
};
const load = async (q = '') => { await page.goto('https://neighbrhub.com/search' + q, { waitUntil: 'networkidle' }); await page.waitForTimeout(1200); await page.getByRole('button', { name: 'Decline' }).click({ timeout: 1500 }).catch(() => {}); };
await load();
const main = () => page.evaluate(() => document.querySelector('main').outerHTML);
// Category picker.
out.category = await added(() => page.getByRole('button', { name: 'All Categories' }).click());
await page.screenshot({ path: S + 'shots/ui/search-category.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
for (const [k, name] of [['price', 'All Prices'], ['age', 'All Jobs'], ['sort', 'Most Recent']]) {
  out[k] = await added(() => page.getByRole('combobox').filter({ hasText: name }).first().click());
  await page.screenshot({ path: S + 'shots/ui/search-' + k + '.png' });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
}
// View toggle buttons next to "Page 1 of 1".
const toggles = page.locator('main .bg-muted\\/50.rounded-full button');
out.toggleCount = await toggles.count();
if (out.toggleCount > 1) { await toggles.nth(1).click(); await page.waitForTimeout(800); out.afterToggle = await main(); await page.screenshot({ path: S + 'shots/ui/search-toggle.png', fullPage: true }); await toggles.nth(0).click(); await page.waitForTimeout(500); }
// Details dialog of the first job.
out.details = await added(() => page.getByRole('button', { name: 'Details' }).first().click());
await page.screenshot({ path: S + 'shots/ui/search-details.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
// Clicking a card (not the button).
await page.locator('main h3.line-clamp-1').first().click(); await page.waitForTimeout(1200);
out.cardClick = page.url();
await load();
// Typing in search.
await page.getByPlaceholder('Search for jobs or services...').fill('flyer'); await page.waitForTimeout(1500);
out.searchFlyer = await main();
out.searchFlyerUrl = page.url();
await page.getByPlaceholder('Search for jobs or services...').fill('zzzzqq'); await page.waitForTimeout(1500);
out.searchNone = await main();
await page.screenshot({ path: S + 'shots/ui/search-none.png', fullPage: true });
// Category from the URL.
await load('?category=lawn-care');
out.catLawn = await main();
await page.screenshot({ path: S + 'shots/ui/search-cat-lawn.png', fullPage: true });
// Hide hazardous + one-time toggles.
await load();
await page.getByText('Hide Hazardous Jobs').click(); await page.waitForTimeout(1000);
out.hideHaz = await main();
await page.getByRole('button', { name: 'One-Time' }).click(); await page.waitForTimeout(1000);
out.oneTime = await main();
await page.screenshot({ path: S + 'shots/ui/search-filters.png', fullPage: true });
// Phone: the Filters button opens the filter panel.
await page.setViewportSize({ width: 390, height: 844 }); await load();
out.mobileMain = await main();
const fb = page.locator('main h3:has-text("Filters") + button, main button:has(svg.lucide-chevron-down)').first();
out.mobileFilters = await added(async () => { await page.locator('main').getByRole('button').filter({ has: page.locator('svg') }).first().click().catch(() => {}); });
out.mobileAfter = await main();
await page.screenshot({ path: S + 'shots/ui/search-mobile-filters.png', fullPage: true });
fs.writeFileSync(S + 'search-ui.json', JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => k + ': ' + (typeof v === 'string' ? v.length + ' ' + v.slice(0, 80) : JSON.stringify(v).length)).join('\n'));
await browser.close();
