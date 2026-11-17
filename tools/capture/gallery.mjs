// Saves the event photo galleries: the links expire after 10 minutes, so each
// page is opened fresh and its photos are downloaded straight away.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const S = CAP + '/';
const routes = ['/community-engagement', '/community-engagement/ashbury-5k', '/community-engagement/aurora-farmers-market', '/community-engagement/cavalcade-of-planes', '/community-engagement/labor-day-parade', '/community-engagement/naperville-childrens-business-fair'];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const saved = {};
for (const r of routes) {
  await page.goto('https://neighbrhub.com' + r, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  let H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 500) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
  const urls = await page.evaluate(() => [...new Set([...document.querySelectorAll('img')].map(i => i.src).filter(s => s.includes('community-media')))]);
  let n = 0;
  for (const u of urls) {
    const base = u.split('?')[0];
    if (saved[base]) continue;
    const m = base.match(/community-media\/([^/]+)\/(.+)$/);
    let name = m[2].replace(/--?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/, '');
    const local = `img/community-media/${m[1]}/${name}`;
    fs.mkdirSync(path.dirname(S + 'assetdl/' + local), { recursive: true });
    const code = execFileSync('curl', ['-sS', '-L', '-o', S + 'assetdl/' + local, '-w', '%{http_code}', u]).toString();
    if (code !== '200') { console.log('FAIL', code, base.slice(-60)); continue; }
    saved[base] = local; n++;
  }
  console.log(r, 'photos', urls.length, 'saved', n);
}
fs.writeFileSync(S + 'gallery-map.json', JSON.stringify(saved, null, 1));
await browser.close();
