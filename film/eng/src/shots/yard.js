// 0-14 s. A yard of dead websites. A lamp finds the person who builds the other kind. Everything wakes up.
import { T, V, ASP, R, clamp, lerp, ramp, spring, hit, kf, fly, rng, wob, disk, RAD, TAU, Reel, picture, E, mix } from '../core.js';
import { letters } from '../type.js';
import { me, light } from '../me.js';
import { slabGeo, deadPages, herd, floor, beam, dust, dome } from '../set.js';
import { globe, PAGE } from '../earth.js';

export const LAMP = 5.62, WAVE = 9.5, DROP = 10; const SPEED = 16;
export default async () => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(V ? 50 : 32, ASP, .05, 120); scene.fog = new T.FogExp2(0x070b12, .052);
  const atlas = new Reel(i => `plates/atlas/${String(i).padStart(3, '0')}.jpg`, 240, { ani: 8 }); await atlas.at(1);
  const r = rng(11), L = [];
  // the slab he stands behind, then rows and rows
  L.push({ x: 0, z: .62, ry: 0, rz: 0, cell: 3, dead: 0, y: .54 });
  for (let row = 0; row < 14; row++) for (let c = -6; c <= 6; c++) {
    const z = 6.4 - row * 1.95 + (r() - .5) * .7, x = c * 2.25 + (row % 2) * 1.12 + (r() - .5) * .8; if (z > .2 && Math.abs(x) < (V ? 1.25 : 1.35) + z * .06) continue; if (z <= .3 && z > -2.6 && Math.abs(x) < 3.9) continue;
    if (Math.abs(x) > 5 + (7 - z) * .55) continue;
    L.push({ x, z, ry: (r() - .5) * .5, rz: (r() - .5) * .14, rx: -(r()) * .07, cell: L.length % 15, y: .5 - r() * .06 });
  }
  // the PetroNova slab the camera will dive into
  const HERO = V ? [.9, 2.0, -5.2] : [2.3, 1.95, -5.6], hr = V ? -.10 : -.2;
  L.forEach((s, i) => { s.d = Math.hypot(s.x, s.z); s.at = WAVE + .05 + s.d / SPEED; s.lift = i === 0 ? .0 : .25 + r() * 1.9 + s.d * .03; s.ph = r() * TAU; s.sp = .5 + r() * .5; if (Math.hypot(s.x - HERO[0], s.z - HERO[2]) < 1.7) s.skip = true; });
  const LL = L.filter(s => !s.skip), geo = slabGeo(), dead = deadPages(), yard = herd(LL, atlas.tex, dead, { geo, gain: 1.0 }); scene.add(yard);
  const hero = new T.Group(); hero.position.set(...HERO); hero.rotation.y = hr; scene.add(hero);
  const pageM = new T.MeshBasicMaterial({ map: await picture('cap/petro.jpg', { ani: 16 }), fog: false }), page = new T.Mesh(new T.PlaneGeometry(1.6, 1), pageM), back = new T.Mesh(slabGeo(1.62, 1.02), new T.MeshStandardMaterial({ color: 0x08090b, roughness: .5 })); back.position.z = -.004; back.castShadow = true; hero.add(back, page);
  const g = await globe(PAGE.gr * 2, { hi: false }); g.position.set(PAGE.gx, PAGE.gy, .004); hero.add(g);

  const fl = floor({ rough: .82, refl: .95, blur: 2.4, color: 0x11151c }); scene.add(fl);
  const moon = new T.DirectionalLight(0x9fc2ff, 2.2); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); moon.shadow.bias = -.0012; moon.shadow.normalBias = .02; scene.add(moon, moon.target);
  const sky = new T.HemisphereLight(0x8fb0e6, 0x0a0c10, .34), front = new T.DirectionalLight(0xaac4ff, .22); front.position.set(3, 4, 14); scene.add(sky, front);
  const lampAt = new T.Vector3(.55, 3.55, 1.05), lamp = new T.SpotLight(0xffc388, 0, 9, .5, .75, 1.4); lamp.position.copy(lampAt); lamp.target.position.set(0, .9, -.35); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -.002; lamp.shadow.camera.near = .3; scene.add(lamp, lamp.target);
  const cone = beam(.10, 1.62, 3.6, 0xffb878, 1.7); cone.position.copy(lampAt); cone.lookAt(0, .9 - 10, -.35); { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), new T.Vector3().subVectors(new T.Vector3(0, .9, -.35), lampAt).normalize()); cone.quaternion.copy(q); } scene.add(cone);
  const shade = new T.Mesh(new T.CylinderGeometry(.05, .2, .17, 40, 1, true), new T.MeshStandardMaterial({ color: 0x0c0c0d, roughness: .35, metalness: .6, side: T.DoubleSide })); shade.position.copy(lampAt).y += .06; shade.quaternion.copy(cone.quaternion); const bulb = new T.Mesh(new T.SphereGeometry(.055, 20, 14), new T.MeshBasicMaterial({ color: 0xffffff, fog: false })); bulb.position.copy(lampAt); const wire = new T.Mesh(new T.CylinderGeometry(.006, .006, 5), new T.MeshBasicMaterial({ color: 0x050505 })); wire.position.copy(lampAt).y += 2.6; scene.add(shade, bulb, wire);
  const wave = new T.PointLight(0xffe3bb, 0, 14, 1.5); wave.position.set(0, .8, .3); scene.add(wave); const warm = new T.HemisphereLight(0xffe9cf, 0x38424f, 0); scene.add(warm);

  const him = await me('hedge', 1.17); him.position.set(0, .74, 0); scene.add(him);
  const sweep = { value: -9 }, stone = new T.MeshStandardMaterial({ color: 0xb9c0cc, roughness: .7 }); stone.onBeforeCompile = q => { q.uniforms.sw = sweep; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;varying float fz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;fz=step(.5,normal.z);'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;varying float fz;uniform float sw;').replace('#include <emissivemap_fragment>', 'float lit=smoothstep(sw,sw-1.6,wp.x+(wp.z-7.7)*1.35);float edge=exp(-pow((wp.x+(wp.z-7.7)*1.35-sw+.8)*1.3,2.));totalEmissiveRadiance+=vec3(.62,.74,1.)*fz*(lit*.42+edge*.5)*(.55+.45*smoothstep(0.,.4,wp.y));'); };
  const nameM = new T.MeshStandardMaterial({ color: 0xe9e4da, roughness: .5 }), signM = new T.MeshStandardMaterial({ color: 0x1a1c20, roughness: .45, emissive: 0xfff1dc, emissiveIntensity: 0 });
  const words = new T.Group(); (V ? [['MOST', .50, 6.7], ['WEBSITES', .43, 8.05], ['JUST SIT', .40, 9.35], ['THERE.', .37, 10.5]] : [['MOST WEBSITES', .46, 7.7], ['JUST SIT THERE.', .29, 10.15]]).forEach(([s, h, z]) => { const w = letters(s, stone, { size: h, depth: .2, bevel: .014 }); w.position.set(0, 0, z); words.add(w); }); scene.add(words);
  const name = letters('CHRIS', nameM, { size: V ? .7 : 1.52, depth: .2, bevel: .014, track: -.03 }); name.position.set(V ? 0 : .05, V ? 2.06 : 0, V ? -1.0 : -1.25); scene.add(name);
  const sign = new T.Group(); (V ? [['THE ONES', 2.15, 6.3], ['THAT MOVE', 2.15, 3.6]] : [['THE ONES', 2.45, 6.5], ['THAT MOVE', 2.45, 3.45]]).forEach(([s, h, y]) => { const w = letters(s, signM, { size: h, depth: .22 }); w.position.y = y; sign.add(w); }); sign.position.set(0, 0, V ? -27 : -23); scene.add(sign);
  const motes = dust(520, [11, 3.4, 16], .011); motes.position.z = 5; scene.add(motes); const sky2 = dome(60); scene.add(sky2);

  // where the camera ends: square on to the hero slab, ready for the next shot
  const nrm = new T.Vector3(Math.sin(hr), 0, Math.cos(hr)), endD = (V ? 1 : 1 / 1) * (V ? 1.6 / 2 / (Math.tan(25 * RAD) * ASP) * .62 : .8 / (Math.tan(16 * RAD) * ASP) * 1.0), endP = new T.Vector3(...HERO).addScaledVector(nrm, endD);
  const path = V ? [
    { t: 0, p: [.25, 5.0, 16.6], l: [.05, .1, 7.9] }, { t: 3.7, p: [.1, 4.35, 15.0], l: [0, .25, 7.2] }, { t: 7.1, p: [0, 1.62, 5.3], l: [0, 1.56, 0] }, { t: 9.55, p: [0, 1.6, 4.75], l: [0, 1.58, 0] }, { t: 10.05, p: [0, 1.7, 5.1], l: [0, 1.5, 0] },
    { t: 11.4, p: [-1.4, 6.6, 14.6], l: [0, 2.6, -6] }, { t: 12.6, p: [-.4, 5.6, 10], l: [.3, 2.6, -8] }, { t: 14, p: endP.toArray(), l: HERO, still: false }]
    : [{ t: 0, p: [.5, 1.5, 15.7], l: [.14, .36, 8] }, { t: 3.7, p: [.16, 1.46, 14.0], l: [0, .42, 7.6] }, { t: 7.1, p: [0, 1.52, 5.7], l: [0, 1.36, 0] }, { t: 9.55, p: [0, 1.5, 5.15], l: [0, 1.4, 0] }, { t: 10.05, p: [0, 1.6, 5.5], l: [0, 1.34, 0] },
      { t: 11.4, p: [-2.2, 5.9, 14.2], l: [.2, 2.5, -6] }, { t: 12.6, p: [-.6, 5.2, 9.6], l: [1.0, 2.5, -8] }, { t: 14, p: endP.toArray(), l: HERO }];
  const lampK = t => t < LAMP ? 0 : t < LAMP + .07 ? .55 : t < LAMP + .15 ? 0 : t < LAMP + .22 ? .8 : t < LAMP + .30 ? .12 : lerp(1.35, 1, ramp(t, LAMP + .3, LAMP + .9)) * (1 + .018 * Math.sin(t * 61) * Math.sin(t * 13));

  const update = (t, i, N) => {
    const k = lampK(t), wv = t - WAVE, on = clamp(wv / .6), live = ramp(t, WAVE, WAVE + 1.6), [jx, jy] = disk((i * 5) % N, N);
    // flight
    cam.position.set(...fly(t, path, 'p')); const sh = lerp(.012, .05, ramp(t, 10, 11)) * (1 - ramp(t, 12.6, 13.6)); cam.position.x += wob(t * .55, 1) * sh; cam.position.y += wob(t * .5, 2) * sh * .7 + hit(t - DROP, 5) * .05 * Math.sin((t - DROP) * 60) * (t > DROP ? 1 : 0);
    cam.up.set(Math.sin(kf(t, [10, 0], [11.4, -.07], [12.8, .12], [14, 0]) * 1), 1, 0); cam.lookAt(...fly(t, path, 'l'));
    cam.fov = V ? kf(t, [9.9, 50], [10.5, 56, 'outC'], [13, 54], [14, 50]) : kf(t, [9.9, 32], [10.5, 40, 'outC'], [12.6, 40], [14, 32]);
    const fd = kf(t, [0, V ? 6.4 : 5.9], [3.7, V ? 5.4 : 4.7], [5.6, V ? 5.6 : 5.4], [6.6, V ? 5.8 : 6.0], [7.1, V ? 5.3 : 5.7], [9.6, V ? 4.8 : 5.2], [10.2, 7], [11.5, 15], [12.7, 14], [14, endD]); cam.lens = { a: kf(t, [0, .05], [4, .05], [7, .045], [10, .04], [10.8, .02], [13, .02], [14, .012]), f: fd };
    // light
    moon.position.set(-7 + jx * 1.1, 9 + jy * 1.1, -15 + cam.position.z * .35); moon.target.position.set(0, 0, clamp(cam.position.z - 6, -8, 8)); moon.intensity = lerp(1.5, .9, live); moon.target.updateMatrixWorld();
    sky.intensity = kf(t, [0, .0], [1.3, .34, 'ioQ'], [5.3, .30], [6.2, .16], [9.5, .16], [10.6, .30]); front.intensity = kf(t, [0, 0], [1.5, .3, 'ioQ'], [5.2, .24], [6, .05]);
    const dn = kf(t, [0, .12], [2, 1, 'ioQ'], [5.4, .9], [6.4, .42], [9.5, .42], [10, .5]), dw = ramp(t, WAVE + .1, 11.6, 'outC'); sky2.position.copy(cam.position);
    sky2.set({ top: mix([.004 * dn, .007 * dn, .016 * dn], [.006, .009, .036], dw), mid: mix([.012 * dn, .022 * dn, .046 * dn], [.020, .013, .060], dw), low: mix([.028 * dn, .046 * dn, .088 * dn], [.075, .022, .048], dw), glow: mix([.02 * dn, .035 * dn, .07 * dn], [.24, .070, .040], dw), gd: [0, .09, -1], gp: 9 }); scene.fog.color.setRGB(lerp(.0035, .030, dw), lerp(.006, .012, dw), lerp(.012, .030, dw)); scene.fog.density = lerp(.052, .03, dw); sweep.value = kf(t, [.7, -4.6], [2.9, 9.5, 'sine']);
    lamp.position.copy(lampAt); lamp.position.x += jx * .05; lamp.position.z += jy * .05; lamp.intensity = k * 62 * lerp(1, .5, live); cone.material.uniforms.k.value = k * .19 * lerp(1, .25, live); cone.material.uniforms.t.value = t; bulb.material.color.setRGB(26 * k + .02, 17 * k + .02, 8 * k + .02);
    wave.intensity = t > WAVE ? 15 * hit(wv, 1.7) * ramp(wv, 0, .12) : 0; warm.intensity = live * .55;
    fl.u.ringR.value = Math.max(0, wv) * SPEED; fl.u.ringK.value = wv > 0 ? 2.6 * ramp(wv, 0, .1) * (1 - ramp(wv, 1.3, 2.4)) : 0;
    // him
    const pulse = wv > 0 ? hit(wv, 1.1) * ramp(wv, 0, .1) : 0, wl = live;
    him.set({ k: 1, sat: .74, gam: 1.5, expo: 1.75, rlf: 1.25, amb: [.012 + .05 * k + .05 * wl, .015 + .042 * k + .05 * wl, .024 + .036 * k + .05 * wl], rl: [.20 + .1 * wl, .28 + .1 * wl, .46], rr: [.16 + .55 * k, .2 + .36 * k, .34 + .1 * k],
      lights: [light(.86, -.22, .42, .95, [1, .82, .62], 3.2 * k), light(-.35, .35, .5, .7, [.55, .72, 1], .28), light(.5, 1.45, .5, .8, [1, .86, .68], 3.6 * pulse + .9 * wl), light(.3, .1, 1.1, 1.2, [1, .9, .8], .30 * k)] });
    him.position.y = .74 + Math.sin(t * 1.25) * .003;
    // slabs
    LL.forEach((s, j) => { const q = t - s.at, a = clamp(q / .42), up = q > 0 ? spring(q, .55, 2.0) * ramp(q, 0, .5) : 0, bob = up * Math.sin(t * s.sp * 1.7 + s.ph) * .07, e = up; yard.place(j, [s.x, s.y + s.lift * e + bob, s.z], [(s.rx || 0) * (1 - e) - .05 * e, lerp(s.ry, s.ry * .4 - s.x * .012, e) + Math.sin(t * .6 + s.ph) * .05 * e, s.rz * (1 - e) + Math.sin(t * .9 + s.ph) * .025 * e], 1, a, q > 0 ? hit(q, 5.5) * (j ? .8 : .28) : 0); }); yard.done();
    const hq = t - (WAVE + .05 + Math.hypot(HERO[0], HERO[2]) / SPEED), ha = clamp(hq / .4); pageM.color.setScalar(ha * (1.0 + hit(hq, 5) * 2)); g.u.gK.value = ha * 1.15; hero.position.y = lerp(.5, HERO[1], spring(Math.max(0, hq), .4, 2.6)); g.turn(-.3 + t * .35, .2, t);
    signM.emissiveIntensity = (() => { const q = t - (WAVE + .05 + (V ? 27 : 23) / SPEED); return q < 0 ? 0 : q < .06 ? 1.6 : q < .12 ? .1 : q < .18 ? 2 : q < .23 ? .5 : 2.6; })(); sign.visible = t > WAVE + (V ? 27 : 23) / SPEED && t < 13.5; const near = t < 10.7; shade.visible = bulb.visible = wire.visible = cone.visible = near; words.visible = t < 7; name.visible = t < 12.5;
    motes.material.uniforms.t.value = t; motes.material.uniforms.hh.value = (V ? 1920 : 1080) * .5; motes.material.uniforms.k.value = .22 * ramp(t, .3, 2); motes.material.uniforms.lk.value = k * 1.6; motes.material.uniforms.lp.value.copy(lampAt);
  };
  return {
    scene, cam, shutter: t => t > 9.9 ? .6 : .5, n: t => t < 5.4 ? 12 : t < 9.6 ? 14 : t < 12.6 ? 16 : 22,
    load: t => atlas.at(1 + (Math.max(0, t - 9) * 30) % 239),
    before(t) { update(t, 0, 1); fl.shoot(scene, cam, 0x04060a); }, update,
    post: t => ({ expo: kf(t, [0, 1.25], [5.6, 1.25], [6.4, 1.12], [9.6, 1.12], [10.3, .98]), fade: ramp(t, .15, 1.6), gain: kf(t, [0, [.9, 1, 1.12]], [5.5, [.92, 1, 1.1]], [6.4, [1.03, 1, .97]], [10.4, [1, 1, 1]]), sat: kf(t, [0, .75], [5.6, .8], [6.4, 1], [9.5, 1], [10.4, 1.12]), bars: V ? kf(t, [9.86, .76], [10.34, 1.02, 'outX']) : kf(t, [9.86, .744], [10.34, 1.02, 'outX']), bloom: kf(t, [0, .5], [5.6, .5], [6, .7], [10, .6], [11, .42], [14, .4]), strk: kf(t, [5.5, 0], [5.9, .5], [9.5, .3], [10, .5], [12, .25], [14, 0]), flash: hit(t - DROP, 9) * (t >= DROP ? .16 : 0), flashC: [1, .9, .74], vig: .5, grain: .034, con: .16, ca: .004 + hit(t - DROP, 4) * (t >= DROP ? .012 : 0) }),
  };
};
