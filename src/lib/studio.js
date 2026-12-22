// The photo studio. Each photo ships as a cut-out plus a normal map (which way every point of the
// surface faces), so real lights can be moved around it. The photo itself is never repainted:
// only the light falling on it changes. One WebGL context serves every section.
import { calm, touch, pointer, stepPointer, lerp } from './env.js';

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';

const FS_ME = `precision highp float;varying vec2 v;uniform sampler2D A,N;uniform float R,sat,gam,expo,rlf;
uniform vec3 P[4],C[4],amb,rl,rr;uniform float D[4];
void main(){vec4 a=texture2D(A,v);if(a.a<.004){gl_FragColor=vec4(0.);return;}
vec3 c=a.rgb/a.a,n=texture2D(N,v).xyz*2.-1.;n=normalize(vec3(n.xy*rlf,n.z));float l=dot(c,vec3(.299,.587,.114));
vec3 al=pow(clamp(l+(c-l)*sat,0.,1.),vec3(gam)),s=vec3(v.x,v.y*R,0.),q=amb;
for(int i=0;i<4;i++){vec3 d=P[i]-s;float m=length(d),f=m/D[i];q+=clamp((dot(n,d/m)+.12)/1.12,0.,1.)/(1.+f*f)*C[i];}
float r=pow(clamp(1.-n.z,0.,1.),2.2);
vec3 o=al*q+r*(max(-n.x,0.)*rl+max(n.x,0.)*rr)*(.3+l);
gl_FragColor=vec4((1.-exp(-o*expo))*a.a,a.a);}`;

// The burgundy room behind the first section: out-of-focus lane lines with light running along them.
const FS_ROOM = `precision highp float;varying vec2 v;uniform float T,I,W;uniform vec2 K;
float g(float d,float w){return exp(-d*d/(w*w));}
vec3 lane(float x,float y,float a,float b,float p,float y0,float y1,float w0,float w1,float sp,float ph){
float t=(y-y0)/(y1-y0),u=clamp(t,0.,1.3);float cx=mix(a,b,pow(u,p));float w=mix(w0,w1,u);
float sl=(b-a)*p*pow(max(u,.02),p-1.)/(y1-y0)*W;float d=(x-cx)*W/sqrt(1.+sl*sl);
float f=smoothstep(-.02,.22,t)*smoothstep(1.25,.75,t);float run=0.;
for(int i=0;i<3;i++){float c=fract(T*sp+ph+float(i)*.37)*1.6-.3;run+=g(u-c,.07+.05*u)*(1.-.25*float(i));}
return (vec3(.62,.22,.055)*(.55+.35*u)+vec3(1.,.50,.16)*run*1.25)*g(d,w)*f;}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){float x=v.x,y=v.y;
float m=smoothstep(.10,.62,y)*smoothstep(1.06,.62,y);
vec3 c=mix(vec3(.020,.006,.030),vec3(.125,.010,.018),m);
c+=vec3(.20,.012,.022)*g(length(vec2((x-.5)*W*.8,(y-.60))),.42)*I;
c+=vec3(.16,.03,.02)*g(length(vec2((x-K.x)*W,(y-K.y))),.34)*I*.5;
vec3 L=lane(x,y,.265,-.05,1.12,.30,.84,.010,.034,.10,.0)+lane(x,y,.735,1.03,1.45,.30,.86,.010,.036,.085,.45)+lane(x,y,.775,.90,1.2,.74,1.12,.012,.026,.07,.2)*.55+lane(x,y,.16,.02,1.1,.70,1.14,.012,.026,.06,.7)*.35;
c+=L*I*.95;c*=1.-.5*pow(abs(x-.5)*2.,3.);c*=smoothstep(1.06,.70,y)*.92+.08;
c+=(h(v*917.)-.5)*.012;gl_FragColor=vec4(pow(max(c,0.),vec3(1./1.25)),1.);}`;

const PHOTO = { hedge: [1068, 1414], barber: [1200, 1296], sky: [980, 1090] };

