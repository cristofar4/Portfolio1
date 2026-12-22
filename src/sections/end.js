import gsap from 'gsap';
import { $, $$, calm } from '../lib/env.js';
import { roomLight, everyFrame } from '../lib/studio.js';
import { ink } from '../lib/ink.js';

export default function end() {
  const foot = $('.foot'), room = roomLight($('.foot__bg'), 320, 200);
  let near = false; new IntersectionObserver(([e]) => { near = e.isIntersecting; }, { rootMargin: '10% 0px' }).observe(foot);
  everyFrame(t => { if (near) room.draw(calm ? 3 : t); });
  if (calm) return;
  ink('.dms__h', 'top 70%', .75);
  gsap.fromTo($$('.foot__word b'), { yPercent: 112 }, { yPercent: 0, duration: 1.2, stagger: { each: .07, from: 'center' }, ease: 'expo.out', scrollTrigger: { trigger: '.foot__word', start: 'top 98%' } });
}
