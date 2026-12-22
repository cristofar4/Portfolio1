export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none)').matches;
export const small = () => innerWidth <= 760 || innerHeight > innerWidth * 1.15;
export const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => (v / 255) ** 2.2); };
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// pointer in viewport fractions, eased. On phones it drifts by itself so the light still moves.
export const pointer = { x: .5, y: .4, tx: .5, ty: .4, live: false };
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; pointer.live = true; pointer.tx = e.clientX / innerWidth; pointer.ty = e.clientY / innerHeight; }, { passive: true });
export const stepPointer = (t, dt) => {
  if (!pointer.live && !calm) { pointer.tx = .5 + Math.sin(t * .55) * .42; pointer.ty = .4 + Math.sin(t * .37 + 1) * .22; }
  const k = 1 - Math.exp(-dt * 5); pointer.x += (pointer.tx - pointer.x) * k; pointer.y += (pointer.ty - pointer.y) * k;
};
