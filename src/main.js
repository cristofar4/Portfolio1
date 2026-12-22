import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $, $$, calm, clamp, touch } from './lib/env.js';
import { boot, run, holdLights } from './lib/studio.js';
import hero from './sections/hero.js';
import laptop from './sections/laptop.js';
import wall from './sections/wall.js';
import cases from './sections/cases.js';
import tunes from './sections/tunes.js';
import who from './sections/who.js';
import end from './sections/end.js';
import reel from './sections/reel.js';
import film from './sections/film.js';

window.__up = true;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
history.scrollRestoration = 'manual';
boot();

/* smooth scroll with a mouse, native scroll on touch */
export let lenis = null;
if (!calm && !touch) {
  lenis = new Lenis({ lerp: .11, wheelMultiplier: 1, virtualScroll: d => { app.wheel?.(d); return true; } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const goTo = (y, o = {}) => { y = typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY; if (lenis) lenis.scrollTo(y, { duration: 1.5, easing: t => 1 - Math.pow(1 - t, 4), force: true, ...o }); else scrollTo({ top: y, behavior: calm || o.immediate ? 'auto' : 'smooth' }); };
const hold = on => { if (lenis) on ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; holdLights(on); dispatchEvent(new CustomEvent('hold', { detail: on })); };
// exact scroll position. Browsers round it to whole pixels, too coarse for reading a long website on the small laptop screen, so the rest is remembered here
let nudge = 0, set = 0;
const at = () => (lenis ? lenis.animatedScroll : scrollY) + nudge, target = () => (lenis ? lenis.targetScroll : at());
const put = y => { nudge = 0; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); set = scrollY; nudge = clamp(y - set, -1, 1); };
addEventListener('scroll', () => { if (Math.abs(scrollY - set) > 1) nudge = 0; }, { passive: true });
const app = { goTo, hold, at, target, put };

/* navigation */
const nav = $('.nav'), menu = $('.menu'), shut = () => { if (menu.open) { menu.close(); hold(false); } };
$('.nav__menu').addEventListener('click', () => { $$('nav a', menu).forEach((a, i) => a.style.setProperty('--i', i)); menu.showModal(); hold(true); });
$('.menu__x').addEventListener('click', shut); menu.addEventListener('cancel', () => hold(false));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const to = document.getElementById(a.hash.slice(1)); if (!to) return;
  e.preventDefault(); shut(); goTo(to.id === 'top' ? 0 : to.getBoundingClientRect().top + scrollY + 1); try { history.replaceState(null, '', to.id === 'top' ? location.pathname : a.hash); } catch { /* some embedded viewers refuse */ }
});
const toned = $$('[data-tone]:not(.nav)'), navLinks = $$('.nav__links a');
const onScroll = () => {
  nav.classList.toggle('is-bar', scrollY > 24);
  let tone = 'dark', id = ''; for (const s of toned) { const r = s.getBoundingClientRect(); if (r.top <= 44) { tone = s.dataset.tone; id = s.id; } }
  if (nav.dataset.tone !== tone) nav.dataset.tone = tone;
  for (const a of navLinks) a.hash.slice(1) === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
};
addEventListener('scroll', onScroll, { passive: true });

/* keyboard: a pinned button counts as on screen for the browser even when the next sheet covers it, so bring its scene back */
document.addEventListener('focusin', ({ target: t }) => {
  const s = t.matches(':focus-visible') && t.closest('main > section'); if (!s) return;
  requestAnimationFrame(() => { const r = t.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('main > section'); if (top && top !== s) goTo(s, { immediate: true }); });
});

app.reel = reel(app);
hero(app); laptop(app); wall(app); cases(app); tunes(app); who(app); end(app); film(app);
run(); onScroll();
document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => { ScrollTrigger.refresh(); if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) goTo(t.getBoundingClientRect().top + scrollY + 1, { immediate: true }); } });
