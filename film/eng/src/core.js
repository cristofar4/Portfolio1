// The camera. Every film frame is the average of many instants: each one is taken at a slightly
// different moment (motion blur), from a different point on the lens (depth of field), with the
// lights nudged (soft shadows) and the pixel grid shifted (clean edges). Everything is a pure
// function of time, so any frame can be rendered on its own, in any order.
import * as T from 'three';

export { T };
// every instant gets its own shadow noise, so it averages away instead of staying on the picture as speckle
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replaceAll('interleavedGradientNoise( gl_FragCoord.xy ) * PI2', 'fract( interleavedGradientNoise( gl_FragCoord.xy ) + dot( fract( cameraPosition * 913.7 ), vec3( 1. ) ) ) * PI2');
export const FPS = 30;
const Q = new URLSearchParams(location.search);
export const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), V = H > W, ASP = W / H;
export const QUAL = +(Q.get('q') || 1); // 1 = final, less = preview

/* ---------- numbers ---------- */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t);
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const E = {
  lin: t => t, inQ: t => t * t, outQ: t => 1 - (1 - t) ** 2, ioQ: t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
  inC: t => t ** 3, outC: t => 1 - (1 - t) ** 3, ioC: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  in5: t => t ** 5, out5: t => 1 - (1 - t) ** 5, io5: t => t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2,
  inX: t => t <= 0 ? 0 : 2 ** (10 * t - 10), outX: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t),
  ioX: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2,
  ss: t => t * t * (3 - 2 * t), sine: t => .5 - .5 * Math.cos(Math.PI * t),
  back: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
};
/** 0..1 while x goes from a to b */
export const ramp = (x, a, b, e = 'ss') => E[e](clamp((x - a) / (b - a)));
/** a spring that starts at 0 when x = 0 and settles on 1 (x in seconds) */
export const spring = (x, hz = 2.2, damp = 5) => x <= 0 ? 0 : 1 - Math.exp(-damp * x) * Math.cos(TAU * hz * x);
/** a hit: jumps to 1 and dies away */
export const hit = (x, decay = 6) => x < 0 ? 0 : Math.exp(-decay * x);
/** keyframes: kf(t, [t0, v0], [t1, v1, ease], ...) with numbers or arrays */
export const kf = (t, ...k) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], E[k[i][2] || 'ioC']((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
/** one smooth flight through every key (cubic, speed carries through the keys) */
export const fly = (t, keys, prop) => {
  const K = keys.filter(k => k[prop] !== undefined), n = K.length;
  if (t <= K[0].t || n === 1) return K[0][prop]; if (t >= K[n - 1].t) return K[n - 1][prop];
  let i = 0; while (t >= K[i + 1].t) i++;
  const A = K[i], B = K[i + 1], h = B.t - A.t, u = (t - A.t) / h, P = K[i - 1], N = K[i + 2];
  const f = j => {
    const g = k => j < 0 ? k[prop] : k[prop][j], a = g(A), b = g(B), d = (b - a) / h;
    let ma = P ? ((a - g(P)) / (A.t - P.t) * h + d * (A.t - P.t)) / (B.t - P.t) : (A.still ? 0 : d), mb = N ? ((g(N) - b) / (N.t - B.t) * h + d * (N.t - B.t)) / (N.t - A.t) : (B.still ? 0 : d);
    if (A.still) ma = 0; if (B.still) mb = 0;
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * ma + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * mb;
  };
  return Array.isArray(A[prop]) ? A[prop].map((_, j) => f(j)) : f(-1);
};
export const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** smooth noise for hand-held movement, -1..1 */
export const wob = (t, s = 0) => (Math.sin(t * 1.9 + s * 7.1) + .6 * Math.sin(t * 3.7 + s * 3.3 + 1) + .35 * Math.sin(t * 6.1 + s * 11.7 + 2)) / 1.95;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const disk = (i, n, rot = 0) => { const r = Math.sqrt((i + .5) / n), a = i * 2.399963 + rot; return [r * Math.cos(a), r * Math.sin(a)]; };

/* ---------- the renderer ---------- */
export const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
export const R = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.autoClear = false; R.info.autoReset = true;
export const glx = R.getContext(); glx.getExtension('EXT_color_buffer_float'); glx.getExtension('EXT_float_blend'); glx.getExtension('OES_texture_float_linear');
export const MAXANI = R.capabilities.getMaxAnisotropy();

const RT = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o });
export const newTarget = RT;
const shotRT = RT(W, H, { depthBuffer: true }); shotRT.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType);
const depthRT = RT(W, H, { depthBuffer: true }); depthRT.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); // depth of the middle instant, for the bokeh fill
const accRT = RT(W, H, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), fillRT = RT(W, H), smRT = RT(W, H);
let ovRT, ovAcc, layRT; // only made when a shot has titles
const LEV = 6, down = [], up = []; for (let i = 0; i < LEV; i++) { const s = 2 ** (i + 1); down.push(RT(W / s, H / s)); up.push(RT(W / s, H / s)); }
const stA = RT(W / 4, H / 4), stB = RT(W / 4, H / 4);

