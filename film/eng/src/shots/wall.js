// 34-42 s. The fifteen snap into one wall. In front of it, the one person who made them.
import { T, V, ASP, R, clamp, lerp, mix, ramp, spring, hit, kf, fly, rng, wob, disk, RAD, TAU, Reel, E } from '../core.js';
import { letters } from '../type.js';
import { me, light } from '../me.js';
import { herd, floor, dust, studio } from '../set.js';

export default async A => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(V ? 50 : 36, ASP, .05, 80); scene.fog = new T.FogExp2(0x020306, .02);
  const atlas = new Reel(i => `plates/atlas/${String(i).padStart(3, '0')}.jpg`, 240, { ani: 8 }), big = new Reel(k => `plates/m-fitpulse/${String(k).padStart(3, '0')}.jpg`, 26, { ani: 8 }); await atlas.at(1); await big.at(12);
  // the wall: a shallow curve, 5 x 3 on the wide frame, 3 x 5 on the tall one. FitPulse, the last one we saw, is the first brick.
  const C = V ? 3 : 5, RW = V ? 5 : 3, S = V ? 1.24 : 1.42, GX = S * 1.6 + .09, GY = S + .09, RAD0 = V ? 14 : 9.5, spots = []; for (let r = 0; r < RW; r++) for (let c = 0; c < C; c++) { const a = (c - (C - 1) / 2) * GX / RAD0; spots.push({ x: Math.sin(a) * RAD0, y: ((RW - 1) / 2 - r) * GY, z: RAD0 - Math.cos(a) * RAD0, a: -a, c, r, d: Math.hypot((c - (C - 1) / 2) * 1.5, r - (RW - 1) / 2) }); }
  const mid = spots.findIndex(s => s.d === 0), rest = spots.map((s, i) => i).filter(i => i !== mid).sort((a, b) => spots[a].d - spots[b].d || spots[a].x - spots[b].x), cells = [3, 1, 9, 7, 4, 2, 0, 6, 10, 5, 8, 11, 12, 13]; const list = spots.map(() => ({ cell: 0 })); list[mid].cell = 14; rest.forEach((i, k) => { list[i].cell = cells[k]; });
  const black = new T.DataTexture(new Uint8Array([9, 10, 13, 255]), 1, 1); black.needsUpdate = true; const wall = herd(list, atlas.tex, black, { gain: 1 }); scene.add(wall); const Y0 = V ? 3.75 : 2.45, r = rng(77), from = spots.map(s => ({ p: [s.x * 1.7 + (r() - .5) * 5, s.y * 1.6 + (r() - .5) * 4, 7.5 + r() * 3], r: [(r() - .5) * 2.4, (r() - .5) * 3, (r() - .5) * 1.8] }));
  const close = new T.Mesh(new T.PlaneGeometry(1.6 * S * .997, S * .997), new T.MeshBasicMaterial({ map: big.tex, transparent: true })); close.position.set(0, Y0, .004); scene.add(close);
  const fl = floor({ color: 0x05070b, rough: .4, wet: .7, refl: .95, blur: 2.6 }); fl.position.y = 0; scene.add(fl);
  const glowL = new T.PointLight(0x9fb4ff, 0, 14, 1.3); glowL.position.set(0, Y0, 2.6); scene.add(glowL); const key = new T.SpotLight(0xffd9a8, 0, 0, .34, .8, 1.3); scene.add(key, key.target);
  scene.environment = studio(R, [[[-4, 3, 4], 4, 4, [.9, .94, 1], 3], [[4, 1, 3], 2, 5, [1, .85, .7], 3], [[0, 5, 0], 6, 3, [1, 1, 1], 2]]); scene.environmentIntensity = .6;
  // the person
  const H = V ? 3.15 : 2.72, him = await me('barber', H); him.position.set(V ? .35 : 1.78, V ? -.02 : -.30, V ? 5.3 : 4.35); scene.add(him);
  const wm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .32, emissive: 0xffffff, emissiveIntensity: .45 }), mk = (rows, x, y, z, w) => { const g = new T.Group(); let yy = y; for (const s of rows) { const l = letters(s, wm, { size: 1, depth: .16, bevel: .012, track: -.02, align: V ? .5 : 0 }); l.k = w / l.width; l.scale.setScalar(l.k); yy -= l.k; l.position.set(x, yy, z); yy -= .13; g.add(l); } scene.add(g); return g; };
  const t1 = V ? mk(['FIFTEEN', 'WEBSITES.'], 0, 6.55, 3.4, 3.0) : mk(['FIFTEEN', 'WEBSITES.'], -2.35, 3.42, 2.7, 2.95), t2 = V ? mk(['ONE', 'PERSON.'], 0, 6.55, 3.4, 3.0) : mk(['ONE', 'PERSON.'], -2.35, 3.62, 2.7, 2.75);
  const motes = dust(220, [9, 6, 6], .011, 41); motes.position.set(0, 0, 4); scene.add(motes);

  const D0 = (V ? 6.5 * .93 : 3.75 * .93) * S / 2, path = V ? [{ t: A, p: [0, Y0, D0], l: [0, Y0, 0] }, { t: A + 1.9, p: [.35, Y0 + .15, 9.4], l: [0, Y0, 0] }, { t: A + 3.0, p: [-.3, 3.3, 12.0], l: [0, 3.35, 1.5] }, { t: A + 5.2, p: [.12, 3.2, 11.4], l: [0, 3.4, 1.5] }, { t: A + 8, p: [.3, 3.0, 10.2], l: [.08, 3.0, 2] }]
    : [{ t: A, p: [0, Y0, D0], l: [0, Y0, 0] }, { t: A + 1.9, p: [.8, Y0 - .1, 7.4], l: [0, Y0 - .05, 0] }, { t: A + 3.0, p: [-.55, 1.72, 9.9], l: [.05, 2.0, 1.0] }, { t: A + 5.2, p: [-.1, 1.66, 9.4], l: [.1, 1.95, 1.0] }, { t: A + 8, p: [.55, 1.6, 8.3], l: [.55, 1.75, 1.5] }];
  const W1 = A + 2.62, W2 = A + 4.02, lit = A + 4.24; // the words land with the voice
  const update = (t, i, N) => {
    const q = t - A, [jx, jy] = disk((i * 5) % N, N); cam.position.set(...fly(t, path, 'p')); cam.position.x += wob(t, 5) * .02; cam.position.y += wob(t, 9) * .014; cam.up.set(kf(t, [A, 0], [A + 1.1, .07], [A + 3, 0]), 1, 0); cam.lookAt(...fly(t, path, 'l')); cam.fov = kf(t, [A, V ? 50 : 36], [A + 2.4, V ? 50 : 33]);
    cam.lens = { a: kf(t, [A, .008], [A + 2, .012], [A + 3.2, .035]), f: kf(t, [A, D0], [A + 1.9, V ? 9.4 : 7.4], [A + 2.8, cam.position.z - 2.9], [A + 4.0, cam.position.z - 2.9], [A + 4.5, cam.position.z - him.position.z]) };
    const off = k => { const z = t - (A + 6.35 + k * .085); return z < 0 ? 1 : z < .05 ? .15 : z < .09 ? .6 : 0; }, dim = kf(t, [A + 2.2, 1], [A + 2.7, .30], [A + 4, .30], [A + 4.5, .20], [A + 6.2, .20]); let on = 0;
    spots.forEach((s, k) => { const o = k === mid ? -1 : rest.indexOf(k), land = A + .12 + o * .125, z = k === mid ? 1 : clamp((t - land + .26) / .26), e = k === mid ? 1 : E.outC(z), f = from[k], back = k === mid ? 0 : hit(t - land, 7) * (t > land ? 1 : 0), L = off((o + 1) % 15), lv = z <= 0 ? 0 : L; on += (z >= 1 ? L : 0) / 15;
      wall.place(k, [lerp(f.p[0], s.x, e), Y0 + lerp(f.p[1], s.y, e), lerp(f.p[2], s.z, e) - back * .16], [f.r[0] * (1 - e), s.a + f.r[1] * (1 - e), f.r[2] * (1 - e)], z <= 0 ? .0001 : S, lv, back * .55); }); wall.done(); wall.material.userData.u.dim.value = dim; wall.material.userData.u.moonK.value = .12;
    close.material.opacity = 1 - ramp(t, A + .5, A + .95); close.visible = close.material.opacity > 0; close.material.color.setScalar(dim); atlas && 0;
    const wl = on * dim, k1 = ramp(t, lit, lit + .10, 'lin') * (t < A + 7.45 ? 1 : 1 - ramp(t, A + 7.45, A + 7.7)), flick = t > lit && t < lit + .22 ? (Math.floor((t - lit) / .055) % 2 ? .35 : 1) : 1, kk = k1 * flick;
    glowL.intensity = wl * 24; key.position.set(him.position.x - 2.2 + jx * .1, 5.6 + jy * .1, him.position.z + 2.0); key.target.position.set(him.position.x, 1.6, him.position.z); key.intensity = 55 * kk;
    // he faces left. The wall behind draws his outline, then the key light finds his face.
    him.set({ k: 1, sat: .74, gam: 1.5, expo: 1.7, rlf: 1.3, amb: [.006 + .02 * wl + .02 * kk, .007 + .022 * wl + .018 * kk, .012 + .034 * wl + .016 * kk], rl: [1.5 * wl + .25 * kk, 1.75 * wl + .2 * kk, 2.6 * wl + .15 * kk], rr: [1.1 * wl + .10, 1.25 * wl + .13, 1.9 * wl + .24],
      lights: [light(-.25, .02, .62, .95, [1, .83, .64], 3.1 * kk), light(.2, .55, .8, .8, [1, .9, .8], .45 * kk), light(1.2, .1, .35, .7, [.5, .66, 1], .35 * wl + .10)] }); him.visible = t > A + 1.9;
    [[t1, W1, W2 - .10], [t2, W2, A + 6.6]].forEach(([g, a, z], j) => { let n = 0; g.visible = t > a - .3 && t < z + .5; g.children.forEach((l, li) => { const la = a + (li && !j ? .58 : li ? .24 : 0); l.letters.forEach((m, c) => { const u = t - la - c * .022, e = E.back(clamp(u / .34)), o = E.inC(clamp((t - z - n * .008) / .26)); m.position.y = -1.15 * (1 - e) - o * 1.3; m.rotation.x = (1 - e) * -1.1 + o * 1.3; m.visible = u > 0 && o < .98; m.position.z = o * .4; n++; }); }); });
    motes.material.uniforms.t.value = t; motes.material.uniforms.hh.value = (V ? 1920 : 1080) * .5; motes.material.uniforms.k.value = .16 * (.3 + wl); scene.environmentIntensity = .5 * (.25 + on * .75);
  };
  return { scene, cam, n: t => t < A + 2.1 ? 18 : 12, shutter: .5, async load(t) { await atlas.at(1 + ((t - A + 2) * 30) % 239); await big.at(clamp(9 + (t - A) * 30, 1, 26)); }, before(t) { update(t, 0, 1); fl.shoot(scene, cam, 0x010204); }, update,
    post: t => ({ expo: 1.02, flash: 0, bloom: .45, strk: .12, sth: 2.4, vig: .42, con: .16, sat: 1.06, grain: .03, ca: .004, fade: 1 - ramp(t, A + 7.72, A + 7.95) }) };
};
