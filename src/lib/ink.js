import gsap from 'gsap';
import { $, $$ } from './env.js';
// red marker underline: one stroke, lift, second stroke
export const ink = (sel, start, d = .6) => gsap.fromTo($$('.ink svg', $(sel)), { clipPath: 'inset(-60% 100% -60% -2%)' }, { clipPath: 'inset(-60% -2% -60% -2%)', duration: d, stagger: d * .75, ease: 'power2.inOut', scrollTrigger: { trigger: sel, start } });
