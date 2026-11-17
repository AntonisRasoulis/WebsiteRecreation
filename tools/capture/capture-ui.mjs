// Records the markup of the site-wide pop-ups (menus, chat, feedback, cookie banner,
// toasts) and where they sit relative to the button that opens them.
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const out = CAP + '/ui.json';
const shots = CAP + '/shots/ui/';
const browser = await chromium.launch();
const ui = {};
async function open(w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('https://neighbrhub.com/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  return page;
}
const rootDiff = page => page.evaluate(() => {
  // Everything that is a direct child of <body> or #root and was added after the snapshot.
  const before = new Set(window.__before || []);
  return [...document.body.children, ...document.getElementById('root').children].filter(e => !before.has(e)).map(e => e.outerHTML);
});
const mark = page => page.evaluate(() => { window.__before = [...document.body.children, ...document.getElementById('root').children]; });
const rect = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);

// Desktop.
let page = await open(1440, 900);
ui.cookieBanner = await page.evaluate(() => { const t = [...document.querySelectorAll('div,section,aside')].filter(e => e.innerText && e.innerText.startsWith('We use cookies') ); const el = t[t.length - 1]; let c = el; while (c && getComputedStyle(c).position !== 'fixed') c = c.parentElement; return (c || el).outerHTML; });
await page.getByRole('button', { name: 'Decline' }).click().catch(() => {});
await page.waitForTimeout(500);
for (const [key, name] of [['menuKnowMore', 'Know More'], ['menuJobs', 'Jobs']]) {
  await mark(page);
  const trig = page.getByRole('button', { name, exact: true }).first();
  await trig.click(); await page.waitForTimeout(700);
  const tb = await trig.boundingBox();
  ui[key] = { html: await rootDiff(page), trigger: tb, menu: await rect(page, '[role=menu]'), triggerOpenClass: await trig.getAttribute('class') };
  await page.screenshot({ path: shots + key + '.png' });
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
}
// Theme toggle: the sun icon and label in dark mode.
await page.getByRole('button', { name: 'Switch to dark mode' }).first().click(); await page.waitForTimeout(500);
ui.themeDark = await page.evaluate(() => [...document.querySelectorAll('header button[aria-label*="mode"]')].map(b => b.outerHTML));
await page.getByRole('button', { name: /Switch to light mode/ }).first().click().catch(() => {}); await page.waitForTimeout(500);
ui.themeLight = await page.evaluate(() => [...document.querySelectorAll('header button[aria-label*="mode"]')].map(b => b.outerHTML));
// Feedback dialog.
await mark(page);
await page.getByRole('button', { name: 'Send Feedback' }).click(); await page.waitForTimeout(800);
ui.feedback = await rootDiff(page);
await page.screenshot({ path: shots + 'feedback.png' });
// Its "Feedback Type" select, opened.
await mark(page);
const sel = page.locator('[role=dialog] [role=combobox]').first();
if (await sel.count()) { await sel.click(); await page.waitForTimeout(500); ui.feedbackSelect = await rootDiff(page); await page.screenshot({ path: shots + 'feedback-select.png' }); await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
// Submit empty to see the validation it shows.
await page.locator('[role=dialog] button[type=submit]').click().catch(() => {}); await page.waitForTimeout(800);
ui.feedbackInvalid = await page.evaluate(() => document.querySelector('[role=dialog]').outerHTML);
await page.screenshot({ path: shots + 'feedback-invalid.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(500);
// Help chat (on a fresh page).
await page.close();
page = await open(1440, 900);
await page.getByRole('button', { name: 'Decline' }).click().catch(() => {});
await page.waitForTimeout(400);
await mark(page);
await page.getByRole('button', { name: 'Open help chat' }).click(); await page.waitForTimeout(900);
ui.chat = await rootDiff(page);
ui.chatButtonOpen = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => /chat/i.test(b.getAttribute('aria-label') || '')).map(b => b.outerHTML));
// Ask one question to see how answers are shown.
const input = page.getByPlaceholder(/Type your question/);
await input.fill('What is NeighbrHub?');
await input.press('Enter');
await page.waitForTimeout(300);
ui.chatThinking = await page.evaluate(() => [...document.querySelectorAll('*')].find(e => e.innerText && e.innerText.startsWith('NeighbrHub Help') && getComputedStyle(e).position === 'fixed')?.outerHTML || '');
await page.screenshot({ path: shots + 'chat-thinking.png' });
await page.waitForTimeout(9000);
ui.chatAnswered = await page.evaluate(() => [...document.querySelectorAll('*')].find(e => e.innerText && e.innerText.startsWith('NeighbrHub Help') && getComputedStyle(e).position === 'fixed')?.outerHTML || '');
await page.screenshot({ path: shots + 'chat-answered.png' });
await page.close();

// Empty newsletter subscribe (sends nothing: we only want the message it shows).
page = await open(1440, 900);
await page.getByRole('button', { name: 'Decline' }).click().catch(() => {});
await mark(page);
await page.getByRole('button', { name: 'Subscribe' }).click(); await page.waitForTimeout(700);
ui.subscribeEmpty = { added: await rootDiff(page), toasts: await page.evaluate(() => [...document.querySelectorAll('[aria-label^="Notifications"]')].map(e => e.outerHTML)) };
await page.screenshot({ path: shots + 'subscribe-empty.png' });
await page.close();

// Phone.
page = await open(390, 844);
await page.getByRole('button', { name: 'Decline' }).click().catch(() => {});
await page.waitForTimeout(400);
await mark(page);
await page.locator('nav[aria-label="Mobile navigation"] button[aria-label=Jobs]').click(); await page.waitForTimeout(700);
ui.menuJobsMobile = { html: await rootDiff(page), menu: await rect(page, '[role=menu]') };
await page.screenshot({ path: shots + 'menu-jobs-mobile.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
await mark(page);
await page.getByRole('button', { name: 'Open help chat' }).click(); await page.waitForTimeout(900);
ui.chatMobile = await rootDiff(page);
await page.screenshot({ path: shots + 'chat-mobile.png' });
await page.close();
fs.writeFileSync(out, JSON.stringify(ui, null, 1));
console.log(Object.keys(ui).map(k => k + ':' + JSON.stringify(ui[k]).length).join('\n'));
await browser.close();