const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sheet = new T.Scene(), sheetM = new T.Mesh(tri); sheetM.frustumCulled = false; sheet.add(sheetM);
export const pass = (fragmentShader, u, extra = {}) => {
  const uniforms = {}; for (const k in u) uniforms[k] = { value: u[k] };
  return new T.ShaderMaterial({ uniforms, fragmentShader: 'precision highp float;varying vec2 v;\n' + fragmentShader, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false, blending: T.NoBlending, ...extra });
};
export const blit = (m, to, u = {}) => { for (const k in u) m.uniforms[k].value = u[k]; sheetM.material = m; R.setRenderTarget(to); R.render(sheet, flat); };

const mAdd = pass('uniform sampler2D A;uniform float k;void main(){vec3 c=texture2D(A,v).rgb;c=mix(vec3(0.),min(c,vec3(60.)),vec3(greaterThanEqual(c,vec3(0.))));gl_FragColor=vec4(c*k,k);}', { A: null, k: 1 }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, transparent: true });
const mAddA = pass('uniform sampler2D A;uniform float k;void main(){vec4 c=texture2D(A,v);gl_FragColor=min(max(c,0.),vec4(60.))*k;}', { A: null, k: 1 }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, transparent: true });
const mLay = pass('uniform sampler2D A,B;void main(){vec4 b=texture2D(B,v);gl_FragColor=vec4(texture2D(A,v).rgb*(1.-clamp(b.a,0.,1.))+b.rgb,1.);}', { A: null, B: null });
const mFill = pass(`uniform sampler2D A,D;uniform vec2 px;uniform float foc,ap,nr,fr,gap,mx;
float z(vec2 p){float d=texture2D(D,p).r*2.-1.;return 2.*nr*fr/(fr+nr-d*(fr-nr));}
float coc(float q){return min(mx,ap*abs(1./foc-1./q)*gap);}
void main(){vec3 s=texture2D(A,v).rgb;float w=1.,c=coc(z(v));if(max(c,coc(z(v+px*vec2(4.,3.))))<.6){gl_FragColor=vec4(s,1.);return;}
for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.),a=float(i)*2.399963;vec2 o=vec2(cos(a),sin(a))*r;float q=coc(z(v+o*c*px));float k=max(q,c*.35);vec2 p=v+o*min(c,max(q,1.))*px;s+=texture2D(A,p).rgb;w+=1.;}
gl_FragColor=vec4(s/w,1.);}`, { A: null, D: null, px: new T.Vector2(1 / W, 1 / H), foc: 5, ap: 0, nr: .1, fr: 100, gap: .3, mx: 14 });
const mSmear = pass(`uniform sampler2D A;uniform vec4 M;uniform vec2 d;void main(){vec2 q=v*2.-1.,w=(vec2(M.x*q.x+M.z*q.y,M.y*q.x+M.w*q.y)+d)*.5;vec3 s=vec3(0.);for(int i=0;i<13;i++)s+=texture2D(A,v+w*(float(i)-6.)/13.).rgb;gl_FragColor=vec4(s/13.,1.);}`, { A: null, M: new T.Vector4(), d: new T.Vector2() });
const mDown = pass(`uniform sampler2D A;uniform vec2 px;uniform float th;
vec3 t(vec2 o){return min(texture2D(A,v+o*px).rgb,vec3(40.));}
void main(){vec3 a=t(vec2(-1.,-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.,1.)),b=t(vec2(-2.,-2.))+t(vec2(2.,-2.))+t(vec2(-2.,2.))+t(vec2(2.,2.)),c=t(vec2(0.,-2.))+t(vec2(0.,2.))+t(vec2(-2.,0.))+t(vec2(2.,0.));
vec3 s=a*.125+b*.03125+c*.0625+t(vec2(0.))*.125;if(th>0.){float l=max(s.r,max(s.g,s.b));float k=clamp(l-th+.35,0.,.7);k=k*k/1.4;s*=max(k,l-th)/max(l,1e-4);}gl_FragColor=vec4(s,1.);}`, { A: null, px: new T.Vector2(), th: 0 });
const mUp = pass(`uniform sampler2D A,B;uniform vec2 px;uniform float k;
void main(){vec3 s=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)s+=texture2D(A,v+vec2(float(x),float(y))*px).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(B,v).rgb+s*k,1.);}`, { A: null, B: null, px: new T.Vector2(), k: 1 });
const mStreak = pass(`uniform sampler2D A;uniform float st,th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-10;i<11;i++){float f=float(i),g=exp(-f*f/38.);vec3 c=texture2D(A,v+vec2(f*st,0.)).rgb;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}s+=c*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`, { A: null, st: 0, th: 0 });
const mOut = pass(`uniform sampler2D A,B,S,D1;uniform vec2 px;uniform vec3 gain,lift,flashC;uniform float ca,vig,grain,seed,expo,bars,fade,flash,sat,con,bloom,strk,hal,asp;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float gr(vec2 p){return h(p)+h(p+17.3)+h(p+41.7)-1.5;}
vec3 tone(vec3 c){float p=max(c.r,max(c.g,c.b));const float s=.72;if(p>s){float d=1.-s,n=1.-d*d/(p+d-s);c*=n/p;float g=1.-1./(.13*(p-n)+1.);c=mix(c,vec3(n),g);}return c;}
void main(){vec2 q=v-.5;vec2 e=vec2(q.x*asp,q.y);float r2=dot(q,q)*2.;
vec2 o=q*r2*ca;vec3 c;c.r=texture2D(A,v+o).r;c.g=texture2D(A,v).g;c.b=texture2D(A,v-o).b;
vec3 b=texture2D(B,v).rgb;c+=b*bloom;c+=texture2D(S,v).rgb*vec3(.55,.75,1.)*strk;
vec3 d=texture2D(D1,v).rgb;c+=max(d-.55,0.)*vec3(1.,.22,.06)*hal;
c*=expo;c*=mix(1.,1.-smoothstep(.25,1.15,dot(e,e)/(asp>1.?.9:.42)),vig);
c+=flashC*flash;c=max(c*gain+lift,0.);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);
c=tone(c);c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
c=mix(c,c*c*(3.-2.*c),con);
float g=gr(floor(gl_FragCoord.xy/1.25)+seed*vec2(37.7,91.3))*.62+gr(gl_FragCoord.xy+seed*vec2(11.1,53.9))*.38;l=dot(c,vec3(.3,.6,.1));c+=g*grain*(.35+1.3*sqrt(clamp(l,0.,1.))*(1.-.75*l));
c*=fade;float y=abs(v.y-.5);c*=1.-smoothstep(bars*.5-.5*px.y,bars*.5+.5*px.y,y);
c+=(h(gl_FragCoord.xy+seed)-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`, {
  A: null, B: null, S: null, D1: null, px: new T.Vector2(1 / W, 1 / H), gain: new T.Vector3(1, 1, 1), lift: new T.Vector3(), flashC: new T.Vector3(1, 1, 1), ca: .004, vig: .35, grain: .035, seed: 0, expo: 1, bars: 2, fade: 1, flash: 0, sat: 1, con: .12, bloom: .55, strk: .0, hal: .08, asp: ASP });

