import { projects } from '../projects.js';
import media from '../data/media.json';
import { $, $$ } from '../lib/env.js';
import { everyFrame } from '../lib/studio.js';

/* the showreel: every website, one after the other */
export default function reel({ hold }) {
  const box = $('.reel'), v = $('video', box), segs = $$('.reel__segs button'), stage = $('.reel__stage'), room = $('.reel__glow').getContext('2d'), N = projects.length;
  const el = Object.fromEntries(['name', 'kind', 'go', 'line', 'play', 'prev', 'next', 'x'].map(k => [k, $(`[data-reel-${k}]`)]));
  let at = 0, on = false, n = 0, x0 = null;

  const set = i => {
    at = (i + N) % N; const p = projects[at]; v.poster = `./media/${p.id}/home.webp`; v.src = `./media/${p.id}/clip.mp4`; v.play().catch(() => {});
    el.name.textContent = p.full; el.kind.textContent = p.concept ? `${p.kind}, concept` : p.kind; el.line.textContent = p.line; el.go.href = p.url;
    segs.forEach((s, j) => { s.firstElementChild.style.setProperty('--p', j < at ? 1 : 0); j === at ? s.setAttribute('aria-current', 'true') : s.removeAttribute('aria-current'); });
    const q = projects[(at + 1) % N]; if (media[q.id]) { const im = new Image(); im.src = `./media/${q.id}/home.webp`; }
  };
  const open = i => { on = true; box.showModal(); el.play.focus(); hold(true); set(i); };
  const close = () => { on = false; v.pause(); v.removeAttribute('src'); v.load(); if (box.open) box.close(); hold(false); };
  const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();

  v.addEventListener('ended', () => set(at + 1));
  v.addEventListener('play', () => { box.classList.add('playing'); el.play.setAttribute('aria-label', 'Pause'); });
  v.addEventListener('pause', () => { box.classList.remove('playing'); el.play.setAttribute('aria-label', 'Play'); });
  el.prev.onclick = () => set(at - 1); el.next.onclick = () => set(at + 1); el.play.onclick = toggle; el.x.onclick = close;
  segs.forEach((s, i) => { s.onclick = () => set(i); });

  // tap the picture to pause, swipe it to change site
  stage.addEventListener('pointerdown', e => { x0 = e.clientX; });
  stage.addEventListener('pointercancel', () => { x0 = null; });
  stage.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) set(at + (d < 0 ? 1 : -1)); else if (e.target === v) toggle(); });

  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') set(at + 1); else if (e.key === 'ArrowLeft') set(at - 1); else if (e.key === ' ' && e.target === box) { e.preventDefault(); toggle(); } });
  everyFrame(() => {
    if (!on) return;
    if (v.duration) segs[at].firstElementChild.style.setProperty('--p', (v.currentTime / v.duration).toFixed(4));
    if (!(n++ % 6) && v.readyState > 1) { room.globalAlpha = .3; room.drawImage(v, 0, 0, 16, 10); } // the room takes the colours of the site
  });
  $$('[data-reel]').forEach(b => b.addEventListener('click', () => open(+b.dataset.reel)));
  return open;
}
