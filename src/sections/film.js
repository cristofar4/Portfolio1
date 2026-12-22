import gsap from 'gsap';
import { $, $$, calm, clamp, mmss, touch } from '../lib/env.js';
import { everyFrame } from '../lib/studio.js';

/* the film: a moving poster on the page, and a full-screen player with sound */
const CUT = { wide: { w: 1920, h: 1080, av1: 'av01.0.08M.10', rate: 2.4e6 }, tall: { w: 720, h: 1280, av1: 'av01.0.05M.08', rate: 1.2e6 } };
const cut = () => (innerHeight > innerWidth ? 'tall' : 'wide');

export default function film({ hold }) {
  const box = $('.film'), v = $('video', box), track = $('track', box), cap = $('.film__cap'), el = Object.fromEntries(['x', 'go', 'again', 'play', 'seek', 'now', 'cc', 'sound', 'full'].map(k => [k, $(`[data-fm=${k}]`, box)]));
  const LEN = el.seek.max / 10; // seconds
  let on = false, now = '', seen = 0, dragging = false, waits = 0;

  /* the small modern file where the device plays it smoothly, the ordinary one everywhere else */
  const light = {};
  for (const [k, c] of Object.entries(CUT)) {
    const type = `video/mp4; codecs="${c.av1},opus"`; if (!v.canPlayType(type)) continue;
    if (!navigator.mediaCapabilities) { light[k] = true; continue; }
    navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: `video/mp4; codecs="${c.av1}"`, width: c.w, height: c.h, bitrate: c.rate, framerate: 30 } }).then(r => { light[k] = r.supported && r.smooth && (r.powerEfficient || !touch || k === 'tall'); }, () => {}); // full HD on a phone only with the chip for it
  }
  const load = (k, t = 0, go = true) => { now = k; v.src = `./film/chris-${k}${light[k] ? '-av1' : ''}.mp4`; if (t) v.currentTime = t; if (go) v.play().catch(() => {}); };
  v.addEventListener('error', () => { if (!on || !light[now]) return; light[now] = false; load(now, v.currentTime); });

  const wake = () => { seen = performance.now(); box.classList.remove('idle'); };
  const open = e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); on = true; box.classList.remove('done'); hold(true); track.track.mode = 'hidden'; box.showModal(); el.play.focus({ preventScroll: true }); wake(); load(cut()); };
  const close = () => { if (!on) return; on = false; v.pause(); v.removeAttribute('src'); v.load(); if (document.fullscreenElement) document.exitFullscreen(); if (box.open) box.close(); hold(false); };
  const toggle = () => { if (v.ended) v.currentTime = 0; v.paused ? v.play().catch(() => {}) : v.pause(); };
  const jump = t => { v.currentTime = clamp(t, 0, v.duration || LEN); box.classList.remove('done'); paint(); };
  const paint = () => {
    const d = v.duration || LEN, t = v.currentTime, b = v.buffered; el.seek.style.setProperty('--p', (t / d).toFixed(4)); el.seek.style.setProperty('--buf', b.length ? Math.min(1, b.end(b.length - 1) / d).toFixed(3) : 0);
    if (!dragging) el.seek.value = Math.round(t * 10); el.seek.setAttribute('aria-valuetext', `${mmss(t)} of ${mmss(LEN)}`); if (el.now.textContent !== mmss(t)) el.now.textContent = mmss(t);
  };
  $$('[data-film]').forEach(a => a.addEventListener('click', open));

  v.addEventListener('play', () => { box.classList.add('playing'); box.classList.remove('done'); el.play.setAttribute('aria-label', 'Pause'); wake(); });
  v.addEventListener('pause', () => { box.classList.remove('playing'); el.play.setAttribute('aria-label', 'Play'); wake(); });
  v.addEventListener('waiting', () => { waits = setTimeout(() => box.classList.add('wait'), 300); });
  for (const n of ['playing', 'pause', 'emptied']) v.addEventListener(n, () => { clearTimeout(waits); box.classList.remove('wait'); });
  v.addEventListener('ended', () => { box.classList.add('done'); wake(); el.go.focus({ preventScroll: true }); });
  el.play.onclick = toggle; el.x.onclick = close; el.go.onclick = close; el.again.onclick = () => { jump(0); v.play(); el.play.focus({ preventScroll: true }); };
  el.seek.oninput = () => { dragging = true; jump(el.seek.value / 10); }; el.seek.onchange = () => { dragging = false; };
  el.sound.onclick = () => { v.muted = !v.muted; }; v.addEventListener('volumechange', () => el.sound.setAttribute('aria-pressed', !v.muted));

  /* subtitles are drawn by the page, so they look the same everywhere and move out of the way of the buttons */
  const say = () => { const c = [...(track.track.activeCues || [])].map(c => c.text).join('\n'); cap.innerHTML = ''; if (c && el.cc.getAttribute('aria-pressed') === 'true') cap.append(Object.assign(document.createElement('span'), { textContent: c })); };
  track.track.addEventListener('cuechange', say); el.cc.onclick = () => { el.cc.setAttribute('aria-pressed', el.cc.getAttribute('aria-pressed') !== 'true'); say(); };

  /* real full screen where there is one; an iPhone has its own */
  if (!box.requestFullscreen && !v.webkitEnterFullscreen) el.full.hidden = true;
  el.full.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().catch(() => {}); else { track.track.mode = el.cc.getAttribute('aria-pressed') === 'true' ? 'showing' : 'hidden'; v.webkitEnterFullscreen(); } };
  v.addEventListener('webkitendfullscreen', () => { track.track.mode = 'hidden'; });

  // the buttons step aside while the film plays. A tap brings them back, the next tap pauses
  let slept = false;
  box.addEventListener('pointerdown', () => { slept = box.classList.contains('idle'); wake(); }, true);
  box.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') wake(); });
  v.addEventListener('click', () => { if (!slept || matchMedia('(hover: hover)').matches) toggle(); });
  box.addEventListener('cancel', e => { e.preventDefault(); close(); });
  box.addEventListener('keydown', e => {
    wake(); const k = e.key.toLowerCase(), t = v.currentTime;
    if (k === 'arrowright') jump(t + 5); else if (k === 'arrowleft') jump(t - 5); else if (k === 'k' || (k === ' ' && !e.target.closest('button,a'))) toggle(); else if (k === 'm') el.sound.click(); else if (k === 'c') el.cc.click(); else if (k === 'f') el.full.click(); else return;
    e.preventDefault();
  });
  addEventListener('resize', () => { if (on && cut() !== now && !box.classList.contains('done')) load(cut(), v.currentTime, !v.paused); }); // turned the phone: same moment, other cut
  // a weak chip that keeps dropping frames gets the ordinary file instead, at the same moment
  const weak = () => { const q = light[now] && v.getVideoPlaybackQuality?.(); if (!q || q.totalVideoFrames < 90 || q.totalVideoFrames > 300 || q.droppedVideoFrames < q.totalVideoFrames * .3) return; light[now] = false; load(now, v.currentTime, !v.paused); };
  everyFrame(() => { if (!on) return; paint(); weak(); if (!v.paused && performance.now() - seen > 2600 && !dragging && !box.querySelector('.film__ctl :focus-visible:not([data-fm=play])')) box.classList.add('idle'); });

  /* the poster comes alive when it is on screen */
  const loop = $('.cine video'); let near = false, held = false, which = '';
  const live = () => {
    if (calm || navigator.connection?.saveData) return;
    if (!near || held) { loop.pause(); return; }
    if (which !== cut()) { which = cut(); loop.classList.remove('is-on'); loop.src = `./film/loop-${which}.mp4`; }
    loop.play().catch(() => {});
  };
  loop.addEventListener('playing', () => loop.classList.add('is-on'));
  new IntersectionObserver(([e]) => { near = e.isIntersecting; live(); }, { rootMargin: '30% 0px' }).observe(loop);
  addEventListener('hold', e => { held = e.detail; live(); }); addEventListener('resize', () => { if (near) live(); });
  if (calm) return;
  gsap.fromTo('.cine__pic', { scale: 1.22 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cine', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.from('.cine h2>span', { yPercent: 112, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cine', start: 'top 42%' } });
}
