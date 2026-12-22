// A laptop, built from scratch: dark metal, keys that glow, a lid that opens, and a screen that really lights the room.
// One unit is ten centimetres. The hinge runs along x at z = 0, the keyboard comes towards +z, the desk is y = 0.
import { T, R, V, W, H, drawn, clamp, lerp, rng, TAU, E, disk } from './core.js';
import { slabGeo } from './set.js';

export const SW = 3.12, SH = SW * 810 / 1440, BAR = .092;                // the screen: a 16:9 page under a slim window bar
const BW = SW + .20, BD = 2.26, BH = .115, LID = SH + BAR + .235, LT = .062, LIFT = .021;
const ROWS = [
  [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 1]), ['', 1]],
  [['`', 1], ...'1234567890-='.split('').map(c => [c, 1]), ['delete', 1.5]],
  [['tab', 1.5], ...'QWERTYUIOP[]'.split('').map(c => [c, 1]), ['\\', 1]],
  [['caps lock', 1.75], ...'ASDFGHJKL;\''.split('').map(c => [c, 1]), ['return', 1.75]],
  [['shift', 2.25], ...'ZXCVBNM,./'.split('').map(c => [c, 1]), ['shift', 2.25]],
  [['fn', 1], ['control', 1], ['option', 1], ['command', 1.25], ['', 5], ['command', 1.25], ['option', 1], ['', 1], ['', 1], ['', 1]],
];
const KX = 2.86, KZ0 = .235, KU = KX / 14.5, ROWH = [.6, 1, 1, 1, 1, 1.06], KD = ROWH.reduce((a, b) => a + b) * KU;

const merge = list => { // many small shapes into one
  let n = 0, m = 0; for (const [g] of list) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), k = new Float32Array(n), ix = new Uint32Array(m); let a = 0, b = 0; const v = new T.Vector3(), nm = new T.Matrix3();
  for (const [g, mat, key] of list) { nm.getNormalMatrix(mat); const P = g.attributes.position, N = g.attributes.normal, c = P.count; for (let i = 0; i < c; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mat).toArray(p, (a + i) * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(q, (a + i) * 3); k[a + i] = key; } if (g.index) for (let i = 0; i < g.index.count; i++) ix[b++] = g.index.getX(i) + a; else for (let i = 0; i < c; i++) ix[b++] = a + i; a += c; }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(p, 3)); o.setAttribute('normal', new T.BufferAttribute(q, 3)); o.setAttribute('key', new T.BufferAttribute(k, 1)); o.setIndex(new T.BufferAttribute(ix, 1)); return o;
};

