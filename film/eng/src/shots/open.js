// 100-104 s. Where do all those websites live? A laptop opens in the dark, a name lights up letter by letter, and we go in.
import { T, V, ASP, R, H, clamp, lerp, mix, ramp, hit, kf, fly, wob, disk, RAD, E, picture } from '../core.js';
import { floor, dust, studio, glowCard } from '../set.js';
import { mac, screenMat, SW, SH, BD } from '../mac.js';

export const heroPage = async () => {
  const P = (f, o) => picture(`plates/tour/w/${f}.webp`, { ani: 16, ...o }), [room, me, shade, copy, nav, word] = await Promise.all(['hero/room', 'hero/me', 'hero/shade', 'hero/copy', 'hero/nav', 'word/word'].map(f => P(f)));
  return screenMat({ room: { value: room }, me: { value: me }, shade: { value: shade }, copy: { value: copy }, nav: { value: nav }, word: { value: word }, roomK: { value: 1 }, meK: { value: 1 }, shadeK: { value: 1 }, copyK: { value: 1 }, navK: { value: 1 }, L: { value: [1, 1, 1, 1, 1] }, meY: { value: 0 } }, {
    head: 'uniform sampler2D room,me,shade,copy,nav,word;uniform float roomK,meK,shadeK,copyK,navK,meY,L[5];vec3 ov(vec3 c,vec4 l,float k){return mix(c,l.rgb,l.a*min(k,1.));}',
    page: `vec3 c=texture2D(room,p).rgb*roomK;float x=p.x*1440.;float l=x<377.?L[0]:x<684.?L[1]:x<964.?L[2]:x<1091.?L[3]:L[4];vec4 w=texture2D(word,p);c=mix(c,w.rgb*max(1.,l),w.a*min(l,1.));vec4 m=texture2D(me,p-vec2(0.,meY));c=mix(c,m.rgb*mix(.10,1.,meK),m.a*step(.0,p.y-meY));c=ov(c,texture2D(shade,p),shadeK);c=ov(c,texture2D(copy,p-vec2(0.,(1.-copyK)*.03)),copyK);c=ov(c,texture2D(nav,p),navK);return c;` });
};

