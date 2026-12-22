// The portraits, lit by moving lights exactly as on the website. The photo is never repainted:
// only the light falling on it changes.
import { T, picture } from './core.js';
export const PHOTO = { hedge: [1068, 1414], barber: [1200, 1296], sky: [980, 1090] };
const L = (x, y, z, reach, c, s) => ({ p: [x, y, z], d: reach, c: c.map(v => v * s) }), OFF = L(0, 0, 1, 1, [0, 0, 0], 0);
export const light = L;
export const me = async (name, h, look = {}) => {
  const [a, n] = await Promise.all([picture(`img/${name}.webp`, { data: true, ani: 8 }), picture(`img/${name}-n.webp`, { data: true })]), [pw, ph] = PHOTO[name];
  const m = new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, uniforms: { A: { value: a }, N: { value: n }, R: { value: ph / pw }, sat: { value: .8 }, gam: { value: 1.5 }, expo: { value: 1.7 }, rlf: { value: 1.2 }, k: { value: 1 }, P: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, C: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, D: { value: [1, 1, 1, 1] }, amb: { value: new T.Vector3() }, rl: { value: new T.Vector3() }, rr: { value: new T.Vector3() }, cut: { value: 0 }, fogC: { value: new T.Vector3() }, fogK: { value: 0 } },
    vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D A,N;uniform float R,sat,gam,expo,rlf,k,cut,fogK;uniform vec3 P[4],C[4],amb,rl,rr,fogC;uniform float D[4];
void main(){vec2 u=vec2(v.x,1.-v.y);vec4 a=texture2D(A,u);if(a.a<.02)discard;vec3 c=a.rgb,n=texture2D(N,u).xyz*2.-1.;n=normalize(vec3(n.xy*rlf,n.z));float l=dot(c,vec3(.299,.587,.114));
vec3 al=pow(clamp(l+(c-l)*sat,0.,1.),vec3(gam)),s=vec3(v.x,v.y*R,0.),q=amb;
for(int i=0;i<4;i++){vec3 d=P[i]-s;float m=length(d),f=m/D[i];q+=clamp((dot(n,d/m)+.12)/1.12,0.,1.)/(1.+f*f)*C[i];}
float r=pow(clamp(1.-n.z,0.,1.),2.2);vec3 o=al*q+r*(max(-n.x,0.)*rl+max(n.x,0.)*rr)*(.3+l);
vec3 e=pow(1.-exp(-o*expo*k),vec3(2.2));float al2=smoothstep(.02,.98,a.a)*smoothstep(cut,cut+.05,1.-v.y);gl_FragColor=vec4(mix(e,fogC,fogK),al2);}`
  });
  const w = h * pw / ph, card = new T.Mesh(new T.PlaneGeometry(w, h), m); card.geometry.translate(0, h / 2, 0); card.renderOrder = 5;
  card.castShadow = true; card.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: a, alphaTest: .5, side: T.DoubleSide });
  card.set = ({ lights = [], amb = [.02, .02, .02], rl = [0, 0, 0], rr = [0, 0, 0], k = 1, ...o }) => {
    const u = m.uniforms; for (let i = 0; i < 4; i++) { const g = lights[i] || OFF, f = g.k ?? 1; u.P.value[i].set(...g.p); u.C.value[i].set(g.c[0] * f, g.c[1] * f, g.c[2] * f); u.D.value[i] = g.d; }
    u.amb.value.set(...amb); u.rl.value.set(...rl); u.rr.value.set(...rr); u.k.value = k; for (const q in o) if (u[q]) u[q].value = o[q]; };
  card.set(look); card.w = w; card.h = h; return card;
};
