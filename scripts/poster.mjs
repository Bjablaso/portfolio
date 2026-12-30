// Renders the still of the desk that shows while the 3D loads. Run after changing the
// model or the first camera stop: npm run build && npx vite preview --port 4173, then
//   node scripts/poster.mjs http://localhost:4173/ poster.png   (needs playwright)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 880, height: 1800 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' });
await page.goto(url);
await page.waitForSelector('.scene.live', { timeout: 60000 });
await page.addStyleTag({ content: '.page,.poster,.wall{display:none!important}body{background:none!important}.scene{transition:none!important}' });
await page.waitForTimeout(500);
// stops.ts: the first stop fits 88 x 94 units, centred in the top half
const [w, h] = [880, 828];
const k = Math.min(w / 88, h / 94);
await page.screenshot({ path: out, omitBackground: true, clip: { x: w / 2 - 44 * k, y: 64 + h / 2 - 47 * k, width: 88 * k, height: 94 * k } });
await browser.close();
