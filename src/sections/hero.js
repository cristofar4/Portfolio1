import gsap from 'gsap';
import { $, $$, calm, small } from '../lib/env.js';
import { portrait, roomLight, everyFrame, follow } from '../lib/studio.js';

export default function hero() {
  const sec = $('.hero'), root = document.documentElement, letters = $$('.hero .word b'), lines = $$('.hero .ln > span');
  const rest = [$('.hero__sub'), $('.hero__cta')], nav = $('.nav'), around = $('.hero__around'), ax = around.getContext('2d');
  const room = roomLight($('.hero__bg')), swing = follow(0, .85, .5), sweep = follow(2, .5, .22);
  const me = portrait($('.hero__me'), { max: 1300, off: () => scrollY > innerHeight * 1.42, move: o => { swing(o); sweep(o); } });
  const [red, amber, top] = me.m.lights, st = { p: 0 };

  around.width = 200; around.height = 125;
  everyFrame(t => {
    if (scrollY > innerHeight * 1.42) return;
    room.draw(calm ? 3 : t);
    if (st.p > 0) { ax.drawImage(room.canvas || $('.hero__bg'), 0, 0, 200, 125); ax.fillStyle = 'rgba(255,255,255,.42)'; for (const [x, y] of [[4, 26], [2, 58], [196, 30]]) { ax.beginPath(); ax.ellipse(x, y, 7, 13, 0, 0, 7); ax.fill(); } }
  });

  /* the lights come on */
  red.k = amber.k = top.k = 0; room.I = 0;
  gsap.set(letters, { yPercent: 112 }); gsap.set(lines, { yPercent: 115 }); gsap.set(rest, { autoAlpha: 0, y: 18 }); gsap.set(nav, { autoAlpha: 0 });
  root.classList.add('is-set');
  const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .to(red, { keyframes: [{ k: .75, duration: .05 }, { k: .08, duration: .09 }, { k: .9, duration: .05 }, { k: .35, duration: .07 }, { k: 1, duration: .5 }], ease: 'none' }, .15)
    .to(room, { I: 1, duration: 1.8, ease: 'power2.out' }, .2)
    .to(letters, { yPercent: 0, duration: 1.25, stagger: { each: .075, from: 'center' } }, .32)
    .to(amber, { keyframes: [{ k: .8, duration: .05 }, { k: .1, duration: .1 }, { k: 1, duration: .6 }], ease: 'none' }, .62)
    .to(top, { k: 1, duration: 1.4, ease: 'power2.out' }, .9)
    .to(lines, { yPercent: 0, duration: 1.1, stagger: .1 }, .85)
    .to(rest, { autoAlpha: 1, y: 0, duration: 1, stagger: .1 }, 1.15)
    .to(nav, { autoAlpha: 1, duration: .8, ease: 'power1.out', clearProps: 'all' }, 1.1);
  let gone = false; const go = () => { if (gone) return; gone = true; calm ? intro.progress(1) : intro.play(); };
  Promise.all([new Promise(r => { me.ready = r; }), document.fonts?.ready]).then(go); setTimeout(go, root.classList.contains('no-gl') ? 150 : 2600);

  if (calm) return;
  /* scrolling pulls the camera back: the room becomes the framed picture */
  gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${innerHeight * .95}`, scrub: true, onUpdate: s => { st.p = s.progress; } }, defaults: { ease: 'none' } })
    .fromTo('.hero__frame', { scale: 1, borderRadius: 0 }, { scale: () => small() ? .88 : .84, borderRadius: () => small() ? 28 : 34, duration: 1, ease: 'power1.inOut' }, 0)
    .fromTo('.hero__copy', { y: 0, opacity: 1 }, { y: () => -innerHeight * .10, opacity: 0, duration: .5 }, .06)
    .fromTo('.hero__me', { scale: 1, y: 0 }, { scale: 1.13, y: () => innerHeight * .035, duration: 1 }, 0)
    .fromTo('.hero .word span', { x: 0 }, { x: i => (i - (letters.length - 1) / 2) * innerWidth * .026, duration: 1 }, 0)
    .fromTo(amber, { k: 1 }, { k: 2.1, duration: 1, immediateRender: false }, .1)
    .fromTo(red, { k: 1 }, { k: .55, duration: 1, immediateRender: false }, .1);
}