export const mac = ({ name = 'CHRIS' } = {}) => {
  const g = new T.Group(), metal = new T.MeshPhysicalMaterial({ color: 0x24252a, metalness: .9, roughness: .46, clearcoat: 0, envMapIntensity: 1.0 }), edge = metal.clone(); edge.roughness = .24;
  const add = (o, p = g) => { o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  /* the base */
  const base = add(new T.Mesh(slabGeo(BW, BD, BH, .115, .017), metal)); base.rotation.x = -Math.PI / 2; base.position.set(0, LIFT + BH, BD / 2 + .015);
  const notch = add(new T.Mesh(slabGeo(.5, .05, .02, .02, .004), new T.MeshStandardMaterial({ color: 0x050506, roughness: .5 }))); notch.rotation.x = -Math.PI / 2; notch.position.set(0, LIFT + BH + .0015, BD - .012);
  const top = LIFT + BH, well = new T.Mesh(slabGeo(KX + .045, KD + .045, .01, .045, .002), new T.MeshStandardMaterial({ color: 0x020203, roughness: .9 })); well.rotation.x = -Math.PI / 2; well.position.set(0, top + .0012, KZ0 + KD / 2); well.receiveShadow = true; g.add(well);
  /* the keys */
  const list = [], where = []; let z = KZ0, id = 0; const flat = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
  ROWS.forEach((row, r) => { const h = ROWH[r] * KU, sum = row.reduce((a, k) => a + k[1], 0), u = KX / sum; let x = -KX / 2; for (const [t, w] of row) { const ww = w * u; list.push([slabGeo(ww - .026, h - .026, .034, .026, .007), new T.Matrix4().compose(new T.Vector3(x + ww / 2, top + .026, z + h / 2), flat, new T.Vector3(1, 1, 1)), id]); where.push({ t, x: x + ww / 2, z: z + h / 2, w: ww, h, r, id: id++ }); x += ww; } z += h; });
  const TW = 3072, TH = Math.round(TW * KD / KX), leg = drawn(TW, TH, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const k of where) { if (!k.t) continue; const X = (k.x / KX + .5) * w, Y = (k.z - KZ0) / KD * h, long = k.t.length > 1 && !/^F\d/.test(k.t); c.font = `500 ${(long ? .043 : /^F\d/.test(k.t) ? .046 : .082) / KX * w}px Inter`; c.fillText(k.t, X, Y); }
  }, { ani: 16 });
  const kU = { leg: { value: leg }, on: { value: 0 }, wave: { value: 9 }, kc: { value: new T.Vector3(1, .92, .88) } }, keyM = new T.MeshStandardMaterial({ color: 0x0b0b0d, roughness: .52, metalness: 0, envMapIntensity: .7 });
  keyM.onBeforeCompile = s => { Object.assign(s.uniforms, kU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kp;varying float kt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nkp=position;kt=normal.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 kp;varying float kt;uniform sampler2D leg;uniform float on,wave;uniform vec3 kc;')
    .replace('#include <emissivemap_fragment>', `vec2 lu=vec2(kp.x/${KX.toFixed(4)}+.5,1.-(kp.z-${KZ0.toFixed(4)})/${KD.toFixed(4)});float lt=on*smoothstep(0.,.5,wave-abs(kp.x)*.9-(kp.z-${KZ0.toFixed(3)})*.25);totalEmissiveRadiance+=kc*lt*(texture2D(leg,lu).r*step(.9,kt)*1.25+(1.-smoothstep(${(top - .004).toFixed(4)},${(top + .02).toFixed(4)},kp.y))*vec3(1.,.42,.30)*.16);`); };
  const keys = add(new T.Mesh(merge(list), keyM));
  const pad = add(new T.Mesh(slabGeo(1.32, .80, .008, .05, .002), new T.MeshPhysicalMaterial({ color: 0x1e1f23, metalness: .85, roughness: .42, envMapIntensity: 1 }))); pad.rotation.x = -Math.PI / 2; pad.position.set(0, top + .002, KZ0 + KD + .10 + .40);
  for (const s of [-1, 1]) for (const zz of [.18, BD - .22]) { const f = new T.Mesh(new T.CylinderGeometry(.075, .07, LIFT, 24), new T.MeshStandardMaterial({ color: 0x030303, roughness: .9 })); f.position.set(s * (BW / 2 - .28), LIFT / 2, zz); g.add(f); }
  const bar = add(new T.Mesh(new T.CylinderGeometry(.034, .034, BW - .5, 24), new T.MeshStandardMaterial({ color: 0x08080a, roughness: .45 }))); bar.rotation.z = Math.PI / 2; bar.position.set(0, top + .012, .035);
  /* the lid turns around the hinge: 0 = shut, 108 degrees = open */
  const hinge = new T.Group(); hinge.position.set(0, top + .014, .035); g.add(hinge); const lid = new T.Group(); hinge.add(lid);
  const shell = add(new T.Mesh(slabGeo(BW, LID, LT, .115, .016), edge), lid); shell.position.set(0, LID / 2 + .012, 0); // front face (z = 0) carries the glass, the back is metal
  const glass = new T.Mesh(slabGeo(BW - .035, LID - .035, .004, .10, .001), new T.MeshPhysicalMaterial({ color: 0x010102, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .55 })); glass.position.set(0, LID / 2 + .012, .0042); glass.receiveShadow = true; lid.add(glass);
  const sy = .012 + .125 + SH / 2, scr = new T.Mesh(new T.PlaneGeometry(SW, SH + BAR), null); scr.position.set(0, sy + BAR / 2, .0062); lid.add(scr);
  const cam = new T.Mesh(new T.CircleGeometry(.011, 20), new T.MeshBasicMaterial({ color: 0x0a0d18 })); cam.position.set(0, LID - .048, .0066); lid.add(cam);
  // the name, cut into the back of the lid
  const tag = drawn(1024, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 190px Inter'; c.letterSpacing = '6px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2 + 3, h / 2 + 8); }, { ani: 16, data: true });
  const tm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: tag }, k: { value: .5 }, c: { value: new T.Vector3(1, .32, .2) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D m;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c*k,texture2D(m,v).r);}' });
  const mark = new T.Mesh(new T.PlaneGeometry(.92, .23), tm); mark.rotation.y = Math.PI; mark.rotateZ(Math.PI); mark.position.set(0, LID * .52, -LT - .0015); lid.add(mark);
  // the light of the screen: for every instant of the frame it comes from another spot on the glass
  const lamp = new T.SpotLight(0xffffff, 0, 0, 1.36, 1, 2); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.camera.near = .02; lamp.shadow.camera.far = 14; lamp.shadow.bias = -.002; lamp.shadow.normalBias = .01; lid.add(lamp, lamp.target);
  g.open = a => { hinge.rotation.x = Math.PI / 2 - a; }; g.open(0);
  /** col = the light's colour, k = strength, at = [x0, x1] the part of the screen that is lit (0..1) */
  g.shine = (col, k, i, N, at = [0, 1]) => { const [dx, dy] = disk((i * (N % 7 ? 7 : 5)) % N, N, .4), u = clamp(.5 + dx * .47), v = clamp(.5 + dy * .47); lamp.position.set((lerp(at[0], at[1], u) - .5) * SW, sy + (v - .5) * SH, .035); lamp.target.position.set(lamp.position.x * .8, lamp.position.y - .55, 1.4); lamp.color.setRGB(...col); lamp.intensity = k; };
  g.keys = (on, wave) => { kU.on.value = on; kU.wave.value = wave; };
  /** the middle of the 16:9 page in the world, and which way it faces */
  g.face = () => { g.updateMatrixWorld(true); const c = new T.Vector3(0, sy, .0062).applyMatrix4(lid.matrixWorld), n = new T.Vector3(0, 0, 1).transformDirection(lid.matrixWorld), u = new T.Vector3(0, 1, 0).transformDirection(lid.matrixWorld); return { c, n, u }; };
  Object.assign(g, { scr, glass, lid, hinge, lamp, metal, keyM, mark: tm, sy, top, KZ0, KD, KX, BD, BW, LID }); return g;
};

