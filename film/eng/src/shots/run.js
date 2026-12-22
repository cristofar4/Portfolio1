// 30-34 s. Eleven more, one on every hit of the music. One camera, no cuts: it whips, dives, drops and rolls from site to site.
import { T, V, ASP, R, clamp, lerp, mix, ramp, hit, kf, wob, RAD, TAU, drawn, Reel, E } from '../core.js';
import { letters, title, pose } from '../type.js';
import { slabGeo, studio } from '../set.js';
import { SITES } from '../sites.js';

const IDS = ['pearl', 'palmseed', 'lodgeme', 'lumora', 'sentra', 'vyra', 'horizon', 'mova', 'aureon', 'speckdec', 'fitpulse'], STEP = .375;
// how the camera leaves the last one: offset to the next stage, and how far it has rolled when it lands
const MOVE = [[0, 0, 0, 0], [11, 0, 0, 0], [0, -8.5, 0, 0], [0, 0, -9, .5], [-11, 0, 0, 0], [0, 8.5, 0, 0], [0, 0, -9, -.5], [11, 0, 0, 0], [0, -8.5, 0, 0], [0, 0, -9, .5], [-11, 0, 0, 0]];
export default async A => {
  const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(V ? 50 : 36, ASP, .05, 60), D = V ? 6.5 : 3.75, lin = h => new T.Color(h);
  scene.environment = studio(R, [[[-4, 4, 4], 4, 4, [1, 1, 1], 5], [[4, 0, 4], 2, 5, [1, .95, .9], 3], [[0, -4, 3], 6, 2, [1, 1, 1], 1.4]]);
  const geo = slabGeo(3.28, 2.08, .09, .07, .012), dark = new T.MeshStandardMaterial({ color: 0x0b0c0f, roughness: .35, metalness: .3 }), P = new T.Vector3(), st = [];
  for (let i = 0; i < IDS.length; i++) {
    const [name, c0, c1, n] = SITES[IDS[i]], g = new T.Group(); P.add(new T.Vector3(...MOVE[i].slice(0, 3))); g.position.copy(P); scene.add(g);
    const reel = new Reel(k => `plates/m-${IDS[i]}/${String(k).padStart(3, '0')}.jpg`, n, { ani: 8 }), page = new T.Mesh(new T.PlaneGeometry(3.2, 2), new T.MeshBasicMaterial({ map: reel.tex })), body = new T.Group(), sl = new T.Mesh(geo, dark); sl.position.z = -.004; body.add(sl, page); g.add(body);
    // the room: the site's own colours, with its name running through it
    const a = lin(c0), b = lin(c1), room = new T.Mesh(new T.PlaneGeometry(V ? 9 : 13, V ? 13 : 9), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: a }, b: { value: b }, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 a,b;uniform float k;void main(){float d=length(v*vec2(1.,1.));vec3 c=mix(a*1.15,b*.8,smoothstep(0.,.85,length(v-vec2(.12,.2))));gl_FragColor=vec4(c*k,smoothstep(1.,.62,max(abs(v.x),abs(v.y))));}' })); room.position.z = -2.2; room.renderOrder = -3; g.add(room);
    const rows = []; const nr = V ? 9 : 4, rh = V ? 1.24 : 1.42, tex = drawn(2048, 256, (x, w, h) => { x.clearRect(0, 0, w, h); let s = 250; x.font = `900 ${s}px Inter`; x.letterSpacing = '-8px'; const tw = x.measureText(name + ' ').width, reps = Math.max(2, Math.round(w / tw)), k = w / (tw * reps); x.scale(k, 1); x.fillStyle = '#fff'; x.textBaseline = 'middle'; for (let q = 0; q < reps; q++) x.fillText(name, q * tw, h * .55); }, { ani: 4 }); tex.wrapS = T.RepeatWrapping;
    for (let r = 0; r < nr; r++) { const tt = tex.clone(); tt.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(V ? 9.6 : 13, (V ? 9.6 : 13) / 8 * (V ? 1.0 : .92)), new T.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, color: a.clone().multiplyScalar(1.6), opacity: .34 })); m.position.set(0, ((nr - 1) / 2 - r) * rh, -1.5); m.renderOrder = -2; g.add(m); rows.push(m); }
    const ink = ['lodgeme', 'mova'].includes(IDS[i]), nm = new T.MeshStandardMaterial(ink ? { color: 0x0a0b0e, roughness: .35 } : { color: 0xffffff, roughness: .3, emissive: 0xffffff, emissiveIntensity: .30 }), word = letters(name, nm, { size: 1, depth: .22, bevel: .014, track: -.02, seg: 6 }); word.k = V ? 2.9 / word.width : Math.min(2.72 / word.width, .56); word.scale.setScalar(word.k); if (V) word.position.set(0, i % 2 ? 1.32 : -1.30 - word.k, .55); else word.position.set(-1.70 + word.width * word.k / 2, i % 2 ? .90 - word.k : -.90, .62); g.add(word);
    st.push({ g, body, room, rows, word, reel, at: A + i * STEP, roll: MOVE[i][3], move: MOVE[i], p: P.clone(), side: i % 2 ? 1 : -1 });
  }
  const nums = st.map((s, i) => { const n = title(String(i + 5).padStart(2, '0'), { px: V ? 170 : 150, w: 800, x: V ? 455 : 850, y: V ? 700 : -475, align: 'right' }); over.add(n); return n; });
  // where the camera is while it holds on site i
  const hold = (i, t) => { const s = st[clamp(i, 0, st.length - 1)], q = (t - s.at) / STEP, e = lerp(1.0, .93, clamp(q)), sd = s.side; const c = s.p.clone().add(new T.Vector3((V ? .10 : .34) * sd * (1 - q * .9), (V ? .12 : .16) * (i % 3 - 1) * (1 - q), D * e)); if (i < 0) c.add(new T.Vector3(-9, 0, 0)); const l = s.p.clone().add(new T.Vector3(0, 0, .1)); if (i < 0) l.add(new T.Vector3(-9, 0, 0)); return [c, l]; };
  const LEAVE = .150, LAND = .055, up = new T.Vector3();
  const update = t => {
    const f = (t - A) / STEP, i = clamp(Math.floor(f), 0, IDS.length - 1); let a = i, b = i, u = 0; const nxt = st[i + 1]?.at ?? 1e9;
    if (t > nxt - LEAVE) { a = i; b = i + 1; u = (t - nxt + LEAVE) / (LEAVE + LAND); } else if (t < st[i].at + LAND) { a = i - 1; b = i; u = (t - st[i].at + LEAVE) / (LEAVE + LAND); }
    const e = a === b ? 0 : E.io5(clamp(u)), [pa, la] = hold(a, t), [pb, lb] = hold(b, t), dive = b > 0 && st[b].move[2] !== 0; cam.position.copy(pa).lerp(pb, e); const L = la.lerp(lb, e); if (dive) { const m = Math.sin(Math.PI * e); cam.position.x += m * .0; }
    const rl = a === b ? 0 : st[b].roll * Math.sin(Math.PI * clamp(u)) * 2.2; cam.up.set(Math.sin(rl + .02 * wob(t * 2, 4)), Math.cos(rl), 0); if (dive) L.z = Math.min(L.z, cam.position.z - 2); cam.lookAt(L); cam.fov = (V ? 50 : 36) + (a === b ? 0 : 9 * Math.sin(Math.PI * clamp(u)));
    cam.lens = { a: .012, f: D };
    st.forEach((s, k) => {
      const near = k === a || k === b, q = t - s.at; s.g.visible = near && !(dive && k === a && cam.position.z < s.p.z + .25); if (!s.g.visible) return;
      const land = E.outX(clamp((q + .06) / .22)); s.body.scale.setScalar(lerp(1.16, 1, land)); s.body.rotation.set(lerp(.10, .0, land), s.side * lerp(.34, .10, land) + s.side * -.12 * clamp(q / STEP), s.side * lerp(-.05, -.012, land));
      s.room.material.uniforms.k.value = 1 + .35 * hit(q, 9) * (q > 0 ? 1 : 0); s.rows.forEach((m, r) => { m.material.map.offset.x = (r % 2 ? 1 : -1) * (t * .30) + r * .37; });
      s.word.letters.forEach((m, j) => { const z = clamp((q + .035 - j * .010) / .17), e2 = E.back(z); m.position.y = -1.3 * (1 - e2); m.rotation.x = (1 - e2) * .9; m.visible = z > 0; });
    });
    nums.forEach((n, k) => { const q = t - st[k].at; n.visible = k === i; if (n.visible) pose(n, () => ({ sl: k ? 1.02 * (1 - E.outX(clamp((q + .0) / .16))) : 0, col: 1.15 })); });
  };
  return { scene, over, cam, n: t => { const i = clamp(Math.floor((t - A) / STEP), 0, 10), q = t - st[i].at; return q < .07 || q > STEP - .16 ? 26 : 10; }, shutter: .55,
    async load(t) { for (const s of st) if (t > s.at - .2 && t < s.at + .55) await s.reel.at(1 + (t - s.at + .2) * 30); else if (s.reel.i < 0 && t > s.at - .5) await s.reel.at(1); }, update,
    post: t => { const i = clamp(Math.floor((t - A) / STEP), 0, 10), q = t - st[i].at; return { expo: 1 + .16 * hit(q, 12), bloom: .36, vig: .34, con: .14, sat: 1.08, ca: .004 + .010 * hit(q, 14) + .008 * ramp(q, STEP - .12, STEP), grain: .026 }; } };
};
