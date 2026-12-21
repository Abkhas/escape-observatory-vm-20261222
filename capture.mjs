// capture.mjs — maker's screenshots + a real-input playtest, headless.
// Serves game/ locally, stages each shot state, then drives one full win
// (clicks + keys only) and a file:// load, asserting zero page errors.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');
import http from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');
mkdirSync(join(here, 'screenshots'), { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = join(gameDir, u === '/' ? 'index.html' : u);
  if (!existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(p)] || 'text/plain' });
  createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

let failures = 0;
const shots = ['cover', 'dial', 'rim', 'escape'];
for (let i = 0; i < shots.length; i++) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/?shot=${shots[i]}`);
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(here, 'screenshots', `0${i + 1}-${shots[i]}.jpg`), type: 'jpeg', quality: 86 });
  console.log('shot', shots[i], 'errors', errs.length, errs);
  if (errs.length) failures++;
  await page.close();
}

// Real-input playtest: click SIGNAL HER card, click keypad 4-3-1, Enter,
// arrows to dial 7, S match, then crank/signal 5-2-8, crank, door click.
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForTimeout(500);
const state = () => page.evaluate(() => {
  const g = window.__observatory.game;
  return { stage: g.stage, lamp: g.lamp, cabinet: g.cabinetOpen, dial: g.dial,
           rimSent: g.rimSent, outside: g.hasOutsideKey, grade: g.grade, alarms: g.alarms };
});
await page.mouse.click(180, 560);            // SIGNAL HER card
console.log('after signal-her click', await state());
// keypad grid: x130 y370 cell30 gap5 -> digit centers
const digitXY = { 4: [145, 420], 3: [215, 385], 1: [145, 385] };
for (const d of [4, 3, 1]) await page.mouse.click(...digitXY[d]);
await page.keyboard.press('Enter');
console.log('after keypad 431 clicks', await state());
for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowRight');
await page.keyboard.press('s');              // signal match 7
console.log('after match', await state());
for (const digit of [5, 2, 8]) {
  await page.keyboard.press('c');            // crank lamp (priced -0:30)
  const cur = (await state()).dial;
  const steps = (digit - cur + 10) % 10;
  for (let i = 0; i < steps; i++) await page.keyboard.press('ArrowRight');
  await page.keyboard.press('s');            // signal rim digit
  console.log('after rim', digit, await state());
}
await page.keyboard.press('c');              // crank for counted turn
await page.mouse.click(626, 320);            // two-key door
const end = await state();
console.log('after door click', end, 'errors', errs);
if (end.stage !== 'won' || errs.length) { failures++; console.log('PLAYTEST FAIL'); }
else console.log('PLAYTEST WIN grade', end.grade);
await page.close();

// file:// must play with no network (ES modules from disk).
const fp = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const ferrs = [];
fp.on('pageerror', (e) => ferrs.push(String(e)));
await fp.goto(`file://${join(gameDir, 'index.html')}`);
await fp.waitForTimeout(700);
const fstage = await fp.evaluate(() => window.__observatory?.game.stage);
console.log('file:// stage', fstage, 'errors', ferrs);
if (fstage !== 'chart' || ferrs.length) failures++;
await fp.close();

await browser.close();
server.close();
console.log(failures ? `CAPTURE FAIL (${failures})` : 'CAPTURE PASS 0 errors');
process.exit(failures ? 1 : 0);
