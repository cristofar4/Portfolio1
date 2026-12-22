// Writes public/me/still-*.webp: the first frame of every portrait, shown until the live lights are ready.
// Run after changing a photo or a lighting setup:  npm run dev   then   node tools/stills.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://127.0.0.1:5173/';
const setups = [['hedge', 'hero', 1068], ['barber', 'lap', 900], ['hedge', 'wall', 800], ['sky', 'poster', 900], ['barber', 'tunes', 1000], ['hedge', 'who', 1000]];
const browser = await chromium.launch(), page = await browser.newPage(); await page.goto(base, { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
for (const [photo, mode, w] of setups) {
  const data = await page.evaluate(async ([p, m, w]) => { const { still } = await import('/src/lib/studio.js'); return (await still(p, m, w)).toDataURL('image/webp', .84).split(',')[1]; }, [photo, mode, w]);
  writeFileSync(new URL(`../public/me/still-${mode}.webp`, import.meta.url), Buffer.from(data, 'base64')); console.log(mode, Math.round(data.length * .75 / 1024), 'KB');
}
// round profile picture for the glass card and the case studies: head and shoulders on red
const face = await page.evaluate(async () => {
  const { still } = await import('/src/lib/studio.js'), src = await still('sky', 'poster', 980), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 240;
  const g = x.createRadialGradient(80, 70, 10, 120, 120, 170); g.addColorStop(0, '#d5140f'); g.addColorStop(1, '#4a0305'); x.fillStyle = g; x.fillRect(0, 0, 240, 240);
  x.translate(240, 0); x.scale(-1, 1); x.imageSmoothingQuality = 'high'; const [sx, sy, sw] = [430, 40, 560]; x.drawImage(src, sx, sy, sw, sw, 0, 0, 240, 240); return c.toDataURL('image/webp', .86).split(',')[1];
});
writeFileSync(new URL('../public/me/avatar.webp', import.meta.url), Buffer.from(face, 'base64')); console.log('avatar', Math.round(face.length * .75 / 1024), 'KB');
await browser.close();
