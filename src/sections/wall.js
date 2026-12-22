import gsap from 'gsap';
import { projects, playlist } from '../projects.js';
import { $, $$, calm, clamp, hex, small } from '../lib/env.js';
import { portrait, everyFrame, follow } from '../lib/studio.js';

export default function wall({ reel }) {
  const sec = $('.wall'), flow = $('.flow'), discs = $$('.disc'), bar = $('.bar'), N = discs.length, list = playlist.map(id => projects.find(p => p.id === id));
  const el = Object.fromEntries($$('[data-wall]').map(e => [e.dataset.wall, e])), st = { pos: 0 };
  let at = 0, playing = false, wants = !calm, seen = false, shuffle = false, held = false;

  const vid = document.createElement('video'); Object.assign(vid, { muted: true, playsInline: true, preload: 'none' }); vid.setAttribute('playsinline', ''); vid.setAttribute('aria-hidden', 'true');
  const wrap = d => ((d + N / 2) % N + N) % N - N / 2;

  const place = () => {
    const w = discs[0].offsetWidth;
    discs.forEach((d, i) => {
      const o = wrap(i - st.pos), a = Math.abs(o), s = Math.sign(o), near = Math.min(a, 1), far = Math.max(0, a - 1);
      d.style.transform = `translate3d(${(s * (near * .665 + far * .40) * w).toFixed(1)}px,${(near * w * .012).toFixed(1)}px,${(-near * w * .30 - far * w * .24).toFixed(1)}px) rotateY(${(-s * near * 33).toFixed(2)}deg)`;
      d.style.zIndex = 100 - Math.round(a * 10); d.style.opacity = clamp(3.15 - a * 1.05); d.style.visibility = a > 3 && d !== document.activeElement ? 'hidden' : ''; d.style.setProperty('--dim', (Math.min(a, 2.4) * .2).toFixed(2)); d.tabIndex = i === at ? 0 : -1; // one tab stop, the arrow keys do the rest
    });
  };
  new ResizeObserver(place).observe(flow);

  /* you, standing in front of it, lit by whatever is playing */
  const swing = follow(0, .5, .3), me = portrait($('.wall__me'), { max: 1000, move: o => swing(o) });
  const light = p => {
    const [a, b] = p.tint.map(hex), m = Math.max(...a), k = a.map(v => v / m), mix = (x, y, t) => x.map((v, i) => v * (1 - t) + y[i] * t), go = (t, v, s) => gsap.to(t, { endArray: v.map(x => x * s), duration: 1.1, ease: 'power1.inOut', overwrite: true });
    go(me.m.lights[0].c, mix(k, [1, 1, 1], .16), 2.1); go(me.m.lights[1].c, mix(k, [1, 1, 1], .05), 1.9); go(me.m.lights[2].c, mix(k, [1, .97, .92], .62), 1.0); go(me.m.amb, mix(a, b, .5), .22); go(me.m.rl, k, .36); go(me.m.rr, k, .6);
  };

  const sync = () => { playing = wants && seen && !held; bar.classList.toggle('playing', wants); el.play.setAttribute('aria-label', wants ? 'Pause' : 'Play'); if (playing) vid.play().then(() => vid.classList.add('on')).catch(() => {}); else vid.pause(); };
  const mount = () => {
    const p = list[at]; vid.classList.remove('on'); vid.pause(); discs[at].firstElementChild.append(vid); vid.poster = ''; vid.src = `./media/${p.id}/clip.mp4`; vid.preload = 'auto'; sync();
  };
  let started = false;
  const pick = (i, dir) => {
    const to = st.pos + (dir ?? wrap(i - st.pos)); at = ((i % N) + N) % N; const p = list[at]; 
    gsap.to(st, { pos: Math.round(to), duration: calm ? 0 : .95, ease: 'expo.out', onUpdate: place, onComplete: place, overwrite: true });
    sec.style.setProperty('--a', p.tint[0]); sec.style.setProperty('--b', p.tint[1]); light(p);
    el.name.textContent = p.name; el.kind.textContent = p.concept ? `${p.kind}, concept` : p.kind; el.thumb.src = `./media/${p.id}/home.webp`; el.open.href = p.url; el.seek.style.setProperty('--t', 0);
    discs.forEach((d, j) => j === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); if (started) mount();
  };
  addEventListener('hold', e => { held = e.detail; sync(); }); // a dialog is open on top
  const next = d => { if (shuffle && d > 0) { let r; do r = Math.floor(Math.random() * N); while (r === at); pick(r); } else pick(at + d, Math.round(st.pos) + d - st.pos); };

  vid.addEventListener('ended', () => next(1));
  el.play.addEventListener('click', () => { wants = !wants; sync(); });
  el.next.addEventListener('click', () => { wants = true; next(1); }); el.prev.addEventListener('click', () => { wants = true; next(-1); });
  el.shuffle.addEventListener('click', () => { shuffle = !shuffle; el.shuffle.setAttribute('aria-pressed', shuffle); });
  el.full.addEventListener('click', () => reel(projects.indexOf(list[at])));
  const seek = f => { if (vid.duration) { vid.currentTime = clamp(f) * vid.duration; el.seek.style.setProperty('--t', clamp(f)); } };
  el.seek.addEventListener('pointerdown', e => { const r = el.seek.getBoundingClientRect(), go = x => seek((x - r.left) / r.width); go(e.clientX); const mv = v => go(v.clientX), up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
  el.seek.addEventListener('keydown', e => { const d = { ArrowRight: .05, ArrowLeft: -.05 }[e.key]; if (d) { e.preventDefault(); seek((vid.currentTime || 0) / (vid.duration || 1) + d); } });
  flow.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); next(d); discs[at].focus({ preventScroll: true }); } });

  /* throw the row with a finger or the mouse */
  let sx = 0, sp = 0, vx = 0, lx = 0, drag = false, id = null, travel = 0;
  flow.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; sx = lx = e.clientX; sp = st.pos; vx = 0; travel = 0; drag = false; });
  addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - sx; travel = Math.max(travel, Math.abs(dx)); if (!drag && Math.abs(dx) > 8) { drag = true; gsap.killTweensOf(st); } if (!drag) return; vx = vx * .7 + (e.clientX - lx) * .3; lx = e.clientX; st.pos = sp - dx / (discs[0].offsetWidth * .62); place(); }, { passive: true });
  const drop = e => { if (e.pointerId !== id) return; id = null; if (!drag) return; drag = false; const t = Math.round(st.pos - vx / 34); pick(((t % N) + N) % N, t - st.pos); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  discs.forEach((d, i) => { d.draggable = false; d.addEventListener('dragstart', e => e.preventDefault()); d.addEventListener('click', () => { if (travel > 8) return; if (i === at) { wants = !wants; sync(); } else { wants = true; pick(i); } }); });

  everyFrame(() => { if (!seen || !vid.duration) return; const t = vid.currentTime / vid.duration; el.seek.style.setProperty('--t', t.toFixed(4)); const v = Math.round(t * 100); if (+el.seek.getAttribute('aria-valuenow') !== v) el.seek.setAttribute('aria-valuenow', v); });
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .4; if (seen && !started) { started = true; mount(); } sync(); }, { threshold: [0, .4, .6] }).observe(sec);
  document.addEventListener('visibilitychange', () => { if (document.hidden) vid.pause(); else sync(); });

  pick(0, 0); place();
  if (!calm) gsap.from(st, { pos: -5, duration: 1.8, ease: 'expo.out', onUpdate: place, scrollTrigger: { trigger: sec, start: 'top 55%' } });
}
