// Records the new first step of sign-up ("How will you use NeighbrHub?") and what
// each choice shows next (nothing is submitted).
import { chromium } from 'playwright';
import fs from 'fs';
const S = (process.env.CAPTURE_DIR || '.') + '/'; // where captures are saved
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { paths: {} };
const panel = () => page.evaluate(() => document.querySelector('[role=tabpanel][data-state=active]').outerHTML);
const load = async () => { await page.goto('https://neighbrhub.com/auth?tab=signup', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000); await page.getByRole('button', { name: 'Decline' }).click({ timeout: 1500 }).catch(() => {}); };
await load();
out.start = await panel();
out.choiceButtons = await page.evaluate(() => [...document.querySelectorAll('[role=tabpanel][data-state=active] button, [role=tabpanel][data-state=active] a')].map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)));
console.log(out.choiceButtons);
const choices = ['person', 'volunteer', 'organization'];
for (let k = 0; k < choices.length; k++) {
  const c = choices[k];
  await load();
  await page.locator('[role=tabpanel][data-state=active] button').nth(k).click(); await page.waitForTimeout(900);
  out.paths[c] = { url: page.url(), panel: await panel() };
  const name = c.replace(/[^a-z]+/gi, '-').slice(0, 30);
  await page.screenshot({ path: S + 'shots/signup-' + name + '.png', fullPage: true });
  // A "back" / "change" link in the next step.
  out.paths[c].buttons = await page.evaluate(() => [...document.querySelectorAll('[role=tabpanel][data-state=active] button')].map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)));
  console.log(c, '->', page.url().replace('https://neighbrhub.com', ''), out.paths[c].buttons.slice(0, 12));
}
// Does clicking a card (not the "Continue" link) also pick it?
await load();
const card = page.locator('[role=tabpanel][data-state=active] button').first();
out.firstButton = await card.evaluate(b => b.outerHTML.slice(0, 600));
fs.writeFileSync(S + 'signup-flow.json', JSON.stringify(out, null, 1));
await browser.close();
