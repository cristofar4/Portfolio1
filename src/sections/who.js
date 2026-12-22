import gsap from 'gsap';
import { $, $$, calm, pointer, touch } from '../lib/env.js';
import { portrait, everyFrame, follow } from '../lib/studio.js';

export default function who() {
  const sec = $('.who'), glass = $('.glass'), inn = $('.glass__in'), hands = $('.who__hands canvas');
  const swing = follow(0, .28, .22), sweep = follow(1, .28, .22), me = portrait($('.who__me'), { max: 1300, move: o => { swing(o); sweep(o); } }); me.copies.push(hands);
  const [warm, cool, front] = me.m.lights;
  everyFrame(() => { const r = sec.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; glass.style.setProperty('--gx', ((pointer.x - .5) * 2 * (touch ? .7 : 1)).toFixed(3)); glass.style.setProperty('--gy', ((pointer.y - .5) * 2 * (touch ? .5 : 1)).toFixed(3)); });

  $('[data-share]').addEventListener('click', async e => {
    const b = e.currentTarget, d = { title: document.title, url: location.href.split('#')[0] };
    if (navigator.share) try { return await navigator.share(d); } catch (err) { if (err.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(d.url); b.classList.add('done'); b.setAttribute('aria-label', 'Link copied'); setTimeout(() => { b.classList.remove('done'); b.setAttribute('aria-label', 'Share this page'); }, 1800); } catch { /* the browser said no */ }
  });
  if (calm) return;

  // left lamp, right lamp, then the glass comes up into my hands
  warm.k = cool.k = front.k = 0; me.dirty = true;
  gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 60%', end: 'top -38%', scrub: .6 }, defaults: { ease: 'none' } })
    .to(warm, { k: 1, duration: .3 }, .05).to(cool, { k: 1, duration: .3 }, .25).to(front, { k: 1, duration: .4 }, .4)
    .fromTo(inn, { yPercent: 118, rotateZ: -5, opacity: .0 }, { yPercent: 0, rotateZ: 0, opacity: 1, duration: .62, ease: 'power3.out' }, .38);
  $$('[data-count]').forEach(d => { const n = +d.dataset.count, o = { v: 0 }; gsap.to(o, { v: n, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top -5%', once: true }, onStart: () => { d.textContent = 0; }, onUpdate: () => { d.textContent = Math.round(o.v); } }); });
}
