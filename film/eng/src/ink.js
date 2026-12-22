// Pencil and paper, shared by the scenes that use them.
import { T, H } from './core.js';
import { NOISE } from './set.js';
/* the tooth of the paper: graphite only catches on its high points */
export const TOOTH = NOISE + 'float tooth(vec2 p){return vn(p*36.)*.55+vn(p*91.+3.)*.45;}';
export const COVER = 'float cover(float k,vec2 p){float am=clamp(1.-(fwidth(p.x)+fwidth(p.y))*22.,0.,1.),q=.22+.80*k;return mix(clamp(pow(q,1.15)*1.12,0.,1.),smoothstep(-.13,.15,q*.98-(1.-tooth(p))*.86),am);}';
export const lead = { depthWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 };
/** S: x, y, pressure, moment, half width for every point. N: how many points each stroke has. The mesh draws itself as t runs. */
export const ribbons = (S, N) => {
  const np = S.length / 5, pos = new Float32Array(np * 6), dir = new Float32Array(np * 4), dat = new Float32Array(np * 8), ix = new Uint32Array((np - N.length) * 6); let o = 0, k = 0;
  for (const n of N) { for (let i = 0; i < n; i++) { const a = (o + Math.max(0, i - 1)) * 5, b = (o + Math.min(n - 1, i + 1)) * 5, p = (o + i) * 5, dx = S[b] - S[a], dy = S[b + 1] - S[a + 1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, q = o + i; pos.set([S[p], S[p + 1], 0, S[p], S[p + 1], 0], q * 6); dir.set([nx, ny, nx, ny], q * 4); dat.set([1, S[p + 2], S[p + 3], S[p + 4], -1, S[p + 2], S[p + 3], S[p + 4]], q * 8); if (i < n - 1) { ix.set([q * 2, q * 2 + 1, q * 2 + 2, q * 2 + 2, q * 2 + 1, q * 2 + 3], k); k += 6; } } o += n; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('dir', new T.BufferAttribute(dir, 2)); g.setAttribute('dat', new T.BufferAttribute(dat, 4)); g.setIndex(new T.BufferAttribute(ix, 1));
  const m = new T.ShaderMaterial({ ...lead, side: T.DoubleSide, uniforms: { t: { value: 0 }, hh: { value: H }, dim: { value: 1 } }, vertexShader: 'attribute vec2 dir;attribute vec4 dat;uniform float hh;varying vec4 d;varying vec2 p;varying float f;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float px=-2.*m.z/(projectionMatrix[1][1]*hh),w=max(dat.w*(1.+.35*smoothstep(4.,11.,-m.z)),px*.95);f=min(1.,pow(dat.w/w,.45)*1.12);d=dat;p=position.xy+dir*dat.x*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);}',
    fragmentShader: `varying vec4 d;varying vec2 p;varying float f;uniform float t,dim;${TOOTH}${COVER}void main(){if(d.z>t)discard;float e=1.-smoothstep(.45,1.,abs(d.x)+.25*(vn(p*60.)-.5));float a=cover(d.y,p)*e*f;gl_FragColor=vec4(vec3(.030,.031,.036)*dim,a*.94);}` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1; return mesh;
};
/* daylight through a window, falling across the sheet: multiply the paper by this */
export const WINDOW = 'vec3 daylight(vec2 p,float sway){vec2 q=mat2(.90,.43,-.43,.90)*(p*.105)+vec2(.56+sway,.38);vec2 c=abs(fract(q*vec2(1.6,1.15))-.5);float win=smoothstep(.47,.33,c.x)*smoothstep(.47,.33,c.y);vec2 a=smoothstep(vec2(-.72,-.55),vec2(-.45,-.25),q)*smoothstep(vec2(1.75,1.35),vec2(1.35,1.0),q);win=mix(1.,win,.72)*a.x*a.y;return mix(vec3(.60,.635,.70),vec3(1.05,1.03,.985),win);}';
