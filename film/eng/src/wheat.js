// A field of wheat that moves in the wind and glows when the sun is behind it.
import { T, drawn, rng } from './core.js';
export const wheat = (spots, seed = 9) => {
  const tex = drawn(128, 1024, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.lineCap = 'round'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e9c877'); g.addColorStop(.35, '#cf9f4b'); g.addColorStop(1, '#6d5a2a');
    x.strokeStyle = g; x.lineWidth = 7; x.beginPath(); x.moveTo(64, h); x.quadraticCurveTo(66, 620, 64, 300); x.stroke();
    x.lineWidth = 9; x.beginPath(); x.moveTo(65, 800); x.quadraticCurveTo(90, 640, 118, 600); x.stroke(); x.beginPath(); x.moveTo(64, 900); x.quadraticCurveTo(34, 760, 8, 720); x.stroke();
    x.lineWidth = 2.2; x.strokeStyle = '#f0d58e'; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64 + s * 10, 300 - i * 24); x.quadraticCurveTo(64 + s * 26, 220 - i * 22, 64 + s * (30 + i * 2.5), 120 - i * 13); x.stroke(); }
    for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { x.save(); x.translate(64 + s * 13, 306 - i * 23); x.rotate(s * .42); const q = x.createRadialGradient(-3, -6, 2, 0, 0, 24); q.addColorStop(0, '#ffe6a4'); q.addColorStop(1, '#b9822f'); x.fillStyle = q; x.beginPath(); x.ellipse(0, 0, 11, 21, 0, 0, 7); x.fill(); x.restore(); }
  }, { ani: 4 });
  const g = new T.PlaneGeometry(.085, 1, 1, 6); g.translate(0, .5, 0); const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { map: { value: tex }, t: { value: 0 }, amb: { value: new T.Vector3(.4, .4, .4) }, sc: { value: new T.Vector3(1, .8, .5) }, sp: { value: new T.Vector3(0, 1.5, -1) } },
    vertexShader: 'attribute vec3 q;uniform float t;varying vec2 v;varying vec3 w;varying float s;void main(){v=uv;vec3 p=position;float h=p.y;p=(instanceMatrix*vec4(p,1.)).xyz;float g=sin(t*1.7+p.x*1.25+p.z*.8)+.5*sin(t*3.1+q.x*6.3+p.x*2.);p.x+=h*h*(q.y*.16+g*.055);p.z+=h*h*q.z*.12;p.y-=h*h*.03*abs(g);w=p;s=q.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'uniform sampler2D map;uniform vec3 amb,sc,sp;varying vec2 v;varying vec3 w;varying float s;void main(){vec4 c=texture2D(map,v);if(c.a<.4)discard;vec3 e=normalize(w-cameraPosition),l=normalize(sp-w);float th=pow(max(dot(e,l),0.),3.);float d=1./(1.+.06*dot(sp-w,sp-w));vec3 k=amb+sc*d*(.55+1.9*th*smoothstep(.0,.9,v.y));gl_FragColor=vec4(c.rgb*(.75+.5*s)*k*smoothstep(-.1,.7,v.y),1.);}' });
  const o = new T.InstancedMesh(g, m, spots.length), d = new T.Object3D(), r = rng(seed), q = new Float32Array(spots.length * 3); spots.forEach(([x, z, h], i) => { d.position.set(x, 0, z); d.rotation.set(0, r() * 3.14, 0); d.scale.set(.8 + r() * .5, h, 1); d.updateMatrix(); o.setMatrixAt(i, d.matrix); q.set([r(), r() * 2 - 1, r() * 2 - 1], i * 3); }); g.setAttribute('q', new T.InstancedBufferAttribute(q, 3)); o.frustumCulled = false; o.u = m.uniforms; return o;
};
