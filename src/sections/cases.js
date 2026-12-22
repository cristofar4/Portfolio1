import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '../projects.js';
import { big } from '../lib/big.js';
import { $, $$, calm, clamp, small } from '../lib/env.js';
import { portrait, follow } from '../lib/studio.js';
import { ink } from '../lib/ink.js';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export default function cases({ reel, goTo }) {
  const sec = $('.case'), pz = $('.pz'), grip = $('.pz__grip'), list = $('.pz__list'), btns = $$('button', list);
  const el = Object.fromEntries($$('[data-pz]').map(e => [e.dataset.pz, e])), st = { w: 1 };
  let at = projects.findIndex(p => p.id === 'field'), free = false, tl;
  const swing = follow(1, -.45, .3); portrait($('.pz__side--live .pz__me'), { max: 1000, move: o => swing(o) });

  const set = v => { st.w = v; pz.style.setProperty('--wipe', v.toFixed(4)); grip.setAttribute('aria-valuenow', Math.round(v * 100)); };

  /* pencil notes: text, a loose arrow, and what it points at. Units: 1000 = width of the poster. */
  const note = ([a, b], x, y, tx, ty, bend = .22) => {
    const s = small() ? 36 : 21, w = Math.max(a.length, (b || '').length) * s * .44 + 12, h = s * (b ? 2.05 : 1.1);
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1, k = Math.min(w / 2 / Math.abs(dx / d || .001), h / 2 / Math.abs(dy / d || .001)) + 5;
    const sx = x + dx / d * k, sy = y + dy / d * k, mx = (sx + tx) / 2 - dy * bend, my = (sy + ty) / 2 + dx * bend, an = Math.atan2(ty - my, tx - mx), f = v => v.toFixed(1), tip = r => `${f(tx - Math.cos(an + r) * s * .55)} ${f(ty - Math.sin(an + r) * s * .55)}`;
    return `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="6"/><text x="${f(x)}" y="${f(y - (b ? s * .17 : -s * .32))}">${esc(a)}</text>${b ? `<text x="${f(x)}" y="${f(y + s * .82)}">${esc(b)}</text>` : ''}<path pathLength="1" d="M${f(sx)} ${f(sy)}Q${f(mx)} ${f(my)} ${f(tx)} ${f(ty)}"/><path pathLength="1" d="M${tip(.5)}L${f(tx)} ${f(ty)}L${tip(-.5)}"/>`;
  };
  const annotate = p => {
    const W = pz.clientWidth, H = $('.pz__side').clientHeight, r = 1000 / W, shot = $('.pz__side--pencil .pz__shot'), q = [shot.offsetLeft * r, shot.offsetTop * r, shot.offsetWidth * r, shot.offsetHeight * r], h = H * r;
    el.notes.setAttribute('viewBox', `0 0 1000 ${h.toFixed(1)}`);
    const own = p.notes.slice(0, small() ? 1 : 2).map(n => note(n.t, q[0] + clamp(n.x, 16, 84) / 100 * q[2], q[1] + (small() ? Math.min(n.y, 46) : n.y) / 100 * q[3], q[0] + n.to[0] / 100 * q[2], q[1] + n.to[1] / 100 * q[3]));
    const all = small()
      ? [note(['Headline'], 150, h * .635, 210, h * .555, .1), note(['Me', '(Foreground)'], 175, h * .86, 330, h * .80, -.2)]
      : [note(['Site list'], 640, h * .06, 552, h * .13, .2), note(['Red textured', 'background'], 920, h * .13, 900, h * .33, -.2), note(['Me', '(Foreground)'], 660, h * .60, 742, h * .70, .2), note(['Headline'], 330, h * .945, 250, h * .86, .2)];
    el.notes.innerHTML = [...own, ...all].join('');
  };

  const paint = (p, side) => { if (side === 'pencil') { el.sketch.src = `./media/${p.id}/sketch.webp`; el.big2.innerHTML = big(p); annotate(p); } else { el.shot.src = `./media/${p.id}/home.webp`; el.shot.alt = `The ${p.name} home page`; el.big.innerHTML = big(p); } };
  const centre = smooth => { const b = btns[at].parentElement; list.scrollTo({ top: b.offsetTop - (list.clientHeight - b.offsetHeight) / 2, behavior: smooth && !calm ? 'smooth' : 'auto' }); };
  const ready = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; setTimeout(r, 1500); });

  const pick = async (i, quiet) => {
    if (i === at) return; const old = projects[at], p = projects[i]; at = i; free = true;
    btns.forEach((b, j) => { j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); centre(!quiet);
    el.play.setAttribute('aria-label', `Watch the ${p.name} walkthrough`);
    const a = $(`#case-${old.id}`), b = $(`#case-${p.id}`); a.classList.remove('is-on'); b.classList.add('is-on');
    if (!calm) gsap.fromTo(b.children, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .07, clearProps: 'all', overwrite: true });
    tl?.kill(); ScrollTrigger.refresh();
    if (calm) { paint(p, 'pencil'); paint(p, 'live'); return; }
    await Promise.all([ready(`./media/${p.id}/sketch.webp`), ready(`./media/${p.id}/home.webp`)]); if (at !== i) return;
    // rub it out, sketch the new one, ink it in
    tl = gsap.timeline(); if (st.w < .02) set(0); else { tl.add(() => paint(p, 'pencil')); tl.to(st, { w: 0, duration: .55 * st.w + .1, ease: 'power2.inOut', onUpdate: () => set(st.w) }); }
    tl.add(() => { if (st.w === 0) paint(p, 'pencil'); paint(p, 'live'); }).fromTo($$('path', el.notes), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, stagger: .03, ease: 'power2.out' }, '<').to(st, { w: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: () => set(st.w) }, '<.35');
  };
  btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  el.play.addEventListener('click', () => reel(at));
  $$('.study__nav button').forEach(b => b.addEventListener('click', () => { goTo(pz.getBoundingClientRect().top + scrollY - (innerHeight - pz.offsetHeight) / 2, { duration: 1 }); pick(+b.dataset.go); }));

  /* drag the pencil */
  const from = x => { const r = pz.getBoundingClientRect(); set(clamp((x - r.left) / r.width)); };
  grip.addEventListener('pointerdown', e => { free = true; tl?.kill(); grip.setPointerCapture(e.pointerId); const mv = v => from(v.clientX), up = () => { grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up); }; grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up); });
  grip.addEventListener('keydown', e => { const d = { ArrowRight: .05, ArrowLeft: -.05, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); free = true; tl?.kill(); set(clamp(st.w + d)); } });

  const setup = () => { annotate(projects[at]); centre(false); }; setup(); document.fonts?.ready.then(setup); let rw = 0; new ResizeObserver(() => { if (pz.clientWidth !== rw) { rw = pz.clientWidth; setup(); } }).observe(pz);

  const phone = p => { const img = $('.study.is-on .phone img'); if (!img) return; const view = img.parentElement.clientHeight - 14, max = Math.min(1 - view / img.offsetHeight, 2.4 * view / img.offsetHeight); img.style.setProperty('--sc', (clamp(max) * 100 * p).toFixed(2)); };
  if (calm) return;
  set(0);
  ScrollTrigger.create({ trigger: pz, start: 'top 62%', end: 'center 47%', scrub: true, onUpdate: s => { if (!free) set(clamp(s.progress * 1.04 - .01)); }, onLeave: () => { if (!free) { set(1); } }, onLeaveBack: () => { if (!free) set(0); } });
  ScrollTrigger.create({ trigger: '.studies', start: 'top 70%', end: 'bottom 55%', scrub: true, onUpdate: s => phone(s.progress) });
  ink('.case__by', 'top 82%');
}