/* lights: [x, y, z, reach] in widths of the photo (y down, z toward you) and [r, g, b] x strength */
const L = (x, y, z, reach, c, s) => ({ p: [x, y, z], d: reach, c: c.map(v => v * s) });
const DARK = L(0, 0, 1, 1, [0, 0, 0], 0);
export const MODES = {
  hero: { lights: [L(-.31, .24, .21, .74, [1, .075, .075], 3.9), L(1.2, .36, .20, .60, [1, .56, .34], 2.9), L(.78, -.30, .5, .72, [1, .70, .68], .95), DARK], amb: [.022, .007, .012], sat: .52, gam: 1.7, expo: 1.75, relief: 1.45, rl: [.55, .05, .06], rr: [.5, .26, .14] },
  // the real photo, only a little darker: a room light, a window behind, and the laptop screen from below (light 0, coloured by the website on it)
  lap: { lights: [L(-.13, .58, .34, .60, [1, .9, .82], 1.2), L(1.02, .05, .55, .9, [1, .96, .92], .55), L(.1, .1, .9, 1.2, [1, .94, .88], .46), DARK], amb: [.112, .105, .105], sat: .82, gam: 1.46, expo: 1.6, rl: [.14, .12, .10], rr: [.16, .16, .17] },
  wall: { lights: [L(-.3, .2, .5, .9, [1, .74, .34], 2.0), L(1.2, .3, .35, .7, [1, .62, .2], 1.9), L(.5, -.4, .8, .9, [1, .95, .86], 1.0), DARK], amb: [.10, .07, .04], sat: .72, gam: 1.6, expo: 1.55, rl: [.35, .22, .08], rr: [.6, .38, .12] },
  poster: { lights: [L(-.1, .39, .4, .6, [1, .12, .1], 2.2), L(.75, .22, .6, .6, [1, .93, .86], 2.4), DARK, DARK], amb: [.05, .04, .045], sat: .62, gam: 1.55, expo: 1.9, rl: [.55, .055, .04], rr: [.5, .45, .4] },
  tunes: { lights: [L(0, .22, .7, 1.1, [1, .9, .8], 2.5), L(1.1, .32, .4, .7, [1, .62, .35], 1.4), DARK, DARK], amb: [.32, .28, .26], sat: .95, gam: 1.25, expo: 1.75, rl: [.2, .18, .16], rr: [.3, .22, .15] },
  who: { lights: [L(-.32, .42, .32, .62, [1, .36, .10], 3.4), L(1.28, .30, .28, .60, [.10, .86, .92], 2.6), L(.5, .15, .95, .8, [1, .86, .74], .95), DARK], amb: [.030, .022, .024], sat: .72, gam: 1.6, expo: 1.85, relief: 1.35, rl: [.7, .24, .06], rr: [.06, .52, .58] },
};
const copy = m => ({ ...m, lights: m.lights.map(l => ({ p: [...l.p], d: l.d, c: [...l.c] })), amb: [...m.amb], rl: [...m.rl], rr: [...m.rr] });

let gl, cv, buf, me, room, ok = false;
const tex = {}, list = new Set(), ticks = new Set();

const program = fs => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); const k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
  return { p, u };
};
// no WebGL (or it was taken away): show the frozen photographs instead
const fallback = () => { ok = false; document.documentElement.classList.add('no-gl'); for (const n of document.querySelectorAll('.me noscript')) n.outerHTML = n.textContent; };
export const boot = () => {
  try {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) throw new Error('no WebGL');
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    me = program(FS_ME); room = program(FS_ROOM); ok = true;
    cv.addEventListener('webglcontextlost', fallback);
  } catch (e) { console.warn('Studio lights unavailable:', e.message); fallback(); }
  return ok;
};
const image = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = rej; i.src = src; });
const upload = (img, pre) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, pre ? gl.RGBA : gl.RGB, pre ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, img);
  for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
};
const photo = name => tex[name] ||= Promise.all([image(`./me/${name}.webp`), image(`./me/${name}-n.webp`)]).then(([a, n]) => ({ a: upload(a, true), n: upload(n, false) }));
const room2d = (w, h) => { if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h; gl.viewport(0, 0, w, h); };
const f3 = a => new Float32Array(a.flat());

const shoot = (t, m, k, w, h, R) => {
  room2d(w, h); gl.useProgram(me.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.n); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.a);
  const u = me.u; gl.uniform1i(u.A, 0); gl.uniform1i(u.N, 1); gl.uniform1f(u.R, R); gl.uniform1f(u.sat, m.sat); gl.uniform1f(u.gam, m.gam); gl.uniform1f(u.expo, m.expo); gl.uniform1f(u.rlf, m.relief || 1);
  gl.uniform3fv(u.P, f3(m.lights.map(l => l.p))); gl.uniform3fv(u.C, f3(m.lights.map(l => l.c.map(v => v * k * (l.k ?? 1))))); gl.uniform1fv(u.D, new Float32Array(m.lights.map(l => l.d)));
  gl.uniform3fv(u.amb, m.amb.map(v => v * k)); gl.uniform3fv(u.rl, m.rl.map(v => v * k * (m.lights[0].k ?? 1))); gl.uniform3fv(u.rr, m.rr.map(v => v * k * (m.lights[1].k ?? 1)));
  gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3);
};
/** One frozen frame of a lighting setup. tools/stills.mjs uses it to write public/me/still-*.webp. */
export const still = async (name, mode, w) => {
  if (!gl) boot(); const t = await photo(name), [pw, ph] = PHOTO[name], c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * ph / pw);
  shoot(t, MODES[mode], 1, c.width, c.height, ph / pw); c.getContext('2d').drawImage(cv, 0, cv.height - c.height, c.width, c.height, 0, 0, c.width, c.height); return c;
};

