import gsap from 'gsap';
import { projects } from '../projects.js';
import media from '../data/media.json';
import { $, $$, calm, clamp, lerp, smooth, small } from '../lib/env.js';
import { portrait, everyFrame } from '../lib/studio.js';

const host = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

export default function laptop(app) {
  const { goTo } = app, sec = $('.lap'), feed = $('.feed'), view = $('.mac__view'), imgs = $$('img', feed), items = $$('.desk__list a'), N = projects.length;
  const el = Object.fromEntries($$('[data-lap]').map(e => [e.dataset.lap, e])), glow = projects.map(p => media[p.id].glow);
  let tops = [], hs = [], V = 1, at = -1, y = -1, k = 0, lit = -1;
  const me = portrait($('.lap__me'), { max: 1100 }), key = me.m.lights[0];

  const measure = () => { const w = view.clientWidth; V = view.clientHeight; let t = 0; tops = []; hs = []; for (const p of projects) { const [a, b] = media[p.id].strip, h = w * b / a; tops.push(t); hs.push(h); t += h; } };
  new ResizeObserver(() => { measure(); y = -1; }).observe(view); measure();
  const load = i => { const im = imgs[i]; if (im && im.dataset.src) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } };

  const show = i => {
    if (i === at) return; const p = projects[i], first = at < 0; at = i; for (let j = i - 1; j <= i + 2; j++) load(j);
    items.forEach((a, j) => { j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    el.url.textContent = host(p.url); el.go.href = p.url; el.name.textContent = p.name; el.kind.textContent = p.concept ? `${p.kind}, concept` : p.kind; el.line.textContent = p.line;
    if (!first && !calm) gsap.fromTo([el.name, el.kind, el.url], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'power3.out', stagger: .03, overwrite: true });
  };

  // scroll distance, in screens: come close, scroll fifteen sites, pull back
  const IN = .42, OUT = .30, CUT = .88, span = () => (sec.offsetHeight - innerHeight) / innerHeight, from = IN * .8, to = S => S - OUT * .8;
  const start = () => sec.getBoundingClientRect().top + scrollY, run = i => Math.max(1, hs[i] - V), cut = i => (i === N - 1 ? 1 : CUT);
  // f = site number and how far down it we are; y = the same place in pixels on the long strip. Both ways are straight lines, so the site moves with the hand.
  const toY = f => { const i = Math.min(N - 1, Math.floor(f)), u = f - i, c = cut(i), R = run(i); return tops[i] + (u < c ? R * u / c : R + (hs[i] - R) * (u - c) / (1 - c || 1)); };
  const toF = Y => { let i = 0; while (i < N - 1 && Y >= tops[i + 1]) i++; const r = Y - tops[i], c = cut(i), R = run(i); return i + (r < R ? c * r / R : c + (1 - c) * (r - R) / (hs[i] - R || 1)); };
  const place = pos => { const S = span(); return ((pos - start()) / innerHeight - from) / (to(S) - from) * N; }, spot = f => { const S = span(); return start() + (from + (to(S) - from) * f / N) * innerHeight; };

  const update = () => {
    const r = sec.getBoundingClientRect(), s = (app.at() - scrollY - r.top) / innerHeight, S = span();
    if (r.bottom < -50 || r.top > innerHeight * 1.2) return;
    // lid opens while the page slides in
    const open = calm ? 1 : smooth(-.62, -.02, s); sec.style.setProperty('--lid', `${lerp(-89, 9, open)}deg`);
    k = calm ? (small() ? 1 : .0) : smooth(.05, IN, s) * (1 - smooth(S - OUT, S - .02, s)); sec.style.setProperty('--k', k.toFixed(4));
    sec.classList.toggle('is-near', calm || k > .55);
    const f = clamp((s - from) / (to(S) - from), 0, .99999) * N, i = Math.floor(f), u = f - i, ny = toY(f); show(i);
    if (Math.abs(ny - y) > .2) { y = ny; feed.style.transform = `translate3d(0,${-y.toFixed(1)}px,0)`; }
    items.forEach((a, j) => { const v = j < i ? 1 : j > i ? 0 : +clamp(u / cut(i)).toFixed(3); if (a.v !== v) a.style.setProperty('--p', a.v = v); });
    // the screen is a lamp too: its colour falls on my face
    const g = glow[i], e = clamp(u / cut(i)), q = e * (g.length - 1), a = Math.floor(q), b = Math.min(g.length - 1, a + 1), n = glow[Math.min(N - 1, i + 1)][0], slide = i === N - 1 ? 0 : smooth(cut(i), 1, u);
    let mx = 0; const c = [0, 1, 2].map(j => { const v = lerp(lerp(g[a][j], g[b][j], q - a), n[j], slide); mx = Math.max(mx, v); return v; });
    for (let j = 0; j < 3; j++) key.c[j] = c[j] / (mx + .22) * open * 1.5;
    const now = key.c[0] + key.c[1] * 3.1 + key.c[2] * 7.3; if (Math.abs(now - lit) > .002) { lit = now; me.dirty = true; } // relight only when the light changed
  };
  everyFrame(update);

  /* The screen can be used like a real one. A slow drag (or a slow wheel) reads the website, a quick flick moves on to the next ones. */
  const near = () => sec.classList.contains('is-near');
  const aim = (pos, d, v, lo, hi, read = 1) => { const f = place(pos); if (f <= 0 && d < 0 || f >= N && d > 0) return pos + d; return lerp(spot(toF(clamp(toY(clamp(f, 0, N - .00001)) + d * read, 0, tops[N - 1] + run(N - 1)))), pos + d, smooth(lo, hi, Math.abs(v))); };
  let wv = 0, wt = 0;
  app.wheel = d => {
    const e = d.event; if (e.type !== 'wheel' || !near() || !e.target.closest?.('.mac') || e.ctrlKey) return;
    const dt = clamp(e.timeStamp - wt, 8, 400); wt = e.timeStamp; wv = lerp(wv, Math.abs(d.deltaY) / dt, dt > 250 ? 1 : .35);
    d.deltaY = aim(app.target(), d.deltaY, wv, .35, 1.1, 1.8) - app.target();
  };
  let g = null, glide = 0;
  const go = i => goTo(spot(clamp(i, 0, N - 1) + .012), { duration: 1.1 }), step = d => go(at + d);
  view.addEventListener('pointerdown', e => { cancelAnimationFrame(glide); if (!near() || e.button) return; g = { id: e.pointerId, x: e.clientX, y: e.clientY, ly: e.clientY, t: e.timeStamp, v: 0, on: '' }; });
  view.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on && Math.hypot(dx, dy) > 7) { g.on = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y'; view.setPointerCapture(g.id); sec.classList.add('is-read'); }
    const dt = Math.max(1, e.timeStamp - g.t), d = g.ly - e.clientY; g.t = e.timeStamp; g.ly = e.clientY; g.v = lerp(g.v, d / dt, .5);
    if (g.on === 'y') app.put(aim(app.at(), d, g.v, .45, 1.3));
  });
  const drop = e => {
    if (!g || e.pointerId !== g.id) return; const { on, x, t } = g; let v = e.timeStamp - t > 70 ? 0 : g.v; g = null; if (!on) return; view.moved = e.timeStamp;
    if (on === 'x') { const dx = e.clientX - x; if (Math.abs(dx) > 34 && e.type === 'pointerup') step(dx < 0 ? 1 : -1); return; }
    if (calm) return; let last = performance.now();
    const roll = now => { const dt = Math.min(40, now - last); last = now; v *= Math.exp(-dt / 520); if (Math.abs(v) < .015 || !near()) return; app.put(aim(app.at(), v * dt, v, .45, 1.3)); glide = requestAnimationFrame(roll); }; glide = requestAnimationFrame(roll);
  };
  view.addEventListener('pointerup', drop); view.addEventListener('pointercancel', drop);
  view.addEventListener('click', e => { if (near() && !(e.timeStamp - (view.moved || -1e4) < 60)) el.go.click(); }); // a plain tap opens the real website
  for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, e => { if (!e.target.closest?.('.mac__view')) cancelAnimationFrame(glide); }, { passive: true });

  el.prev.addEventListener('click', () => step(-1)); el.next.addEventListener('click', () => (at === N - 1 ? goTo($('#playlist')) : step(1)));
  items.forEach((a, i) => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); for (let j = i - 1; j <= i + 1; j++) load(j); go(i); }));
}
