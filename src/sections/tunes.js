import gsap from 'gsap';
import { tracks } from '../projects.js';
import { $, $$, calm, clamp, mmss, pointer, small, touch } from '../lib/env.js';
import { portrait, everyFrame, follow } from '../lib/studio.js';

// where each player floats: x, y (fraction of the screen, centre of the card), size, depth (0 = far, 1 = near)
const WIDE = [[.155, .715, 1, .62], [.425, .205, .74, .30], [.865, .70, .95, .72], [.435, .775, 1.12, .86], [.60, .10, .62, .16], [.275, .915, .72, .34], [.945, .24, .66, .20], [.015, .925, .6, .12], [.665, .90, .70, .40], [.20, .07, .5, .06], [.81, .055, .46, .05]];
const TALL = [[.26, .455, 1, .62], [.88, .175, .70, .22], [.762, .775, .98, .80], [.262, .905, 1.0, .90], [.15, .345, .60, .14], [.77, .945, .72, .36], [.97, .40, .60, .10], [.02, .64, .62, .18], [.70, .335, .46, .06], [.60, .085, .50, .08], [.13, .06, .5, .1]];

export default function tunes() {
  const sec = $('.tunes'), pin = $('.tunes__pin'), cards = $$('.mp'), dust = $('.tunes__dust'), field = $('.tunes__field');
  const swing = follow(0, .55, .3); portrait($('.tunes__me'), { max: 1200, move: o => swing(o) });
  let at = 0, open = false, wants = !calm, seen = false, W = 1, H = 1, prog = 0, spots = WIDE, held = false;
  const S = cards.map((c, i) => ({ c, inn: c.firstElementChild, art: $('.mp__art', c), i, f: 0, ph: i * 1.7, k: 0, near: { v: 0 } }));
  const scale = s => { const z = spots[s.i][2], n = z + (Math.max(z, .82) - z) * s.near.v; return n + (1 - n) * s.k; }; // near: has keyboard focus, k: open

  const vid = document.createElement('video'); Object.assign(vid, { muted: true, playsInline: true, preload: 'none' }); vid.setAttribute('playsinline', ''); vid.setAttribute('aria-hidden', 'true');
  const label = () => S.forEach(s => { const on = s.i === at && wants; s.c.classList.toggle('playing', on); s.art.setAttribute('aria-label', `${!open || s.i !== at ? 'Watch' : on ? 'Pause' : 'Play'} ${tracks[s.i].title}`); });
  const sync = () => { label(); if (wants && seen && !held && vid.src) vid.play().then(() => vid.classList.add('on')).catch(() => {}); else vid.pause(); };
  const load = i => { S[at].c.style.removeProperty('--t'); S[at].c.classList.remove('is-now'); at = i; S[i].c.classList.add('is-now'); vid.classList.remove('on'); S[i].art.append(vid); vid.src = `./media/tracks/${tracks[i].id}.mp4`; vid.preload = 'auto'; sync(); };

  const size = () => { W = pin.clientWidth; H = pin.clientHeight; spots = small() ? TALL : WIDE; const q = small() ? .5 : 1; dust.width = W * q; dust.height = H * q; };
  new ResizeObserver(size).observe(pin); size();

  const layout = t => {
    const px = pointer.x - .5, py = pointer.y - .5;
    for (const s of S) { s.w = s.c.offsetWidth; s.h = s.c.offsetHeight; } // read everything first, then write
    for (const s of S) {
      const [x, y, , d] = spots[s.i], w = s.w, h = s.h, k = s.k, v = s.near.v, sc = scale(s), amp = calm ? 0 : 1;
      let fx = x * W - px * (d - .3) * W * .055 * amp + Math.sin(t * .42 + s.ph) * W * .004 * amp, fy = y * H - py * (d - .3) * H * .05 * amp + Math.sin(t * .55 + s.ph * 1.3) * H * .008 * amp - (prog - .5) * (d - .25) * H * .62 * amp;
      if (v) { const mx = w * sc / 2 + 20, my = h * sc / 2; fx += (clamp(fx, mx, W - mx) - fx) * v; fy += (clamp(fy, my + 88, H - my - 24) - fy) * v; }
      const cx = fx + (W / 2 - fx) * k, cy = fy + (H * .515 - fy) * k, tilt = (1 - k) * amp;
      s.c.style.transform = `translate3d(${(cx - w / 2).toFixed(1)}px,${(cy - h / 2).toFixed(1)}px,0) scale(${(sc * (s.pop ?? 1)).toFixed(4)}) rotate(${(Math.sin(t * .33 + s.ph) * 1.3 * tilt).toFixed(2)}deg)`;
      const focus = open ? (k > .5 ? 0 : 9) : Math.max(0, Math.abs(d - .68) - .16) * 11, b = Math.round(focus * 2) / 2; if (b !== s.f) { s.f = b; s.inn.style.setProperty('--bl', b); }
      const zi = open && s.i === at ? 40 : k > .02 ? 30 : v > .02 ? 25 : Math.round(d * 20); if (zi !== s.zi) s.c.style.zIndex = s.zi = zi; // the open player on top, one that is closing just behind it
    }
  };
  const tabs = (s, on) => ['prev', 'next'].forEach(k => { $(`[data-mp=${k}]`, s.c).tabIndex = on ? 0 : -1; }); // skip buttons join the tab order once a player is open
  const focus = i => {
    const s = S[i], w0 = s.c.getBoundingClientRect().width; if (open && S[at] !== s) blur(S[at]); tabs(s, true);
    open = true; if (at !== i) load(i); wants = true; sync(); s.c.classList.add('is-on'); pin.classList.add('is-open');
    gsap.killTweensOf(s); s.pop = w0 / (s.c.offsetWidth * scale(s)); gsap.to(s, { k: 1, pop: 1, duration: calm ? 0 : .95, ease: 'expo.out' });
  };
  const blur = s => { tabs(s, false); const w0 = s.c.getBoundingClientRect().width; s.c.classList.remove('is-on'); gsap.killTweensOf(s); s.pop = w0 / (s.c.offsetWidth * scale(s)); gsap.to(s, { k: 0, pop: 1, duration: calm ? 0 : .9, ease: 'expo.out' }); };
  const shut = () => { if (!open) return; open = false; pin.classList.remove('is-open'); blur(S[at]); label(); };
  const step = d => { const i = (at + d + S.length) % S.length; open ? focus(i) : load(i); };

  addEventListener('hold', e => { held = e.detail; sync(); }); // a dialog is open on top
  vid.addEventListener('ended', () => step(1));
  S.forEach(s => s.c.addEventListener('click', e => {
    e.stopPropagation(); if (open && s.i !== at) { e.preventDefault(); return shut(); } // the blurred cards count as outside
    const b = e.target.closest('[data-mp]')?.dataset.mp; if (b === 'play' || b === 'link') return; // real links: they open the website
    if (b && b !== 'big') { wants = true; if (s.i !== at) load(s.i); step(b === 'next' ? 1 : -1); } else if (s.i === at && open) { wants = !wants; sync(); } else focus(s.i);
  }));
  S.forEach(s => { const near = v => gsap.to(s.near, { v, duration: calm ? 0 : .7, ease: 'expo.out', overwrite: true }); s.c.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) near(1); }); s.c.addEventListener('focusout', e => { if (!s.c.contains(e.relatedTarget)) near(0); }); });
  pin.addEventListener('click', shut); addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  addEventListener('scroll', () => { if (open && !seen) shut(); }, { passive: true });

  /* gold dust in the lamp light */
  const ctx = dust.getContext('2d'), G = Array.from({ length: touch ? 26 : 54 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: Math.random() ** 3 * 2.6 + .5, s: Math.random() * .5 + .3, p: i * 2.4 }));
  const speck = t => { const w = dust.width, h = dust.height; ctx.clearRect(0, 0, w, h); for (const g of G) { const x = (g.x + Math.sin(t * .11 * g.s + g.p) * .05 - (pointer.x - .5) * g.r * .012) * w, y = ((g.y - t * .012 * g.s) % 1 + 1) % 1 * h, a = (.35 + .65 * Math.abs(Math.sin(t * .8 * g.s + g.p))) * .8; ctx.fillStyle = `rgba(255,${206 + g.r * 6 | 0},130,${a.toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, g.r * h / 900 * 1.35, 0, 7); ctx.fill(); } };

  let shown = '';
  everyFrame(t => {
    const r = sec.getBoundingClientRect(); if (r.top > innerHeight * 1.1 || r.bottom < 0) return; prog = clamp(-r.top / (r.height - innerHeight)); layout(t); if (!calm) speck(t);
    if (vid.duration) { const c = S[at].c, f = vid.currentTime / vid.duration; c.style.setProperty('--t', f.toFixed(4)); const s = `${mmss(vid.currentTime)}|-${mmss(vid.duration - vid.currentTime)}`; if (s !== shown) { shown = s; const [a, b] = $$('.mp__time span', c); [a.textContent, b.textContent] = s.split('|'); } }
  });
  let started = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !started) { started = true; load(0); } else if (started) sync(); }, { rootMargin: '-25% 0px' }).observe(sec);
  layout(0);
  if (!calm) gsap.from($$('.tunes__word span'), { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: sec, start: 'top 45%' } });
}
