// Usage: node batch-compare.mjs <routesFile> <outDir> [width] [height] [concurrency]
// For each route: screenshot the real page and the local copy the same way, then
// record height, % of pixels that differ, and any script errors on the copy.
import { chromium } from 'playwright';
import fs from 'fs';
import { execFileSync } from 'child_process';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const [routesFile, outDir, w = '1440', h = '900', conc = '3'] = process.argv.slice(2);
const routes = fs.readFileSync(routesFile, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
fs.mkdirSync(outDir, { recursive: true });
const slug = r => (r === '/' ? 'home' : r.replace(/^\//, '').replace(/[\/?=&#]+/g, '__'));
const localUrl = r => { const [p, q] = r.split('?'); const f = p === '/' ? 'index.html' : p.replace(/^\//, '').replace(/\/$/, '') + '/index.html'; return 'file://' + REPO + '/' + f + (q ? '?' + q : ''); };
const browser = await chromium.launch();
async function shoot(url, file, isLocal) {
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'no-preference' });
  if (isLocal) await ctx.addInitScript(() => { try { localStorage.setItem('nh-cookie-consent', 'declined'); } catch (e) {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|google\.com|ERR_/.test(m.text())) errors.push('console: ' + m.text().slice(0, 160)); });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errors.push('goto ' + e.message.slice(0, 100)));
  await page.waitForTimeout(1000);
  if (!isLocal) await page.getByRole('button', { name: 'Decline' }).click({ timeout: 1500 }).catch(() => {});
  let H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H && y < 30000; y += 450) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(50); }
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;caret-color:transparent!important}' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: file, fullPage: true }).catch(e => errors.push('shot ' + e.message.slice(0, 80)));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const title = await page.title();
  await ctx.close();
  return { errors, height, title };
}
const results = fs.existsSync(outDir + '/results.json') ? JSON.parse(fs.readFileSync(outDir + '/results.json', 'utf8')) : {};
let i = 0;
async function worker() {
  while (i < routes.length) {
    const r = routes[i++];
    if (results[r]) continue;
    const s = slug(r);
    try {
      const real = await shoot('https://neighbrhub.com' + r, `${outDir}/${s}-real.png`, false);
      const local = await shoot(localUrl(r), `${outDir}/${s}-local.png`, true);
      const py = `
from PIL import Image, ImageChops
a=Image.open('${outDir}/${s}-real.png').convert('RGB'); b=Image.open('${outDir}/${s}-local.png').convert('RGB')
W=max(a.width,b.width); H=max(a.height,b.height)
A=Image.new('RGB',(W,H),'white'); A.paste(a,(0,0)); B=Image.new('RGB',(W,H),'white'); B.paste(b,(0,0))
d=ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>40 else 0)
print('%.2f' % (100*d.histogram()[255]/(W*H)))
t=Image.new('RGB',(W*2+20,H),'white'); t.paste(A,(0,0)); t.paste(B,(W+20,0))
sc=600/t.width; t=t.resize((600,max(1,int(H*sc)))); t.save('${outDir}/${s}-side.png')
`;
      const diff = parseFloat(execFileSync('python3', ['-c', py]).toString().trim());
      results[r] = { diff, realH: real.height, localH: local.height, realTitle: real.title, localTitle: local.title, errors: local.errors };
      console.log(r, 'diff', diff + '%', 'h', real.height, local.height, local.errors.length ? 'ERR ' + local.errors[0] : '');
    } catch (e) { console.log('FAIL', r, e.message.slice(0, 120)); }
    fs.writeFileSync(outDir + '/results.json', JSON.stringify(results, null, 1));
  }
}
await Promise.all(Array.from({ length: +conc }, worker));
await browser.close();
