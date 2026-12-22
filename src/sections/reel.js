import { projects } from '../projects.js';
import media from '../data/media.json';
import { $, $$ } from '../lib/env.js';
import { everyFrame } from '../lib/studio.js';

/* the showreel: every website, one after the other */
export default function reel({ hold }) {
  const box = $('.reel'), v = $('video', box), segs = $$('.reel__segs button'), N = projects.length; let at = 0, on = false;
  const set = i => {
    at = (i + N) % N; const p = projects[at]; v.poster = `./media/${p.id}/home.webp`; v.src = `./media/${p.id}/clip.mp4`; v.play().catch(() => {});
    $('[data-reel-name]').textContent = p.full; $('[data-reel-kind]').textContent = p.concept ? `${p.kind}, concept` : p.kind; $('[data-reel-go]').href = p.url;
    segs.forEach((s, j) => { s.firstElementChild.style.setProperty('--p', j < at ? 1 : 0); j === at ? s.setAttribute('aria-current', 'true') : s.removeAttribute('aria-current'); });
    const n = projects[(at + 1) % N]; if (media[n.id]) { const im = new Image(); im.src = `./media/${n.id}/home.webp`; }
  };
  const open = i => { on = true; box.showModal(); hold(true); set(i); }, close = () => { on = false; v.pause(); v.removeAttribute('src'); v.load(); if (box.open) box.close(); hold(false); };
  v.addEventListener('ended', () => set(at + 1));
  v.addEventListener('play', () => { box.classList.add('playing'); $('[data-reel-play]').setAttribute('aria-label', 'Pause'); }); v.addEventListener('pause', () => { box.classList.remove('playing'); $('[data-reel-play]').setAttribute('aria-label', 'Play'); });
  const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
  $('[data-reel-prev]').onclick = () => set(at - 1); $('[data-reel-next]').onclick = () => set(at + 1); $('[data-reel-play]').onclick = toggle; $('[data-reel-x]').onclick = close; v.onclick = toggle;
  segs.forEach((s, i) => { s.onclick = () => set(i); });
  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') set(at + 1); else if (e.key === 'ArrowLeft') set(at - 1); else if (e.key === ' ' && e.target === box) { e.preventDefault(); toggle(); } });
  everyFrame(() => { if (on && v.duration) segs[at].firstElementChild.style.setProperty('--p', (v.currentTime / v.duration).toFixed(4)); });
  $$('[data-reel]').forEach(b => b.addEventListener('click', () => open(+b.dataset.reel)));
  return open;
}
