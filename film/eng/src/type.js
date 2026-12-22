// Type for the film: real extruded letters, and flat titles drawn at full size.
import { parse } from 'opentype.js';
import { T, drawn, clamp, E } from './core.js';

const fonts = {};
export const loadFonts = async () => {
  await Promise.all([900, 800, 700, 600].map(async w => { fonts[w] = parse(await (await fetch(`fonts/inter-${w}.ttf`)).arrayBuffer()); }));
  const a = new FontFace('Inter', 'url(fonts/inter.woff2)', { weight: '100 900' }), b = new FontFace('Pencil', 'url(fonts/hand.woff2)');
  for (const f of [a, b]) { await f.load(); document.fonts.add(f); }
};
const glyphs = new Map();
/** outline of one letter, 1 unit = the font size, y up */
export const outline = (ch, w = 900) => {
  const p = new T.ShapePath(), g = fonts[w].charToGlyph(ch);
  for (const c of g.getPath(0, 0, 1).commands) {
    if (c.type === 'M') p.moveTo(c.x, -c.y); else if (c.type === 'L') p.lineTo(c.x, -c.y); else if (c.type === 'Q') p.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y); else if (c.type === 'C') p.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
  }
  return p;
};
const solid = (ch, w, depth, bevel, seg) => {
  const k = [ch, w, depth, bevel, seg].join(); if (glyphs.has(k)) return glyphs.get(k);
  const g = new T.ExtrudeGeometry(outline(ch, w).toShapes(), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * .8, bevelOffset: -bevel * .8, bevelSegments: 3, curveSegments: seg });
  g.translate(0, 0, -depth / 2); glyphs.set(k, g); return g;
};
export const CAP = .727; // height of a capital, in font sizes
export const advance = (a, b, w) => { const f = fonts[w], A = f.charToGlyph(a), k = b ? f.getKerningValue(A, f.charToGlyph(b)) : 0; return (A.advanceWidth + k) / f.unitsPerEm; };
/** a line of solid letters standing on y = 0, centred on x. size is the height of a capital. */
export const letters = (str, mat, { size = 1, w = 900, depth = .16, bevel = .012, track = -.02, seg = 8, align = .5, space = 0 } = {}) => {
  const g = new T.Group(), em = size / CAP; let x = 0; g.letters = [];
  [...str].forEach((ch, i) => {
    const adv = advance(ch, str[i + 1], w) + track + (ch === ' ' ? space : 0);
    if (ch !== ' ') { const m = new T.Mesh(solid(ch, w, depth, bevel, seg), mat); m.scale.setScalar(em); m.position.x = x * em; m.castShadow = m.receiveShadow = true; m.userData = { x: x * em, w: (adv - track) * em, i, ch }; g.add(m); g.letters.push(m); }
    x += adv;
  });
  g.width = (x - track) * em; for (const m of g.letters) { m.position.x -= g.width * align; m.userData.x = m.position.x; } return g;
};
/** measure a flat line of text */
const mc = document.createElement('canvas').getContext('2d');
export const measure = (str, px, w = 800, track = -.03, fam = 'Inter') => { mc.font = `${w} ${px}px ${fam}`; mc.letterSpacing = `${track * px}px`; return mc.measureText(str).width; };
/** the paint for flat words: a = how visible, sl = slid out of its own line (0 = in place, 1 = gone), col can be brighter than white */
const ink = (tex, glow) => new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { map: { value: tex }, col: { value: new T.Vector3(glow, glow, glow) }, a: { value: 1 }, sl: { value: 0 } },
  vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D map;uniform vec3 col;uniform float a,sl;void main(){vec2 u=vec2(v.x,v.y+sl);if(u.y<0.||u.y>1.)discard;vec4 c=texture2D(map,u);float k=c.a*a;gl_FragColor=vec4(c.rgb*col*k,k);}' });
/** move every word of a title: fn(i, part) returns { a, sl, x, y, s, r, col } (all optional) */
export const pose = (g, fn) => g.parts.forEach((m, i) => { const q = fn(i, m.userData) || {}, u = m.material.uniforms; u.a.value = q.a ?? 1; u.sl.value = q.sl ?? 0; if (q.col !== undefined) Array.isArray(q.col) ? u.col.value.set(...q.col) : u.col.value.setScalar(q.col); m.position.set(m.userData.x + (q.x || 0), m.userData.y + (q.y || 0), 0); m.scale.setScalar(q.s ?? 1); m.rotation.z = q.r || 0; m.visible = u.a.value > .002; });
/** the small name plate that says which site we are looking at */
export const plate = (name, what, { x, y, px = 60, color = '#fff', bar = [1, 1, 1] }) => {
  const g = new T.Group(), n = title(name, { px, w: 800, x: x + px * .42, y, color }), d = title(what, { px: px * .5, w: 500, track: -.012, x: x + px * .42, y: y - px * .82, color }), b = new T.Mesh(new T.PlaneGeometry(px * .085, px * 1.62), new T.MeshBasicMaterial({ color: new T.Color(...bar), transparent: true, depthTest: false, toneMapped: false }));
  b.geometry.translate(0, -px * .81, 0); b.position.set(x, y + px * .76, 0); g.add(b, n, d);
  g.show = (t, a, z) => { const o = clamp((t - z) / .28), i = clamp((t - a) / .4); g.visible = t > a && t < z + .3; b.scale.y = Math.max(.001, E.outX(i) * (1 - E.inC(o))); pose(n, k => ({ sl: 1.02 * (1 - E.outX(clamp((t - a - .06 - k * .05) / .5))) + 1.02 * E.inC(o) })); pose(d, k => ({ a: .82, sl: 1.02 * (1 - E.outX(clamp((t - a - .16 - k * .03) / .5))) + 1.02 * E.inC(o) })); };
  return g;
};
/** a flat title as separate words, laid out in design pixels. Each word can move on its own. */
export const title = (str, { px = 100, w = 800, track = -.035, color = '#fff', x = 0, y = 0, align = 'left', fam = 'Inter', lead = 1, max = 0, by = 'word', ss = 1.5, glow = 1 } = {}) => {
  const g = new T.Group(); g.parts = []; const lines = str.split('\n'); if (max) { const m = Math.max(...lines.map(l => measure(l, px, w, track, fam))); if (m > max) px *= max / m; }
  lines.forEach((line, li) => {
    const full = measure(line, px, w, track, fam); let cx = align === 'left' ? 0 : align === 'right' ? -full : -full / 2; const bits = by === 'word' ? line.split(' ') : by === 'line' ? [line] : [...line];
    bits.forEach((b, bi) => {
      const adv = measure(b + (by === 'word' && bi < bits.length - 1 ? ' ' : ''), px, w, track, fam); if (b.trim()) {
        const tw = Math.ceil(measure(b, px, w, track, fam) + px * .5), th = Math.ceil(px * 1.5);
        const tex = drawn(Math.ceil(tw * ss), Math.ceil(th * ss), (c, W0, H0) => { c.scale(ss, ss); c.font = `${w} ${px}px ${fam}`; c.letterSpacing = `${track * px}px`; c.textBaseline = 'alphabetic'; c.fillStyle = color; c.fillText(b, px * .25, px * 1.08); });
        const m = new T.Mesh(new T.PlaneGeometry(tw, th), ink(tex, glow));
        const hx = x + cx - px * .25 + tw / 2, hy = y - li * px * lead + px * 1.08 - th / 2; m.position.set(hx, hy, 0); m.userData = { x: hx, y: hy, w: tw, li, i: g.parts.length, b }; g.add(m); g.parts.push(m);
      } cx += adv;
    });
  }); g.px = px; return g;
};
