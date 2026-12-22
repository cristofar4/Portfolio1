// The real globe from the PetroNova menu: the site's own shader and NASA maps, drawn at any size.
import { T, picture, RAD } from './core.js';
let src = null;
const code = () => src ||= fetch('img/earth/globe.frag').then(r => r.text());
export const globe = async (size, { lat = 12, lon = 5, sun = [-.55, .45, .7], hi = true } = {}) => {
  const f = (await code()).replace('precision highp float;', ''), q = hi ? '' : '-sm', [d, n, c, w] = await Promise.all(['day', 'night', 'clouds', 'water'].map(k => picture(`img/earth/earth-${k}${q}.webp`, { data: true, repeat: true, ani: 8, noflip: true })));
  const u = { res: { value: new T.Vector2(1024, 1024) }, sun: { value: new T.Vector3() }, R: { value: .8 }, holo: { value: 0 }, tDay: { value: d }, tNight: { value: n }, tClouds: { value: c }, tWater: { value: w }, rot: { value: new T.Matrix3() }, time: { value: 0 }, gK: { value: 1 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: '#define HAS_DERIV\nuniform float gK;\n' + f.replace('float halo=pow(clamp(1.-t,0.,1.),2.6)*mix(.55,.7,holo);', 'float halo=pow(clamp(1.-t,0.,1.),2.6)*.62*(.16+1.1*smoothstep(-.75,.75,dot(normalize(vec3(p,.35)),sun)));').replace('col+=atmo*fres*(.35+.9*max(l+.25,0.));', 'col+=atmo*fres*(.10+1.15*max(l+.25,0.));').replace('vec3 nl=pow(night,vec3(1.25))*vec3(1.6,1.15,.75)*1.9;', 'float ct=max(night.r-.055,0.)*2.5;vec3 nl=vec3(1.,.70,.36)*pow(ct,1.05)*2.3+night*vec3(.05,.09,.18);').replace(/void\s+main\s*\(\s*\)/, 'void siteMain()') + '\nvoid main(){siteMain();vec4 g=gl_FragColor;float a=clamp(g.a,0.,1.);vec3 c=g.rgb/max(a,.001);gl_FragColor=vec4(pow(max(c,0.),vec3(2.2))*a*gK,a);}' });
  const o = new T.Mesh(new T.PlaneGeometry(size, size), m); o.radius = size / 2 * .8; o.renderOrder = 4; o.u = u;
  o.sun = (x, y, z) => { const l = Math.hypot(x, y, z); u.sun.value.set(x / l, y / l, z / l); };
  o.turn = (yaw, pitch, t) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), A = [cy, 0, -sy, 0, 1, 0, sy, 0, cy], B = [1, 0, 0, 0, cp, sp, 0, -sp, cp], M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; u.rot.value.set(...M); u.time.value = t; };
  o.sun(...sun); o.turn(-lon * RAD, lat * RAD, 0); return o;
};
/** the PetroNova home page as a slab, with the live globe in its menu. The dive into it is shared by two shots. */
export const PAGE = { w: 1.6, h: 1, gx: 0, gy: .5 - 56 / 900, gr: 56 / 1440 * 1.6 };
