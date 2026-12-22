// The cut. Each shot owns a stretch of time; frame(n) finds the shot and develops one frame.
import { FPS, canvas, develop, W, H, free } from './core.js';
import { loadFonts } from './type.js';
const LIST = [
  ['search', -8, 0],
  ['yard', 0, 14], ['earth', 14, 18], ['sun', 18, 22], ['robot', 22, 26], ['rev', 26, 30], ['run', 30, 34], ['wall', 34, 42], ['pencil', 42, 50], ['idea', 50, 54], ['close', 54, 64],
  // added for the longer cut. They have their own times and are put into place when the film is assembled (see cut.py)
  ['open', 100, 104], ['tour', 104, 113.5], ['shut', 113.5, 116], ['fit', 120, 128], ['night', 128, 136],
];
export const LENGTH = 64;
const made = {}; let current = null;
const open = async n => {
  if (!made[n]) { const [, a, b] = LIST.find(s => s[0] === n); const m = await import(`./shots/${n}.js`); made[n] = await m.default(a, b); Object.assign(made[n], { a, b }); }
  if (current && current !== n) { const old = made[current]; if (old) { free(old.scene); old.over && free(old.over); old.done?.(); } delete made[current]; }
  current = n; return made[n];
};
window.film = {
  FPS, LENGTH, frames: LENGTH * FPS, W, H,
  async frame(f, q = .98, type = 'image/jpeg') {
    const t = f / FPS + 1e-6, s = LIST.find(s => t >= s[1] && t < s[2]) || LIST[t < 0 ? 0 : 10];
    await develop(await open(s[0]), f); return new Promise(r => canvas.toBlob(r, type, q));
  },
  async send(f, url, q) { const b = await this.frame(f, q); const r = await fetch(url, { method: 'POST', body: b }); if (!r.ok) throw new Error('send ' + r.status); return b.size; },
  async time(f) { const a = performance.now(); await this.frame(f); return performance.now() - a; },
};
loadFonts().then(() => { window.film.ok = true; }).catch(e => { window.film.err = String(e); });