/** what is on the screen: a window bar and a page. frag gets p = place on the page (0..1, y up) and returns its colour */
export const screenMat = (uniforms, frag, { dark = 1 } = {}) => new T.ShaderMaterial({ uniforms: { on: { value: 1 }, gain: { value: 1 }, ...uniforms }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `precision highp float;varying vec2 v;uniform float on,gain;\n${frag.head || ''}\nvec3 page(vec2 p){${frag.page}}
void main(){const float b=${(BAR / (SH + BAR)).toFixed(5)};vec3 c;vec2 q=vec2(v.x*${SW.toFixed(3)},v.y*${(SH + BAR).toFixed(4)});
if(v.y>1.-b){c=${dark ? 'vec3(.012,.011,.013)' : 'vec3(.80)'};float y=${(SH + BAR / 2).toFixed(4)};for(int i=0;i<3;i++){float d=length(q-vec2(.075+float(i)*.062,y))-.0165;vec3 k=i==0?vec3(.95,.13,.09):i==1?vec3(.95,.52,.05):vec3(.10,.62,.12);c=mix(k*.8,c,smoothstep(-.002,.002,d));}vec2 e=abs(q-vec2(${(SW / 2).toFixed(3)},y))-vec2(.42,.0);float d=length(max(e,0.))-.027;c=mix(c+.035,c,smoothstep(-.002,.002,d));}
else c=page(vec2(v.x,v.y/(1.-b)));
vec2 r=abs(q-vec2(${(SW / 2).toFixed(4)},${((SH + BAR) / 2).toFixed(4)}))-vec2(${(SW / 2 - .035).toFixed(4)},${((SH + BAR) / 2 - .035).toFixed(4)});float o=length(max(r,0.))-.035;c*=1.-smoothstep(-.002,.002,o);gl_FragColor=vec4(c*on*gain,1.);}` });
export { BW, BD, LID, KU };
