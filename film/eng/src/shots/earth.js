// 14-18 s. PetroNova. Into the menu, and the Earth in it turns out to be real.
import { T, V, ASP, clamp, lerp, mix, ramp, hit, kf, fly, rng, wob, RAD, TAU, picture, E } from '../core.js';
import { letters, plate } from '../type.js';
import { globe, PAGE } from '../earth.js';
import { studio } from '../set.js';
import { R } from '../core.js';

export default async A => {
  const scene = new T.Scene(), over = new T.Scene(), F0 = V ? 50 : 32, cam = new T.PerspectiveCamera(F0, ASP, .02, 400), d0 = V ? .8 / (Math.tan(25 * RAD) * ASP) * .62 : .8 / (Math.tan(16 * RAD) * ASP);
  const page = new T.Mesh(new T.PlaneGeometry(1.6, 1), new T.MeshBasicMaterial({ map: await picture('cap/petro.jpg', { ani: 16 }), transparent: true })); scene.add(page);
  const g = await globe(2.5); scene.add(g);
  const S = new T.Vector3(-.55, .45, .7).normalize(), C = new T.Vector3(0, .1, 0);
  // words in orbit
  scene.environment = studio(R, [[[-4, 3, 3], 3, 3, [1, .93, .82], 9], [[4, -1, 3], 2, 4, [.35, .6, 1], 3], [[0, 5, -2], 6, 2, [1, .75, .45], 4]]); scene.environmentIntensity = .75;
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .32, metalness: .15, emissive: 0xffffff, emissiveIntensity: .12 }), W0 = letters('THE EARTH IN ITS MENU', mat, { size: V ? .30 : .29, depth: .07, bevel: .01, track: .015, space: .16 }), RR = 1.42, ring = new T.Group(), L = [...W0.letters], full = W0.width;
  L.forEach(m => { const c = m.userData.x + m.userData.w / 2, h = new T.Group(), th = c / RR; m.position.x = -m.userData.w / 2; h.add(m); h.userData = { th, i: m.userData.i }; ring.add(h); });
  const tilt = new T.Group(); tilt.add(ring); tilt.position.copy(C); tilt.rotation.set(.13, 0, V ? .30 : .20); scene.add(tilt);
  const sunL = new T.DirectionalLight(0xfff0dc, 2.6); sunL.position.copy(S).multiplyScalar(10); scene.add(sunL, new T.AmbientLight(0x4a6cff, .12));
  // the sky
  const r = rng(5), n = 2600, P = new Float32Array(n * 3), K = new Float32Array(n * 3), Z = new Float32Array(n); for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - u * u), b = r() ** 7 * 5 + .12, w = r(); P.set([q * Math.cos(a) * 180, u * 180, q * Math.sin(a) * 180], i * 3); K.set([b * lerp(.7, 1.1, w), b * .92, b * lerp(1.25, .75, w)], i * 3); Z[i] = 1 + r() ** 6 * 2.6; }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(P, 3)); sg.setAttribute('c', new T.BufferAttribute(K, 3)); sg.setAttribute('z', new T.BufferAttribute(Z, 1));
  const stars = new T.Points(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, px: { value: (V ? 1920 : 1080) / 1080 } }, vertexShader: 'attribute vec3 c;attribute float z;uniform float px;varying vec3 q;void main(){q=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=1.5*z*px;}', fragmentShader: 'varying vec3 q;uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(q*k*smoothstep(1.,.2,d),1.);}' })); stars.frustumCulled = false; scene.add(stars);
  const back = new T.Mesh(new T.SphereGeometry(200, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform float k;void main(){vec3 n=normalize(d);float b=exp(-pow(dot(n,normalize(vec3(.35,.86,-.3)))*3.2,2.));gl_FragColor=vec4(mix(vec3(.060,.020,.045),vec3(.0022,.0035,.009)+b*vec3(.006,.008,.018),k),1.);}' })); back.renderOrder = -20; scene.add(back);
  // the real sun, hidden until the camera comes round
  const flare = (s, f) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float k;void main(){float d=length(v),a=atan(v.y,v.x);vec3 c=vec3(0.);${f}gl_FragColor=vec4(c*k,1.);}` })); m.renderOrder = 3; scene.add(m); return m; };
  const sun = flare(60, 'float q=max(0.,1.-d);c=vec3(1.,.93,.8)*exp(-d*d*2600.)*46.+vec3(1.,.72,.38)*pow(q,14.)*1.5+vec3(1.,.5,.2)*pow(q,4.)*.03+vec3(1.,.85,.6)*pow(q,7.)*(.5+.5*sin(a*7.+1.))*(.5+.5*sin(a*13.))*.5;'), rim = flare(3.4, 'float q=max(0.,1.-d);c=vec3(1.,.50,.20)*pow(q,6.)*1.1;');
  const tag = plate('PetroNova', 'Energy company', V ? { x: -440, y: -640, px: 78 } : { x: -830, y: -372, px: 58 }); over.add(tag);

  const POP = A + .5, D1 = V ? 6.4 : 4.45, X = new T.Vector3(), Y = new T.Vector3(), B = new T.Vector3();
  const update = t => {
    const p = E.outX(clamp((t - POP) / .85)), z = t - A;
    // the globe leaves the page
    const s0 = PAGE.gr * 2 / 2.5, s = t < POP ? s0 * (1 + .10 * ramp(t, POP - .16, POP)) : lerp(s0, 1, p); g.scale.setScalar(s); g.position.set(0, lerp(PAGE.gy, C.y, p), lerp(.004, 0, p));
    page.position.set(lerp(0, -.6, p), lerp(0, -1.1, p), lerp(0, -7.5, E.outC(clamp((t - POP) / 1.3)))); page.rotation.set(-.5 * p, .5 * p, 0); page.material.opacity = 1 - ramp(t, POP + .12, POP + .6); page.visible = page.material.opacity > .003;
    // the camera: in, out with the burst, a slow drift, then round to the dark side
    const swing = kf(t, [A + 1.0, 0], [A + 2.35, .16, 'ioQ'], [A + 3.86, 1, 'ioC'], [A + 4, 1.02, 'lin']), ph = lerp(0, V ? 131 : 130.5, swing) * RAD + (t > POP ? .02 * wob(t, 1) : 0), th = kf(t, [A + .9, 0], [A + 2.2, 7, 'ioQ'], [A + 3.8, V ? -19 : -17, 'ioC']) * RAD;
    if (t < POP) { const q = E.inC(clamp((t - A) / .5)); cam.position.set(0, lerp(0, PAGE.gy - .004, q), lerp(d0, V ? .50 : .42, q)); cam.lookAt(0, lerp(0, PAGE.gy, q), 0); cam.fov = lerp(F0, F0 + 6, q); }
    else {
      const D = lerp(V ? .50 : .42, D1, E.outX(clamp((t - POP) / .62))) - .12 * ramp(t, A + 1.2, A + 2.6) * 2; cam.position.set(Math.sin(ph) * Math.cos(th), Math.sin(th), Math.cos(ph) * Math.cos(th)).multiplyScalar(D).add(g.position); cam.up.set(Math.sin(kf(t, [A + 1.2, 0], [A + 2.8, .16], [A + 3.9, -.06])), 1, 0); cam.lookAt(g.position.x, g.position.y, 0);
      cam.fov = lerp(F0 + 6, V ? 46 : 36, E.outC(clamp((t - POP) / .6))) + 5 * Math.sin(Math.PI * clamp((t - A - 2.3) / 1.5));
      // leave room: the globe sits right of centre on the wide frame while the name plate is up
      if (!V) { cam.updateMatrixWorld(); const off = .42 * ramp(t, POP + .2, POP + 1) * (1 - ramp(t, A + 2.2, A + 3.2)); X.setFromMatrixColumn(cam.matrixWorld, 0); cam.position.addScaledVector(X, -off); }
    }
    cam.position.x += t > POP && t < POP + .5 ? Math.sin(t * 90) * .02 * hit(t - POP, 8) : 0; cam.updateMatrixWorld();
    X.setFromMatrixColumn(cam.matrixWorld, 0); Y.setFromMatrixColumn(cam.matrixWorld, 1); B.setFromMatrixColumn(cam.matrixWorld, 2); g.quaternion.copy(cam.quaternion); if (t < POP) g.quaternion.identity();
    g.sun(...(t < POP ? [S.x, S.y, S.z] : [S.dot(X), S.dot(Y), S.dot(B)])); g.turn(t < POP ? -5 * RAD - z * .3 : -(5 * RAD + .15) + (t - POP) * .11, t < POP ? 12 * RAD : lerp(.21, .52, swing), t); g.u.gK.value = 1.15;
    // letters fly in one after another, then travel
    tilt.visible = t > POP + .05; const spin = kf(t, [POP, -1.9], [A + 1.45, -.42, 'outC'], [A + 2.7, .42, 'lin'], [A + 4, 1.4, 'inQ']);
    ring.children.forEach(h => { const k = E.outX(clamp((t - POP - .1 - h.userData.i * .022) / .75)), a = h.userData.th - spin, rr = lerp(5.5, RR, k); h.position.set(Math.sin(a) * rr, 0, Math.cos(a) * rr); h.rotation.set((1 - k) * 2.2, a, 0); h.scale.setScalar(Math.max(.001, k)); h.visible = k > .01; });
    stars.material.uniforms.k.value = 1.5 * ramp(t, POP, POP + .5); back.material.uniforms.k.value = ramp(t, A + .28, POP); back.position.copy(cam.position); stars.position.copy(cam.position);
    // sunrise over the limb
    const ang = Math.acos(clamp(-S.dot(B), -1, 1)), lim = Math.asin(1 / cam.position.distanceTo(g.position)), vis = t > A + 2.4 && S.dot(B) < 0 ? 1 : 0, pre = t > A + 2.6 ? ramp(ang, lim * .2, lim, 'inQ') * (S.dot(B) < 0 ? 1 : 0) : 0, bang = ramp(t, A + 3.72, A + 4, 'inC');
    sun.position.copy(cam.position).addScaledVector(S, 60); sun.quaternion.copy(cam.quaternion); sun.material.uniforms.k.value = vis * (1 + 2.5 * bang); sun.scale.setScalar(1 + 3.2 * bang);
    const px = S.dot(X), py = S.dot(Y), l = Math.hypot(px, py) || 1; rim.position.copy(g.position).addScaledVector(X, px / l * 1.01).addScaledVector(Y, py / l * 1.01); rim.quaternion.copy(cam.quaternion); rim.material.uniforms.k.value = pre * 1.5;
    mat.emissiveIntensity = lerp(.12, .05, ramp(t, A + 2.4, A + 3)); cam.lens = { a: t < POP ? .003 : .006, f: t < POP ? cam.position.distanceTo(g.position) : lerp(D1 - 1.35, D1 - .6, ramp(t, A + 2.4, A + 3)) };
    tag.show(t, A + .85, A + 2.55);
  };
  return { scene, over, cam, n: t => t < A + 1.2 || t > A + 2.4 ? 20 : 12, shutter: .55, update,
    post: t => ({ bloom: .5 + .5 * ramp(t, A + 3.1, A + 3.8), strk: kf(t, [A + 3.1, 0], [A + 3.6, .34]), sth: 3, vig: .4, con: .15, flash: ramp(t, A + 3.8, A + 4, 'inC') * 1.1, flashC: [1, .86, .62], ca: .004 + .012 * hit(t - POP, 6) * (t >= POP ? 1 : 0) }) };
};
