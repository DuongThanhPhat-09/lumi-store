// Renders the LUMI Store imagery with headless Edge/Chrome and writes optimised WebP files.
//   node render.mjs                      render everything into ../public/images
//   node render.mjs --only=arc,hero      only jobs whose slug or scene name contains a term
//   node render.mjs --draft=out.png      quick low-sample contact sheet, nothing is written to public
import http from 'node:http';
import path from 'node:path';
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || true]; }));
const only = args.only ? String(args.only).split(',') : null;
const outDir = path.join(root, '..', 'public', 'images');
const PRODUCT_WIDTHS = [240, 480, 900, 1400];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const cells = [];

async function save(job, raw, w, h) {
  const img = () => sharp(raw, { raw: { width: w, height: h, channels: 4 } }).flip();
  if (args.draft) {
    const cell = job.kind === 'scene' ? { width: 1000 } : { width: 340, height: 340 };
    const buf = await img().flatten({ background: '#f1f0ed' }).resize(cell).png().toBuffer();
    cells.push({ job, buf });
    return;
  }
  if (job.kind === 'scene') {
    await mkdir(path.join(outDir, 'scenes'), { recursive: true });
    const widths = [640, ...(job.name === 'hero-mobile' ? [900] : []), 1200, 2000, w].filter((x, i, a) => x <= w && a.indexOf(x) === i);
    await Promise.all(widths.map((x) => img().removeAlpha().resize({ width: x }).webp({ quality: 92, smartSubsample: true, effort: 5 }).toFile(path.join(outDir, 'scenes', `${job.name}-${x}.webp`))));
  } else {
    const dir = path.join(outDir, 'products', job.slug);
    await mkdir(dir, { recursive: true });
    await Promise.all(PRODUCT_WIDTHS.map((x) => img().resize({ width: x }).webp({ quality: 82, alphaQuality: 85, effort: 5 }).toFile(path.join(dir, `${job.color}-${job.view + 1}-${x}.webp`))));
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/save') {
      const chunks = []; for await (const c of req) chunks.push(c);
      await save(JSON.parse(url.searchParams.get('job')), Buffer.concat(chunks), +url.searchParams.get('w'), +url.searchParams.get('h'));
      return res.end('ok');
    }
    const font = path.join(root, '../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2');
    const file = url.pathname === '/fonts/manrope.woff2' ? font : path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
    if (file !== font && !file.startsWith(root)) throw new Error('outside root');
    res.setHeader('content-type', TYPES[path.extname(file)] ?? 'application/octet-stream');
    res.end(await readFile(file));
  } catch (e) { res.statusCode = url.pathname === '/save' ? 500 : 404; res.end(String(e)); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

const browser = await chromium.launch({ channel: args.channel ?? 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const open = async () => {
  const page = await browser.newPage();
  page.on('console', (m) => m.type() === 'error' && console.log('[page]', m.text()));
  page.on('pageerror', (e) => console.log('[error]', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction('window.ready', null, { timeout: 20000 });
  return page;
};
const pages = await Promise.all(Array.from({ length: +(args.pages ?? 2) }, open));
const all = await pages[0].evaluate(() => window.listJobs());
let jobs = [...all.products, ...all.scenes].filter((j) => !only || only.some((o) => (j.slug ?? j.name).includes(o)));
if (args.draft && !args.full) { const seen = {}; jobs = jobs.filter((j) => j.kind === 'scene' || (seen[j.slug] ??= j.color) === j.color || (args.colors && j.view === 0)); }
if (args.view) jobs = jobs.filter((j) => j.kind === 'scene' || j.view === +args.view);
const opts = args.draft ? { scale: +(args.scale ?? 0.4), samples: +(args.samples ?? 20) } : {};
const t0 = Date.now(); let done = 0;
const queue = [...jobs];
await Promise.all(pages.map(async (page) => {
  while (queue.length) {
    const job = queue.shift();
    try { await page.evaluate(([j, o]) => window.renderJob(j, o), [job, opts]); } catch (e) { console.log('FAILED', JSON.stringify(job), e.message.split('\n').slice(0, 4).join(' | ')); }
    if (++done % 25 === 0) console.log(`${done}/${jobs.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}));
console.log(`${done} jobs in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
await browser.close(); server.close();

if (args.draft) {
  const order = new Map(jobs.map((j, i) => [JSON.stringify(j), i]));
  cells.sort((a, b) => order.get(JSON.stringify(a.job)) - order.get(JSON.stringify(b.job)));
  const metas = await Promise.all(cells.map((c) => sharp(c.buf).metadata()));
  const W = metas.some((m) => m.width > 340) ? 1000 : +(args.cols ?? 6) * 340; let x = 0, y = 0, row = 0;
  const comp = cells.map((c, i) => { const m = metas[i]; if (x + m.width > W) { x = 0; y += row; row = 0; } const o = { input: c.buf, left: x, top: y }; x += m.width; row = Math.max(row, m.height); return o; });
  await sharp({ create: { width: W, height: y + row, channels: 3, background: '#fff' } }).composite(comp).png().toFile(String(args.draft));
}