/** Put a photo in the studio. Returns { m: live settings, dim: 0..1, draw() } */
export const portrait = (el, opts = {}) => {
  const name = opts.photo || el.dataset.photo, mode = opts.mode || el.dataset.mode, canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d'), [pw, ph] = PHOTO[name];
  const o = { el, canvas, base: MODES[mode], m: copy(MODES[mode]), dim: opts.dim ?? 1, seen: false, dirty: true, move: opts.move, off: opts.off, copies: [], t: null };
  o.size = () => { const w = el.offsetWidth; if (!w) return; const dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, Math.min(opts.max || 1400, touch ? 900 : 1400) / (w * dpr)), W = Math.min(pw, Math.round(w * dpr * k)), H = Math.round(W * ph / pw); if (canvas.width !== W) { canvas.width = W; canvas.height = H; for (const c of o.copies) { c.width = W; c.height = H; } } o.dirty = true; };
  o.draw = () => {
    if (!ok || !o.t || !canvas.width) return; const w = canvas.width, h = canvas.height; shoot(o.t, o.m, o.dim, w, h, ph / pw);
    ctx.globalCompositeOperation = 'copy'; ctx.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
    for (const c of o.copies) { const x = c.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(canvas, 0, 0); }
    if (!o.on) { o.on = true; el.classList.add('is-lit'); }
  };
  new ResizeObserver(o.size).observe(el);
  new IntersectionObserver(([e]) => { o.seen = e.isIntersecting; o.dirty = true; }, { rootMargin: '20% 0px' }).observe(el);
  const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting || !ok) return; near.disconnect(); photo(name).then(t => { o.t = t; o.size(); o.ready?.(); }).catch(fallback); }, { rootMargin: '150% 0px' }); near.observe(el);
  if (ok) list.add(o);
  return o;
};
export const roomLight = (canvas, w = 480, h = 300) => {
  canvas.width = w; canvas.height = h; const ctx = canvas.getContext('2d'), o = { canvas, I: 1, copies: [], seen: true };
  o.draw = t => { if (!ok) return; const W = innerWidth / innerHeight; room2d(w, h); gl.useProgram(room.p); const u = room.u; gl.uniform1f(u.T, t); gl.uniform1f(u.I, o.I); gl.uniform1f(u.W, Math.max(.75, W)); gl.uniform2f(u.K, pointer.x, pointer.y); gl.drawArrays(gl.TRIANGLES, 0, 3); ctx.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); for (const c of o.copies) c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); };
  return o;
};
export const everyFrame = f => { ticks.add(f); return () => ticks.delete(f); };

let last = 0, held = false, every = touch ? 2 : 1, beat = 0, late = 0; // every: draw the light on each 2nd frame on phones
export const holdLights = on => { held = on; };
export const run = () => {
  const loop = ms => {
    requestAnimationFrame(loop); const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
    stepPointer(t, dt); for (const f of ticks) f(t, dt);
    late = dt > .034 ? late + 1 : Math.max(0, late - .5); if (late > 45 && every < 4) { every++; late = 0; } // a weak chip slows the lights down, never the scrolling
    if (held || beat++ % every) return;
    for (const o of list) { if (!o.seen || !o.t || o.off?.()) continue; if (o.move && !calm) { o.move(o, t, dt); o.dirty = true; } if (o.dirty) { o.dirty = false; o.draw(); } }
  };
  requestAnimationFrame(loop);
};
// swing light i of a portrait toward the pointer, around its home position
export const follow = (i, ax, ay, az = 0) => o => {
  const h = o.base.lights[i].p, l = o.m.lights[i].p, x = (pointer.x - .5) * 2, y = (pointer.y - .4) * 2;
  l[0] = lerp(l[0], h[0] + x * ax, .2); l[1] = lerp(l[1], h[1] + y * ay, .2); if (az) l[2] = lerp(l[2], h[2] + (1 - Math.abs(x)) * az, .2);
};