/* ---------- words and pictures laid over the picture, in pixels, centre = 0,0 ---------- */
export const PX = V ? W / 1080 : W / 1920; // design units are the full-size frame
export const UW = W / PX, UH = H / PX;
export const ovCam = new T.OrthographicCamera(-UW / 2, UW / 2, UH / 2, -UH / 2, -1000, 1000);

/* ---------- one frame ---------- */
const P0 = new T.Matrix4(), right = new T.Vector3(), upv = new T.Vector3(), pos0 = new T.Vector3();
const POST = { ca: .004, vig: .35, grain: .03, expo: 1, bars: 2, fade: 1, flash: 0, sat: 1.02, con: .12, bloom: .5, th: 0, strk: 0, sth: 1.2, hal: .07, gain: [1, 1, 1], lift: [0, 0, 0], flashC: [1, 1, 1], spread: 1 };
export async function develop(shot, f) {
  const t = f / FPS; await shot.load?.(t);
  const want = typeof shot.n === 'function' ? shot.n(t) : shot.n || 12, N = Math.max(QUAL < 1 ? 4 : 1, Math.round(want * QUAL)), sh = (typeof shot.shutter === 'function' ? shot.shutter(t) : shot.shutter ?? .5) / FPS;
  const at = u => clamp(t + u * sh, shot.a, shot.b - 1e-4);
  shot.before?.(at(.5));
  R.setRenderTarget(accRT); R.setClearColor(0, 0); R.clear();
  const titles = shot.over && shot.over.children.some(c => c.visible !== false);
  if (titles) { ovRT ||= RT(W, H); ovAcc ||= RT(W, H, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); layRT ||= RT(W, H); R.setRenderTarget(ovAcc); R.clear(); }
  const cam = shot.cam, midI = N >> 1; let lens = null; let K = 1; for (const c of [7, 5, 11, 3, 13]) if (N % c) { K = c; break; }
  // three points at the focus distance, followed through the frame: they tell how the picture moves between two instants
  const mark = [new T.Vector3(), new T.Vector3(), new T.Vector3()], seen = []; { shot.update(at(.5), 0, 1); const f0 = Math.max(.2, cam.lens?.f || 5); cam.aspect = ASP; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const hy = Math.tan(cam.fov * RAD / 2) * f0; mark[0].set(0, 0, -f0); mark[1].set(hy * ASP * .5, 0, -f0); mark[2].set(0, hy * .5, -f0); for (const q of mark) q.applyMatrix4(cam.matrixWorld); }
  for (let i = 0; i < N; i++) {
    shot.update(at((i + .5) / N), i, N);
    lens = cam.lens || { a: 0, f: 5 };
    // sub-pixel shift + thin lens
    cam.aspect = ASP; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (i === 0 || i === N - 1) seen.push(mark.map(q => q.clone().project(cam)));
    const jx = halton(i + 1, 2) - .5, jy = halton(i + 1, 3) - .5, m = cam.projectionMatrix.elements;
    if (N > 1) { m[8] += jx * 2 / W; m[9] += jy * 2 / H; }
    if (lens.a > 0 && N > 1) {
      const [dx, dy] = disk((i * K) % N, N, f * .7), a = lens.a; right.setFromMatrixColumn(cam.matrixWorld, 0); upv.setFromMatrixColumn(cam.matrixWorld, 1); pos0.copy(cam.position);
      cam.position.addScaledVector(right, dx * a).addScaledVector(upv, dy * a); m[8] -= dx * a * m[0] / lens.f; m[9] -= dy * a * m[5] / lens.f; cam.updateMatrixWorld();
    }
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const to = i === midI ? depthRT : shotRT;
    R.setRenderTarget(to); R.setClearColor(shot.bg ?? 0x000000, 1); R.clear(); R.render(shot.scene, cam);
    if (titles) {
      R.setRenderTarget(ovRT); R.setClearColor(0, 0); R.clear(); const o = ovCam.projectionMatrix.elements; ovCam.updateProjectionMatrix(); if (N > 1) { o[12] += jx * 2 / W; o[13] += jy * 2 / H; }
      R.render(shot.over, ovCam); blit(mAddA, ovAcc, { A: ovRT.texture, k: 1 / N });
    }
    if (lens.a > 0 && N > 1) cam.position.copy(pos0);
    blit(mAdd, accRT, { A: to.texture, k: 1 / N });
  }
  const p = { ...POST, ...(shot.post?.(t) || {}) }; let src = accRT.texture;
  if (lens.a > 0 && N > 1 && !Q.has('nofill')) { const e = cam.projectionMatrix.elements; blit(mFill, fillRT, { A: src, D: depthRT.depthTexture, foc: lens.f, ap: e[5] * lens.a * H / 2, nr: cam.near, fr: cam.far, gap: 1.5 / Math.sqrt(N), mx: 18 * H / 1080 }); src = fillRT.texture; }
  if (!Q.has('nosmear') && seen.length === 2 && N > 1 && !shot.still) {
    const [a, b] = seen, n = N - 1, v = [0, 1, 2].map(k => [(b[k].x - a[k].x) / n, (b[k].y - a[k].y) / n]), m = [0, 1, 2].map(k => [(a[k].x + b[k].x) / 2, (a[k].y + b[k].y) / 2]), e1 = [m[1][0] - m[0][0], m[1][1] - m[0][1]], e2 = [m[2][0] - m[0][0], m[2][1] - m[0][1]], det = e1[0] * e2[1] - e1[1] * e2[0];
    if (Math.abs(det) > 1e-4 && a.every(q => Math.abs(q.z) < 1) && b.every(q => Math.abs(q.z) < 1)) {
      const d1 = [v[1][0] - v[0][0], v[1][1] - v[0][1]], d2 = [v[2][0] - v[0][0], v[2][1] - v[0][1]], M = [(d1[0] * e2[1] - d2[0] * e1[1]) / det, (d1[1] * e2[1] - d2[1] * e1[1]) / det, (d2[0] * e1[0] - d1[0] * e2[0]) / det, (d2[1] * e1[0] - d1[1] * e2[0]) / det], dx = v[0][0] - M[0] * m[0][0] - M[2] * m[0][1], dy = v[0][1] - M[1] * m[0][0] - M[3] * m[0][1];
      if (Math.max(Math.hypot(dx * W, dy * H), Math.hypot((M[0] + dx) * W, (M[1] + dy) * H), Math.hypot((M[2] + dx) * W, (M[3] + dy) * H)) > 1.6) { blit(mSmear, smRT, { A: src, M: new T.Vector4(...M), d: new T.Vector2(dx, dy) }); src = smRT.texture; }
    }
  }
  if (titles) { blit(mLay, layRT, { A: src, B: ovAcc.texture }); src = layRT.texture; }
  // glow
  let s = src, sw = W, shh = H; for (let i = 0; i < LEV; i++) { blit(mDown, down[i], { A: s, px: new T.Vector2(1 / sw, 1 / shh), th: i ? 0 : p.th }); s = down[i].texture; sw = down[i].width; shh = down[i].height; }
  let u = down[LEV - 1].texture; for (let i = LEV - 2; i >= 0; i--) { blit(mUp, up[i], { A: u, B: down[i].texture, px: new T.Vector2(1 / down[i + 1].width, 1 / down[i + 1].height), k: p.spread }); u = up[i].texture; }
  if (p.strk > 0) { blit(mStreak, stA, { A: down[1].texture, st: 2.2 / stA.width, th: p.sth }); blit(mStreak, stB, { A: stA.texture, st: 9 / stA.width, th: 0 }); }
  blit(mOut, null, { A: src, B: u, S: stB.texture, D1: down[1].texture, ca: p.ca, vig: p.vig, grain: p.grain, seed: (f * 7.13) % 97, expo: p.expo, bars: p.bars, fade: p.fade, flash: p.flash, sat: p.sat, con: p.con, bloom: p.bloom / (1 + p.spread * 4), strk: p.strk, hal: p.hal, gain: new T.Vector3(...p.gain), lift: new T.Vector3(...p.lift), flashC: new T.Vector3(...p.flashC) });
}

