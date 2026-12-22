// 18-22 s. Field. The sun on the page lights the real set: a whole day in three seconds.
import { T, V, ASP, clamp, lerp, mix, ramp, hit, kf, fly, rng, wob, disk, RAD, Reel, E } from '../core.js';
import { letters, plate } from '../type.js';
import { slabGeo, dome, dust } from '../set.js';
import { wheat } from '../wheat.js';

export default async A => {
  const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(V ? 50 : 32, ASP, .03, 120); scene.fog = new T.FogExp2(0xffffff, .03);
  const log = (await (await fetch('cap/farm.log.json')).json()).slice(39), day = new Reel(i => `plates/farm/${String(i).padStart(3, '0')}.jpg`, 145, { ani: 16 }); await day.at(1);
  const SX = V ? -.12 : -.98, SW = 3.2, SH = 2, SY = .22, scr = new T.Mesh(new T.PlaneGeometry(SW, SH), new T.MeshBasicMaterial({ map: day.tex, fog: false })); scr.position.set(SX, SY + SH / 2, 0); scene.add(scr);
  const frame = new T.Mesh(slabGeo(SW + .07, SH + .07, .09, .06, .012), new T.MeshStandardMaterial({ color: 0x12291f, roughness: .5 })); frame.position.set(SX, SY + SH / 2, -.006); scene.add(frame); for (const x of [-1.1, 1.1]) { const leg = new T.Mesh(new T.BoxGeometry(.07, SY + .1, .07), frame.material); leg.position.set(SX + x, SY / 2, -.05); scene.add(leg); }
  const ground = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ color: 0xd9c7a2, roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const green = new T.MeshStandardMaterial({ color: 0x0f5236, roughness: .42 }), rows = V ? [['FOLLOWS', .47, 1.0, 0], ['THE SUN', .38, 2.9, 0]] : [['FOLLOWS', .52, .95, -.42], ['THE SUN', .40, 2.95, .34]]; const words = rows.map(([s, h, z, x]) => { const w = letters(s, green, { size: h, depth: .15, bevel: .012 }); w.position.set(x, 0, z); scene.add(w); return w; });
  const sky = dome(70); scene.add(sky);
  const lamp = new T.SpotLight(0xffffff, 1, 0, 1.25, .6, 1.1); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -.0008; lamp.shadow.normalBias = .01; lamp.shadow.camera.near = .2; lamp.shadow.camera.far = 14; lamp.target.position.set(0, 0, 3); scene.add(lamp, lamp.target);
  const amb = new T.HemisphereLight(0xffffff, 0xcbb287, .5), front = new T.DirectionalLight(0xffffff, .3); front.position.set(1, 3, 9); scene.add(amb, front);
  const r = rng(4), spots = []; for (let i = 0; i < (V ? 9000 : 13000); i++) { const z = -6.5 + r() ** .8 * 14, side = r() < .5 ? -1 : 1, open = z < -.4 ? (z > -3 ? 0 : 0) : (V ? 1.55 : 2.35) + Math.max(0, z - 1) * (V ? .10 : .17), x = z < -.4 ? (r() * 2 - 1) * 9 : side * (open + r() ** 1.4 * 6); spots.push([x, z, .5 + r() * .42]); }
  const crop = wheat(spots); scene.add(crop); const motes = dust(240, [7, 2.6, 8], .010, 8); motes.position.z = 2.5; scene.add(motes);
  const glow = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new T.Vector3() } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;uniform vec3 c;void main(){float d=length(v),q=max(0.,1.-d);gl_FragColor=vec4(c*k*(exp(-d*d*900.)*9.+pow(q,9.)*.9+pow(q,3.)*.10),1.);}' })); glow.renderOrder = 12; scene.add(glow);
  const tag = plate('Field', 'Farm shop', V ? { x: -440, y: -700, px: 78, color: '#0c3826', bar: [1.0, .30, .05] } : { x: -830, y: -372, px: 58, color: '#0c3826', bar: [1.0, .30, .05] }); over.add(tag);

  // the clock: which moment of the recorded day plays when
  const at = t => kf(t, [A, 0], [A + .5, 3, 'lin'], [A + 3.55, 128, 'sine'], [A + 4, 133, 'lin']);
  const sunAt = i => { const a = log[Math.floor(clamp(i, 0, 143))].sun, b = log[Math.floor(clamp(i + 1, 0, 143))].sun, k = i % 1; return [SX + (lerp(a[0], b[0], k) / 1440 - .5) * SW, SY + SH * (1 - lerp(a[1], b[1], k) / 900)]; };
  const col = (u, ...k) => kf(u, ...k.map(([a, v]) => [a, v, 'lin']));
  const s0 = sunAt(0), path = V ? [{ t: A, p: [s0[0], s0[1], .55], l: [s0[0], s0[1], 0] }, { t: A + .28, p: [s0[0] - .02, s0[1] + .02, .95], l: [s0[0] - .05, s0[1], 0] }, { t: A + 1.0, p: [.35, 2.05, 7.9], l: [0, .62, .8] }, { t: A + 2.4, p: [.05, 2.2, 8.5], l: [0, .55, .9] }, { t: A + 4, p: [-.25, 2.0, 8.1], l: [0, .6, .9] }]
    : [{ t: A, p: [s0[0], s0[1], .55], l: [s0[0], s0[1], 0] }, { t: A + .28, p: [s0[0] - .02, s0[1] + .02, .95], l: [s0[0] - .06, s0[1], 0] }, { t: A + 1.0, p: [1.2, 1.62, 6.35], l: [-.02, .72, .4] }, { t: A + 2.4, p: [.1, 1.86, 6.75], l: [-.02, .56, .4] }, { t: A + 4, p: [-1.05, 1.82, 6.95], l: [.06, .46, .4] }];
  const update = (t, i, N) => {
    const f = at(t), u = clamp(f / 133), [sx, sy] = sunAt(f), [jx, jy] = disk((i * 5) % N, N), dark = ramp(t, A + 3.45, A + 3.9);
    const sc = col(u, [0, [1, .50, .24]], [.12, [1, .66, .40]], [.34, [1, .86, .66]], [.52, [1, .92, .78]], [.70, [1, .80, .54]], [.84, [1, .60, .28]], [.95, [1, .34, .18]], [1, [.8, .26, .22]]), pw = col(u, [0, 10], [.12, 14], [.4, 15], [.6, 15], [.84, 15], [.95, 9], [1, 4]) * (1 - dark);
    lamp.position.set(sx * 5.2 + jx * .09, lerp(.92, 3.0, clamp((sy - 1.2) / .62)) + jy * .09, -1.15); lamp.color.setRGB(...sc); lamp.intensity = pw * 1.0; lamp.target.position.set(sx * -.6, 0, 2.6);
    const lo = mix(col(u, [0, [.74, .30, .16]], [.15, [.86, .52, .30]], [.36, [.50, .50, .44]], [.6, [.52, .46, .34]], [.84, [.72, .34, .14]], [.95, [.50, .16, .18]], [1, [.26, .08, .16]]), [.004, .004, .01], dark), mi = mix(col(u, [0, [.26, .14, .22]], [.15, [.42, .34, .40]], [.36, [.15, .27, .42]], [.6, [.20, .28, .40]], [.84, [.36, .21, .24]], [.95, [.17, .07, .18]], [1, [.07, .03, .12]]), [.002, .002, .006], dark), to = mix(col(u, [0, [.06, .06, .16]], [.36, [.04, .12, .30]], [.6, [.05, .14, .30]], [.84, [.14, .13, .28]], [1, [.012, .010, .045]]), [0, 0, .002], dark);
    sky.set({ top: to, mid: mi, low: lo, glow: sc.map(c => c * .30 * clamp(pw / 16)), gd: [sx * .5, .16, -1], gp: 10 }); sky.position.copy(cam.position); scene.fog.color.setRGB(...lo.map((c, j) => (c * .6 + mi[j] * .4) * .8));
    amb.color.setRGB(...mix(mi, [1, 1, 1], .25)); amb.intensity = lerp(1.3, 1.9, clamp(pw / 16)) * (1 - dark * .985); front.color.setRGB(...mix(lo, [1, 1, 1], .4)); front.intensity = .55 * (1 - dark);
    crop.u.t.value = t; crop.u.sp.value.set(sx * 2.4, sy, -.6); crop.u.sc.value.set(...sc.map(c => c * pw * .075)); crop.u.amb.value.set(...mi.map((c, j) => (c * .9 + lo[j] * .25) * (1 - dark * .98)));
    const s1 = 1 - ramp(t, A + 3.5, A + 3.88); scr.material.color.setScalar(.86 * s1 * s1); glow.position.set(sx, sy, .02); glow.material.uniforms.c.value.set(...sc); glow.material.uniforms.k.value = kf(t, [A, 3.2], [A + .5, .6, 'outC'], [A + 3.2, .45], [A + 3.6, 0]); glow.scale.setScalar(kf(t, [A, 1.5], [A + .6, .8, 'outC']));
    motes.material.uniforms.t.value = t; motes.material.uniforms.hh.value = (V ? 1920 : 1080) * .5; motes.material.uniforms.k.value = .10 * (1 - dark); motes.material.uniforms.c.value.setRGB(...sc);
    words.forEach((w, j) => w.letters.forEach((m, k) => { const q = t - (A + .62 + j * .16 + k * .035); m.position.y = -.7 * (1 - E.back(clamp(q / .42))); m.visible = q > 0; }));
    cam.position.set(...fly(t, path, 'p')); cam.position.x += wob(t, 4) * .012; cam.position.y += wob(t, 5) * .008; cam.lookAt(...fly(t, path, 'l')); cam.fov = V ? kf(t, [A, 40], [A + 1, 50]) : kf(t, [A, 28], [A + 1, 34], [A + 4, 31]); const mz = rows[rows.length - 1][2];
    cam.lens = { a: kf(t, [A, .004], [A + 1, .026]), f: kf(t, [A, .55], [A + .28, .95], [A + 1, cam.position.z - rows[0][2]], [A + 2.6, cam.position.z - mz], [A + 3.6, cam.position.z - .1]) }; tag.show(t, A + 1.1, A + 3.35);
  };
  return { scene, over, cam, n: t => t < A + 1.1 ? 20 : 14, shutter: .5, load: t => day.at(1 + at(t)), update, post: t => ({ flash: (1 - ramp(t, A, A + .36, 'outC')) * 1.1, flashC: [1, .86, .62], bloom: kf(t, [A, .9], [A + .8, .42]), strk: kf(t, [A, .3], [A + .5, .06]), sth: 3, vig: .34, con: .14, sat: 1.06, expo: 1.0, grain: .026 }) };
};