export default async A => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, ASP, .02, 60); scene.fog = new T.FogExp2(0x000000, .05);
  scene.environment = studio(R, [[[0, 4.6, -5], 9, 1.1, [.62, .74, 1], 3.2], [[-5, 1.6, 1.5], .5, 4, [.7, .8, 1], 1.6], [[5, 1.6, 1], .5, 4, [1, .75, .6], 1.1], [[0, 6, 2], 5, 2, [1, 1, 1], .35]]);
  const m = mac(); scene.add(m); m.scr.material = await heroPage(); const S = m.scr.material.uniforms;
  const fl = floor({ size: 60, color: 0x010102, rough: .5, wet: 1, refl: .85, blur: 1.8, bump: .004 }); scene.add(fl);
  const back = new T.SpotLight(0x9db6ff, 0, 0, .5, 1, 1.6); back.position.set(1.5, 5.2, -5); back.target.position.set(0, .1, .9); back.castShadow = true; back.shadow.mapSize.set(1024, 1024); back.shadow.camera.near = 2; back.shadow.camera.far = 12; back.shadow.bias = -.0006; scene.add(back, back.target);
  const motes = dust(150, [4.6, 2.2, 2.4], .012, 12); motes.position.set(0, .1, 1.0); scene.add(motes);
  const halo = glowCard(6.4, 4.6, [.60, .055, .03], 3.4); halo.position.set(0, 1.0, -1.1); scene.add(halo);
  const OPEN = 108 * RAD, T0 = A + .28, T1 = A + 1.92, LET = [2, 2.25, 2.5, 2.75, 3].map(x => A + x);
  m.open(OPEN); const F = m.face(), FOV = V ? 40 : 30, near = SH / 2 / Math.tan(FOV * RAD / 2), at = k => F.c.clone().addScaledVector(F.n, k).toArray();
  const path = V ? [{ t: A, p: [-.62, .30, 3.35], l: [-.30, .12, 2.0] }, { t: A + 1.0, p: [-.22, .44, 3.7], l: [-.05, .24, 1.2] }, { t: A + 1.95, p: [.10, 1.95, 7.6], l: [0, .80, .5] }, { t: A + 3.1, p: at(8.1), l: F.c.toArray(), still: 0 }]
    : [{ t: A, p: [-1.05, .27, 3.15], l: [-.35, .13, 2.0] }, { t: A + 1.0, p: [-.42, .36, 2.92], l: [-.06, .24, 1.0] }, { t: A + 2.0, p: [.16, 1.20, 3.75], l: [0, .86, .3] }, { t: A + 3.1, p: at(4.25), l: F.c.toArray() }];
  const update = (t, i, N) => {
    const [jx, jz] = disk((i * 5) % N, N); back.position.set(1.5 + jx * .10, 5.2, -5 + jz * .10); // a lamp has a size: soft shadow edges
    const a = OPEN * (t < T1 ? E.ioC(clamp((t - T0) / (T1 - T0))) : 1) + (t > T1 ? .018 * Math.exp(-(t - T1) * 7) * Math.sin((t - T1) * 26) : 0), gap = clamp(a / .5); m.open(a); // it settles with the smallest wobble
    // the camera: along the front edge, up over the keys, then straight into the page
    const Z = A + 3.02, d0 = V ? 8.1 : 4.25; let p = fly(t, path, 'p'), l = fly(t, path, 'l'), f = FOV;
    if (t > Z - .35) { const u = clamp((t - Z + .35) / 1.33), d = near * Math.pow(d0 / near, 1 - E.inC(u) * .55 - E.ioQ(u) * .45), k = ramp(t, Z - .35, Z + .15); p = mix(p, at(d), k); l = mix(l, F.c.toArray(), k); }
    const calm = 1 - ramp(t, A + 2.6, A + 3.6); cam.position.set(p[0] + wob(t, 3) * .008 * calm, p[1] + wob(t, 7) * .006 * calm, p[2]); const up = ramp(t, A + 2.6, A + 3.3); cam.up.set(kf(t, [A, -.05], [A + 2, .02], [A + 3, 0]), lerp(1, F.u.y, up), lerp(0, F.u.z, up)); cam.fov = f; cam.lookAt(...l);
    const fd = kf(t, [A, 1.05], [A + 1.0, 1.25], [A + 1.75, 2.6], [A + 2.2, cam.position.distanceTo(F.c)]); cam.lens = { a: kf(t, [A, .030], [A + 1.5, .034], [A + 2.6, .016], [A + 3.5, 0]), f: t > A + 2.2 ? cam.position.distanceTo(F.c) : fd };
    // the rim of the glass is a mirror a few pixels thin: no reflection in it while it passes the lens, or it breaks up into dots
    const sharp = ramp(t, A + .72, A + .98), G = m.glass.material; G.roughness = lerp(.42, .08, sharp); G.clearcoat = Math.max(1e-4, sharp); G.specularIntensity = sharp;
    // the screen
    const lit = LET.map(x => t < x ? 0 : 1 + 3.2 * hit(t - x, 9)), n = lit.reduce((s, v) => s + Math.min(1, v), 0), pop = lit.reduce((s, v) => s + Math.max(0, v - 1), 0), meK = ramp(t, A + 2.72, A + 3.25), warm = ramp(t, T0, T0 + .22);
    S.L.value = lit; S.roomK.value = warm * (1.15 + .35 * hit(t - T0, 3)); S.meK.value = ramp(t, A + 2.95, A + 3.12) * (1 + .5 * hit(t - A - 3.0, 8)); S.shadeK.value = meK; S.meY.value = -.80 * (1 - E.outC(clamp((t - A - 2.42) / .62))); S.copyK.value = ramp(t, A + 3.1, A + 3.45); S.navK.value = ramp(t, A + 3.0, A + 3.3); S.on.value = clamp(gap * 6); S.gain.value = 1;
    const w = n * .16 + pop * .35; m.shine([1 + w, .13 + w * .92, .075 + w * .88], warm * (2.5 + 1.4 * w) * lerp(2.6, 1, clamp(a / 1.2)), i, N);
    m.keys(kf(t, [A + .9, 0], [A + 1.5, 1]) * .9, (t - A - .95) * 3.2); m.mark.uniforms.k.value = .0;
    back.intensity = kf(t, [A, 0], [A + .35, 26], [A + 2.2, 22], [A + 3.2, 12]); scene.environmentIntensity = kf(t, [A, .05], [A + .4, .5], [A + 2, .55]); halo.material.uniforms.k.value = .5 * warm * clamp(a / 1.4) * (1 + .4 * w); halo.position.z = -1.15;
    motes.material.uniforms.t.value = t; motes.material.uniforms.hh.value = (V ? 1920 : 1080) * .5; motes.material.uniforms.k.value = (.05 + .16 * warm * clamp(a)) * (1 - ramp(t, A + 2.2, A + 2.9)); motes.material.uniforms.c.value.setRGB(1, .42 + w * .3, .32 + w * .3);
  };
  return { scene, cam, bg: 0x000000, n: t => t > A + .3 && t < A + .85 ? 32 : t < A + 2.4 ? 20 : 16, shutter: .5, before(t) { update(t, 0, 1); fl.shoot(scene, cam, 0x000000); }, update,
    post: t => ({ expo: 1.06, bloom: .5, strk: .22, sth: 1.7, vig: .46, con: .16, sat: 1.05, grain: .034, ca: .0045 + .012 * ramp(t, A + 3.5, A + 4), fade: ramp(t, A + .02, A + .30), flash: .9 * E.in5(clamp((t - A - 3.72) / .28)), flashC: [1, .42, .30] }) };
};
