// Records the remaining pop-ups: gallery photo viewer and removal request,
// partner website links, testimonial filter chips, contact form messages and the
// Interno video / notify form (nothing is submitted).
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const S = CAP + '/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const out = {};
const load = async r => { await page.goto('https://neighbrhub.com' + r, { waitUntil: 'networkidle' }); await page.waitForTimeout(1000); await page.getByRole('button', { name: 'Decline' }).click({ timeout: 1500 }).catch(() => {}); };
const added = async fn => {
  await page.evaluate(() => { window.__b = new Set([...document.body.children]); });
  await fn(); await page.waitForTimeout(900);
  return page.evaluate(() => [...document.body.children].filter(e => !window.__b.has(e)).map(e => e.outerHTML));
};
// Gallery.
await load('/community-engagement/ashbury-5k');
out.photo = await added(() => page.locator('figure > button').first().click());
await page.screenshot({ path: S + 'shots/ui/gallery-photo.png' });
out.photoButtons = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] button, [role=dialog] a')].map(b => (b.getAttribute('aria-label') || b.textContent).trim()));
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
out.removal = await added(() => page.getByRole('button', { name: 'Request removal' }).first().click());
await page.screenshot({ path: S + 'shots/ui/gallery-removal.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.getByRole('button', { name: 'Download' }).first().click()]);
out.download = dl ? dl.suggestedFilename() : 'no download event';
// Partners: Visit Website opens a new tab.
await load('/partners');
const n = await page.getByRole('button', { name: 'Visit Website' }).count();
out.partnerSites = [];
for (let k = 0; k < n; k++) {
  const [popup] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), page.getByRole('button', { name: 'Visit Website' }).nth(k).click()]);
  const name = await page.getByRole('button', { name: 'Visit Website' }).nth(k).evaluate(b => b.closest('.rounded-xl, [class*=card]')?.querySelector('h3, h2')?.textContent || '');
  out.partnerSites.push([name, popup ? popup.url() : null]);
  if (popup) await popup.close();
}
// Testimonials chips.
await load('/testimonials');
out.testimonialsBefore = await page.evaluate(() => document.querySelector('main')?.outerHTML || document.body.innerHTML.slice(0, 200));
await page.getByRole('button', { name: 'Community Jobs' }).click(); await page.waitForTimeout(500);
await page.getByRole('button', { name: 'Provider' }).click(); await page.waitForTimeout(500);
out.testimonialsAfter = await page.evaluate(() => document.querySelector('main')?.outerHTML || '');
// Contact form: empty submit, then a bad email (nothing is sent).
await load('/contact');
await page.getByRole('button', { name: 'Send Message' }).click(); await page.waitForTimeout(800);
out.contactEmpty = await page.evaluate(() => ({ toasts: document.querySelector('[aria-label^="Notifications"] ol')?.innerText, form: document.querySelector('main form')?.outerHTML }));
await page.screenshot({ path: S + 'shots/ui/contact-empty.png' });
// Interno.
await load('/interno/coming-soon');
out.internoVideo = await added(() => page.getByText('Watch how Interno works').first().click({ timeout: 5000 }).catch(e => console.log('video click', e.message.slice(0, 80))));
await page.screenshot({ path: S + 'shots/ui/interno-video.png' });
out.internoVideoState = await page.evaluate(() => [...document.querySelectorAll('video')].map(v => ({ src: v.currentSrc, paused: v.paused, controls: v.controls, cls: v.className, parent: v.parentElement.outerHTML.slice(0, 1500) })));
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
await load('/interno/coming-soon');
out.internoNotifyEmpty = await added(() => page.getByRole('button', { name: 'Notify me' }).click());
out.internoForm = await page.evaluate(() => document.querySelector('form')?.outerHTML);
out.internoToasts = await page.evaluate(() => document.querySelector('[aria-label^="Notifications"] ol')?.innerText || document.querySelector('section[aria-label^="Notifications"]')?.innerText);
await page.screenshot({ path: S + 'shots/ui/interno-notify-empty.png' });
fs.writeFileSync(S + 'misc-ui.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ photoButtons: out.photoButtons, download: out.download, partnerSites: out.partnerSites, contactToasts: out.contactEmpty.toasts, internoToasts: out.internoToasts, video: out.internoVideoState.map(v => [v.src.slice(-40), v.paused, v.controls]) }, null, 1));
await browser.close();
