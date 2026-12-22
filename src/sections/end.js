import gsap from 'gsap';
import { $, $$, calm } from '../lib/env.js';
import { portrait, roomLight, everyFrame, follow } from '../lib/studio.js';
import { ink } from '../lib/ink.js';

export default function end() {
  const foot = $('.foot'), room = roomLight($('.foot__bg'), 320, 200);
  let near = false; new IntersectionObserver(([e]) => { near = e.isIntersecting; }, { rootMargin: '10% 0px' }).observe(foot);
  everyFrame(t => { if (near) room.draw(calm ? 3 : t); });

  const swing = follow(1, .4, .25), face = $('.box__me'); portrait(face, { max: 800, move: swing, off: () => !face.offsetWidth });

  /* contact box: turn the answers into one ready-made message */
  const form = $('.box__form');
  form?.addEventListener('submit', e => {
    e.preventDefault(); const d = form.dataset, name = $('#f-name').value.trim(), need = $('[name=f-need]:checked', form)?.value, text = $('#f-text').value.trim(), by = e.submitter?.value || (d.wa ? 'wa' : 'mail');
    const what = !need || need === 'Something else' ? 'a website' : `${/^[aeiou]/i.test(need) ? 'an' : 'a'} ${need.toLowerCase()}`, msg = `Hi ${d.to}${name ? `, I'm ${name}` : ''}. I need ${what}.${text ? `\n\n${text}` : ''}`;
    const url = by === 'wa' ? `https://wa.me/${d.wa}?text=${encodeURIComponent(msg)}` : `mailto:${d.mail}?subject=${encodeURIComponent(need && need !== 'Something else' ? need : 'A new website')}&body=${encodeURIComponent(msg)}`;
    const a = Object.assign(document.createElement('a'), { href: url, target: by === 'wa' ? '_blank' : '_self', rel: 'noopener' }); a.click();
  });
  $$('[data-copy]').forEach(b => { const was = b.getAttribute('aria-label'); b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.classList.add('done'); b.setAttribute('aria-label', 'Copied'); setTimeout(() => { b.classList.remove('done'); b.setAttribute('aria-label', was); }, 1800); } catch { /* the browser said no */ } }); });

  if (calm) return;
  gsap.from('.box', { y: 90, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.box', start: 'top 88%', once: true } });
  ink('.dms__h', 'top 70%', .75);
  gsap.fromTo($$('.foot__word b'), { yPercent: 112 }, { yPercent: 0, duration: 1.2, stagger: { each: .07, from: 'center' }, ease: 'expo.out', scrollTrigger: { trigger: '.foot__word', start: 'top 98%' } });
}
