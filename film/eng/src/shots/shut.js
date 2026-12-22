// 113.5-116 s. Out through the lens again: all of it was on one laptop. The page runs on past the card and the contact box, and the lid closes.
import { T, V, ASP, R, clamp, lerp, mix, ramp, hit, kf, wob, disk, RAD, E, Reel } from '../core.js';
import { floor, dust, studio, glowCard } from '../set.js';
import { mac, screenMat, SW, SH } from '../mac.js';

export default async A => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(V ? 40 : 30, ASP, .02, 60); scene.fog = new T.FogExp2(0x000000, .035);
  scene.environment = studio(R, [[[0, 4.6, -5], 9, 1.1, [.62, .74, 1], 3.2], [[-5, 1.6, 1.5], .6, 4, [.7, .8, 1], 1.8], [[5, 1.6, 1], .6, 4, [1, .75, .6], 1.4], [[0, 6, 2], 5, 2, [1, 1, 1], .5]]);
  const m = mac(); scene.add(m); const page = new Reel(i => `plates/tour/w/shut/f-${String(i).padStart(3, '0')}.webp`, 81, { ani: 16 }); await page.at(1); m.scr.material = screenMat({ pg: { value: page.tex }, vk: { value: 0 } }, { head: 'uniform sampler2D pg;uniform float vk;', page: 'return texture2D(pg,p).rgb*(1.-vk);' }); const S = m.scr.material.uniforms;
  const fl = floor({ size: 60, color: 0x010102, rough: .5, wet: 1, refl: .85, blur: 1.8, bump: .004 }); scene.add(fl);
  const back = new T.SpotLight(0x9db6ff, 0, 0, .5, 1, 1.6); back.position.set(-2.0, 5.2, -5); back.target.position.set(0, .1, .9); back.castShadow = true; back.shadow.mapSize.set(1024, 1024); back.shadow.camera.near = 2; back.shadow.camera.far = 12; back.shadow.bias = -.0006; scene.add(back, back.target);
  const halo = glowCard(6.4, 4.6, [.50, .10, .05], 3.4); halo.position.set(0, 1.0, -1.15); scene.add(halo);
  const motes = dust(90, [4.6, 2.2, 2.4], .008, 31); motes.position.set(0, .1, 1.0); scene.add(motes);
  const OPEN = 108 * RAD, SHUT = [A + 1.62, A + 2.02]; m.open(OPEN); const F = m.face(), near = SH / 2 / Math.tan((V ? 40 : 30) * RAD / 2), at = k => F.c.clone().addScaledVector(F.n, k).toArray();
  const update = (t, i, N) => {
    const [jx, jz] = disk((i * 5) % N, N); back.position.set(-2.0 + jx * .10, 5.2, -5 + jz * .10); // a lamp has a size: soft shadow edges
    const c = E.inC(clamp((t - SHUT[0]) / (SHUT[1] - SHUT[0]))), a = OPEN * (1 - c) + (t > SHUT[1] ? .02 * Math.exp(-(t - SHUT[1]) * 14) * Math.abs(Math.sin((t - SHUT[1]) * 30)) : 0); m.open(a);
    // back, fast and then slower, while it swings round to the side
    const u = E.outC(clamp((t - A) / 1.5)), d = near * Math.pow((V ? 7.9 : 5.6) / near, u) + (t - A) * .12, side = kf(t, [A + .15, 0], [A + 1.7, 1], [A + 2.5, 1.12]), p0 = at(d), p1 = V ? [1.25, 2.55, 8.5 + (t - A) * .1] : [2.35, 1.62, 5.0 + (t - A) * .12]; const p = mix(p0, p1, side), l = mix(F.c.toArray(), [V ? .05 : .12, (V ? .72 : .66) - (V ? .34 : .20) * ramp(t, SHUT[0], SHUT[1] + .1), .62], side), up = ramp(t, A + .1, A + 1.0);
    cam.position.set(p[0] + wob(t, 3) * .01, p[1] + wob(t, 7) * .008, p[2]); cam.up.set(kf(t, [A, 0], [A + 1.4, -.03]), lerp(F.u.y, 1, up), lerp(F.u.z, 0, up)); cam.lookAt(...l); cam.lens = { a: kf(t, [A + .2, 0], [A + 1.2, .02]), f: cam.position.distanceTo(new T.Vector3(0, .55, .7)) };
    // the rim of the glass is a mirror a few pixels thin: no reflection in it while the lid swings, or it breaks up into dots
    const sharp = 1 - ramp(t, SHUT[0], SHUT[0] + .1), G = m.glass.material; G.roughness = lerp(.42, .08, sharp); G.clearcoat = Math.max(1e-4, sharp); G.specularIntensity = sharp;
    const lit = 1 - ramp(t, SHUT[1] - .06, SHUT[1]), white = kf(t, [A + 1.12, 0], [A + 1.42, 1]); S.gain.value = lerp(1, .60, white); S.on.value = a > .01 ? 1 : 0; S.vk.value = 1 - ramp(t, A, A + .16);
    m.shine(mix([1, .52, .34], [1, .95, .92], white), (2.6 + 3.6 * white) * lerp(1.9, 1, clamp(a / 1.2)) * lit, i, N); m.keys(.8 * lit, 9); m.mark.uniforms.k.value = 2.1 * ramp(t, SHUT[1] - .04, SHUT[1] + .05) * (1 + .8 * hit(t - SHUT[1], 9));
    back.intensity = 20; scene.environmentIntensity = .55; halo.material.uniforms.k.value = (.30 + .25 * white) * clamp(a / 1.4) * lit; motes.material.uniforms.t.value = t; motes.material.uniforms.hh.value = (V ? 1920 : 1080) * .5; motes.material.uniforms.k.value = .09 * clamp(a) * lit * ramp(t, A + .5, A + 1);
  };
  return { scene, cam, bg: 0x000000, n: t => t > SHUT[0] ? 32 : t < A + .7 ? 20 : 16, shutter: .5, async load(t) { await page.at(1 + (t - A + .12) * 30); }, before(t) { update(t, 0, 1); fl.shoot(scene, cam, 0x000000); }, update,
    post: t => ({ expo: 1.02, bloom: .36, strk: .12, sth: 1.8, vig: .44, con: .15, sat: 1.05, grain: .032, ca: .004 + .012 * hit(t - A, 4), fade: ramp(t, A - .05, A + .12) * (1 - ramp(t, SHUT[1] + .26, SHUT[1] + .44)) }) };
};
