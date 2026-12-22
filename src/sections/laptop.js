import gsap from 'gsap';
import { projects } from '../projects.js';
import media from '../data/media.json';
import { $, $$, calm, clamp, lerp, smooth, small } from '../lib/env.js';
import { portrait, everyFrame } from '../lib/studio.js';

const host = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

export default function laptop({ goTo }) {
  const sec = $('.lap'), feed = $('.feed'), view = $('.mac__view'), imgs = $$('img', feed), items = $$('.desk__list a'), N = projects.length;
  const el = Object.fromEntries($$('[data-lap]').map(e => [e.dataset.lap, e])), glow = projects.map(p => media[p.id].glow);
  let tops = [], hs = [], V = 1, at = -1, y = -1, k = 0, lit = -1;
  const me = portrait($('.lap__me'), { max: 1100 }), key = me.m.lights[0], rim = me.m.lights[1], base = { p: [...key.p], r: [...rim.c], d: key.d };

  const measure = () => { const w = view.clientWidth; V = view.clientHeight; let t = 0; tops = []; hs = []; for (const p of projects) { const [a, b] = media[p.id].strip, h = w * b / a; tops.push(t); hs.push(h); t += h; } };
  new ResizeObserver(() => { measure(); y = -1; }).observe(view); measure();
  const load = i => { const im = imgs[i]; if (im && im.dataset.src) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } };

  const show = i => {
    if (i === at) return; const p = projects[i], first = at < 0; at = i; for (let j = i - 1; j <= i + 2; j++) load(j);
    items.forEach((a, j) => { j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    el.url.textContent = el.host.textContent = host(p.url); el.host.href = el.go.href = p.url; el.name.textContent = p.name; el.kind.textContent = p.concept ? `${p.kind}, concept` : p.kind; el.line.textContent = p.line;
    if (!first && !calm) gsap.fromTo([el.name, el.kind, el.url], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'power3.out', stagger: .03, overwrite: true });
  };

  // scroll distance, in screens: come close, scroll fifteen sites, pull back
  const IN = .42, OUT = .30, span = () => (sec.offsetHeight - innerHeight) / innerHeight;
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const update = () => {
    const r = sec.getBoundingClientRect(), s = -r.top / innerHeight, S = span();
    if (r.bottom < -50 || r.top > innerHeight * 1.2) return;
    // lid opens while the page slides in
    const open = calm ? 1 : smooth(-.62, -.02, s); sec.style.setProperty('--lid', `${lerp(-89, 9, open)}deg`);
    k = calm ? (small() ? 1 : .0) : smooth(.05, IN, s) * (1 - smooth(S - OUT, S - .02, s)); sec.style.setProperty('--k', k.toFixed(4));
    const f = clamp((s - IN * .8) / (S - IN * .8 - OUT * .8), 0, .99999) * N, i = Math.floor(f), u = f - i, cut = i === N - 1 ? 1 : .8;
    show(i);
    const run = Math.max(0, hs[i] - V), e = ease(clamp(u / cut)), slide = i === N - 1 ? 0 : ease(clamp((u - cut) / (1 - cut))), ny = tops[i] + run * e + (hs[i] - run) * slide;
    if (Math.abs(ny - y) > .2) { y = ny; feed.style.transform = `translate3d(0,${-y.toFixed(1)}px,0)`; }
    items.forEach((a, j) => { const v = j < i ? 1 : j > i ? 0 : +clamp(u / cut).toFixed(3); if (a.v !== v) a.style.setProperty('--p', a.v = v); });
    // the screen is the lamp: whatever is on it falls on my face
    const g = glow[i], q = e * (g.length - 1), a = Math.floor(q), b = Math.min(g.length - 1, a + 1), n = glow[Math.min(N - 1, i + 1)][0];
    let mx = 0; const c = [0, 1, 2].map(j => { const v = lerp(lerp(g[a][j], g[b][j], q - a), n[j], slide); mx = Math.max(mx, v); return v; }), gain = open / (mx + .22), z = smooth(0, .7, k);
    for (let j = 0; j < 3; j++) { key.c[j] = c[j] * gain * lerp(2.3, 3.5, z); rim.c[j] = base.r[j] * lerp(1, .8, z); }
    key.p[0] = lerp(base.p[0], -.42, z); key.p[1] = lerp(base.p[1], .52, z); key.p[2] = lerp(base.p[2], .40, z); key.d = lerp(base.d, .85, z);
    const now = key.c[0] + key.c[1] * 3.1 + key.c[2] * 7.3 + z * 11; if (Math.abs(now - lit) > .002) { lit = now; me.dirty = true; } // relight only when the light changed
  };
  everyFrame(update);

  items.forEach((a, i) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey) return; e.preventDefault(); for (let j = i - 1; j <= i + 1; j++) load(j);
    const S = span(), s = IN * .8 + (S - IN * .8 - OUT * .8) * ((i + .04) / N); goTo(sec.getBoundingClientRect().top + scrollY + s * innerHeight, { duration: 1.2 });
  }));
}
