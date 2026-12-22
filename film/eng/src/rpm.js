// How the engine is driven in the film. The needle, the shake, the bouncing letters and the sound all read this one curve.
// The physics are the ones on the Prestige site.
const T0 = 26, N = 240, LEN = 5; export const PEDAL = [[27.92, 28.2], [28.42, 29.94]]; const R = [], P = []; { let r = 0, cut = 0; for (let i = 0; i <= LEN * N; i++) { const t = T0 + i / N, on = PEDAL.some(([a, b]) => t >= a && t < b), dt = 1 / N; if (on) r += (1.06 - r) * dt * 2.4; else r += (0 - r) * dt * 1.7; let v = r; if (r >= 1) { r = Math.min(r, 1.0); cut += dt; v = Math.floor(cut / .07) % 2 ? .965 : 1; } R.push(v); P.push(on ? 1 : 0); } }
const at = (A, t) => { const x = (t - T0) * N; if (x <= 0) return A[0]; if (x >= A.length - 1) return A[A.length - 1]; const i = Math.floor(x); return A[i] + (A[i + 1] - A[i]) * (x - i); };
export const rpm = t => at(R, t), pedal = t => at(P, t);