/* ---------- pictures ---------- */
const bmps = new Map(), bye = b => setTimeout(() => b.close?.(), 2000);   // a picture still on a screen is never thrown away
export const bitmap = async (url, opt = {}) => {
  if (bmps.has(url)) return bmps.get(url);
  const r = await fetch(url); if (!r.ok) throw new Error('missing ' + url);
  const b = await createImageBitmap(await r.blob(), { imageOrientation: opt.noflip ? 'none' : 'flipY', premultiplyAlpha: opt.pre ? 'premultiply' : 'none', colorSpaceConversion: 'none' });
  bmps.set(url, b); if (bmps.size > 40) { const [k, o] = bmps.entries().next().value; bmps.delete(k); if (o.held) o.gone = true; else bye(o); } return b;
};
const setup = (x, o) => { x.colorSpace = o.data ? T.NoColorSpace : T.SRGBColorSpace; x.generateMipmaps = o.mip !== false; x.minFilter = o.mip !== false ? T.LinearMipmapLinearFilter : T.LinearFilter; x.magFilter = T.LinearFilter; x.anisotropy = o.ani ?? 4; x.flipY = false; if (o.repeat) x.wrapS = x.wrapT = T.RepeatWrapping; return x; };
export const picture = async (url, o = {}) => { const b = await bitmap(url, o); bmps.delete(url); const x = setup(new T.Texture(b), o); x.needsUpdate = true; return x; };
/** numbered frames that behave like a video, exact to the frame */
export class Reel {
  constructor(url, n, o = {}) { this.url = url; this.n = n; this.i = -1; this.tex = setup(new T.Texture(), { ani: 4, ...o }); }
  async at(i) { i = clamp(Math.round(i), 1, this.n); if (i === this.i) return; const b = await bitmap(this.url(i)), o = this.tex.image; b.held = (b.held || 0) + 1; this.i = i; if (o && (o.width !== b.width || o.height !== b.height)) this.tex.dispose(); this.tex.image = b; this.tex.needsUpdate = true; if (o?.held && !--o.held && o.gone) bye(o); }
}
export const drawn = (w, h, fn, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h); const t = new T.CanvasTexture(c); setup(t, o); t.flipY = true; t.needsUpdate = true; t.redraw = f => { f(x, w, h); t.needsUpdate = true; }; return t; };

/* ---------- a wet black floor: the scene mirrored, softened, broken up a little ---------- */
export class Mirror {
  constructor(k = .5) { this.rt = RT(W * k, H * k, { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.cam = new T.PerspectiveCamera(); this.m = new T.Matrix4(); this.plane = new T.Plane(new T.Vector3(0, 1, 0), .001); }
  /** y = height of the floor. Hide the floor itself while this runs. */
  shoot(scene, cam, y = 0, bg = 0) {
    const c = this.cam; cam.aspect = ASP; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const F = new T.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
    c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(F, cam.matrixWorld); c.matrix.scale(new T.Vector3(1, -1, 1)); // keep the winding
    c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.matrixWorldAutoUpdate = false;
    c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.near = cam.near; c.far = cam.far;
    this.plane.constant = -y + .002; const old = R.clippingPlanes; R.clippingPlanes = [this.plane]; R.setRenderTarget(this.rt); R.setClearColor(bg, 1); R.clear(); R.render(scene, c); R.clippingPlanes = old; R.setRenderTarget(null);
    this.m.set(.5, 0, 0, .5, 0, -.5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  }
}
export const free = o => o.traverse?.(n => { n.geometry?.dispose(); for (const m of [].concat(n.material || [])) m.dispose?.(); });
