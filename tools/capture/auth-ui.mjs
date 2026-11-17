// Records the sign-in page's pop-ups and states (nothing is submitted).
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const S = CAP + '/';
const browser = await chromium.launch();
const out = {};
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const added = async fn => {
  await page.evaluate(() => { window.__b = new Set([...document.body.children]); });
  await fn(); await page.waitForTimeout(800);
  return page.evaluate(() => [...document.body.children].filter(e => !window.__b.has(e)).map(e => e.outerHTML));
};
await page.goto('https://neighbrhub.com/auth', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
await page.getByRole('button', { name: 'Decline' }).click().catch(() => {});
out.forgot = await added(() => page.getByRole('button', { name: 'Forgot password?' }).click());
await page.screenshot({ path: S + 'shots/ui/auth-forgot.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
out.resend = await added(() => page.getByRole('button', { name: 'Resend it here' }).click());
await page.screenshot({ path: S + 'shots/ui/auth-resend.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Show password' }).first().click(); await page.waitForTimeout(300);
out.showPassword = await page.evaluate(() => document.querySelector('#signin-password').parentElement.outerHTML);
// Empty "email me a link" (shows a toast, sends nothing).
out.magicEmpty = await added(() => page.getByRole('button', { name: 'Email me a sign-in link' }).click());
out.toastsAfterMagic = await page.evaluate(() => document.querySelector('[aria-label^="Notifications"] ol')?.innerHTML || '');
await page.screenshot({ path: S + 'shots/ui/auth-magic-empty.png' });
// Sign up tab.
await page.getByRole('tab', { name: 'Sign Up' }).click(); await page.waitForTimeout(800);
out.signupStart = await page.evaluate(() => document.querySelector('[role=tabpanel][data-state=active]').outerHTML);
out.dob = await added(() => page.locator('#signup-dob').click());
await page.screenshot({ path: S + 'shots/ui/auth-dob.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
await page.locator('#address_line_1').fill('400 S Eagle St, Naperville');
await page.waitForTimeout(2500);
out.address = await page.evaluate(() => document.querySelector('#address_line_1').closest('.space-y-2, div').parentElement.outerHTML);
await page.screenshot({ path: S + 'shots/ui/auth-address.png' });
await page.locator('#terms').click(); await page.waitForTimeout(300);
out.createDisabledAfterTerms = await page.evaluate(() => document.querySelector('[role=tabpanel][data-state=active] button[type=submit]').disabled);
out.signupAfterTerms = await page.evaluate(() => document.querySelector('[role=tabpanel][data-state=active]').outerHTML);
await page.screenshot({ path: S + 'shots/ui/auth-signup-terms.png', fullPage: true });
fs.writeFileSync(S + 'auth-ui.json', JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([k, v]) => k + ': ' + (typeof v === 'string' ? v.length : JSON.stringify(v).length)).join('\n'));
await browser.close();
