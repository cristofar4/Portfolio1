// The three-line poster headline, shared by the build (HTML) and the browser (when you switch site).
// EM = letter widths of Inter at this weight, in hundredths of an em, so any word fits beside your arm.
const EM = Object.fromEntries('A73 B65 C73 D70 E61 F59 G74 H72 I27 J57 K70 L56 M90 N73 O75 P64 Q75 R65 S66 T64 U70 V72 W101 X71 Y70 Z64 a56 b61 c56 d61 e57 f39 g61 h59 i26 j26 k56 l26 m89 n59 o59 p61 q61 r39 s53 t38 u59 v56 w83 x54 y56 z53 _21 066 140 261 362 467 561 663 756 862 963'.split(' ').map(s => [s[0] === '_' ? ' ' : s[0], +s.slice(1)]));
const wide = s => ([...s].reduce((n, c) => n + (EM[c] || 60), 0) / 100 - s.length * .05).toFixed(2);
export const big = p => `<p class="pz__big" style="--w1:${wide('This ' + p.head[0])};--w2:${wide(p.head[1])};--w3:${wide(p.head[2])}"><span class="pz__l1">This <mark>${p.head[0]}</mark></span><span class="pz__l2">${p.head[1]}</span><span class="pz__l3">${p.head[2]}</span></p>`;
