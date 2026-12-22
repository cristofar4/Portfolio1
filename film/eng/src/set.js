// Things several shots share: website slabs, the wet floor, haze, dust, a lamp, the Earth from the menu.
import { T, Mirror, drawn, picture, rng, RAD, TAU } from './core.js';

/* a rounded, thin sheet of glass w x h, facing +z */
export const slabGeo = (w = 1.6, h = 1, d = .05, r = .035, bevel = .008) => {
  const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d + bevel); return g; // the front face sits on z = 0
};
/* dead pages: how websites looked when nobody cared */
export const deadPages = () => drawn(2400, 1000, x => {
  const lines = (a, b, w, n, s = 20) => { x.fillStyle = '#8d8d8b'; for (let i = 0; i < n; i++) x.fillRect(a, b + i * s, w * (i === n - 1 ? .6 : 1 - (i * 37 % 11) / 60), 7); };
  const broke = (a, b, w, h) => { x.fillStyle = '#b3b3b0'; x.fillRect(a, b, w, h); x.strokeStyle = '#8a8a87'; x.lineWidth = 3; x.strokeRect(a + 1.5, b + 1.5, w - 3, h - 3); x.strokeRect(a + 16, b + 16, 30, 30); x.beginPath(); x.moveTo(a + 18, b + 40); x.lineTo(a + 28, b + 28); x.lineTo(a + 36, b + 36); x.lineTo(a + 44, b + 30); x.stroke(); };
  for (let k = 0; k < 6; k++) {
    x.save(); x.translate((k % 3) * 800, (k / 3 | 0) * 500); x.beginPath(); x.rect(0, 0, 800, 500); x.clip(); x.fillStyle = '#c9c9c6'; x.fillRect(0, 0, 800, 500); x.fillStyle = '#4d4d4b'; x.textBaseline = 'alphabetic';
    const T1 = 'Times New Roman, Liberation Serif, serif', A1 = 'Arial, Liberation Sans, sans-serif';
    if (k === 0) { x.fillStyle = '#a4a4a1'; x.fillRect(0, 0, 800, 74); x.fillStyle = '#3c3c3a'; x.font = `bold 46px ${T1}`; x.fillText('Welcome to our website', 40, 53); x.fillStyle = '#b8b8b5'; x.fillRect(0, 74, 180, 426); x.fillStyle = '#5b5b59'; x.font = `22px ${T1}`; ['Home', 'About', 'Services', 'Gallery', 'Contact'].forEach((s, i) => { x.fillText(s, 34, 124 + i * 42); x.fillRect(34, 129 + i * 42, x.measureText(s).width, 2); }); lines(216, 116, 540, 6); broke(216, 262, 250, 170); lines(494, 268, 262, 8); }
    if (k === 1) { x.fillStyle = '#9b9b98'; x.fillRect(0, 0, 800, 52); broke(40, 82, 720, 200); lines(40, 316, 210, 7); lines(295, 316, 210, 7); lines(550, 316, 210, 7); }
    if (k === 2) { x.textAlign = 'center'; x.font = `bold 58px ${A1}`; x.fillText('Under construction', 400, 236); x.save(); x.beginPath(); x.rect(140, 280, 520, 46); x.clip(); for (let i = -2; i < 22; i++) { x.fillStyle = i % 2 ? '#55554f' : '#a7a7a2'; x.beginPath(); x.moveTo(120 + i * 30, 326); x.lineTo(150 + i * 30, 326); x.lineTo(176 + i * 30, 280); x.lineTo(146 + i * 30, 280); x.fill(); } x.restore(); x.fillStyle = '#6a6a67'; x.font = `22px ${A1}`; x.fillText('Please check back later', 400, 376); x.textAlign = 'left'; }
    if (k === 3) { x.textAlign = 'center'; x.font = `bold 50px ${T1}`; x.fillText('Our Company', 400, 78); x.font = `22px ${T1}`; x.fillText('Home  |  About Us  |  Products  |  Contact', 400, 118); x.textAlign = 'left'; x.fillStyle = '#999996'; x.fillRect(60, 142, 680, 3); lines(60, 176, 680, 7); x.fillStyle = '#5b5b59'; x.font = `24px ${T1}`; x.fillText('Click here', 60, 356); x.fillRect(60, 362, 98, 2); lines(60, 400, 680, 3); }
    if (k === 4) { x.fillStyle = '#a9a9a6'; x.fillRect(0, 0, 800, 90); x.fillStyle = '#4b4b49'; x.font = `bold 40px ${A1}`; x.fillText('COMPANY NAME', 40, 60); for (let i = 0; i < 6; i++) broke(40 + (i % 3) * 246, 122 + (i / 3 | 0) * 180, 226, 150); }
    if (k === 5) { x.font = `bold 44px ${T1}`; x.fillText('Lorem ipsum dolor sit amet', 50, 84); lines(50, 118, 700, 9); broke(50, 318, 160, 120); lines(236, 326, 514, 5); x.font = `18px ${T1}`; x.fillStyle = '#777774'; x.fillText('Copyright 2009. All rights reserved.', 50, 476); }
    x.restore();
  }
}, { ani: 8 });

/* many websites in one draw. cell = which of the 15 is playing, on = how alive it is */
export const herd = (list, atlas, dead, { geo = slabGeo(), gain = 1.05 } = {}) => {
  const n = list.length, m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .62, metalness: 0 }), mesh = new T.InstancedMesh(geo, m, n), a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); geo.setAttribute('aS', a);
  list.forEach((s, i) => a.setXYZW(i, s.cell, s.dead ?? i % 6, 0, 0)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; m.userData.u = { live: { value: atlas }, old: { value: dead }, gain: { value: gain }, dim: { value: 1 }, moonK: { value: 1 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS;varying vec4 vS;varying vec3 vL;varying float vFr,vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aS;vL=position;vFr=step(.9,normal.z);vUp=normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vS;varying vec3 vL;varying float vFr,vUp;uniform sampler2D live,old;uniform float gain,dim,moonK;
vec3 page(sampler2D t,vec2 u,float c,vec2 g,vec2 e){u=clamp(u,e,1.-e);float col=mod(c,g.x),row=floor(c/g.x+.001);vec2 q=vec2((col+u.x)/g.x,1.-(row+1.-u.y)/g.y);return textureGrad(t,q,dFdx(u)/g,dFdy(u)/g).rgb;}`)
      .replace('#include <map_fragment>', `vec2 fu=vec2(vL.x/1.6+.5,vL.y+.5);float ed=.0;float wipe=vS.z<=.001?0.:vS.z>=.999?1.:1.-smoothstep(vS.z*1.15-.15,vS.z*1.15,fu.y);vec3 od=page(old,fu,floor(vS.y+.5),vec2(3.,2.),vec2(.002));diffuseColor.rgb=mix(vec3(.028,.03,.034),od*.62*(1.-wipe),vFr);`)
      .replace('#include <emissivemap_fragment>', `vec3 lv=page(live,fu,floor(vS.x+.5),vec2(4.,4.),vec2(.004,.006));float scan=vS.z>.001&&vS.z<.999?exp(-pow((fu.y-vS.z*1.15+.08)*16.,2.)):0.;totalEmissiveRadiance+=vFr*dim*(lv*gain*wipe+vec3(1.,.93,.82)*(scan*3.2+vS.w))+(1.-vFr)*vS.w*vec3(1.,.9,.75)*.7;`)
      .replace('#include <opaque_fragment>', `vec3 eg=vec3(.010,.012,.016)+vec3(.30,.42,.66)*max(vUp,0.)*.42*moonK*(1.-wipe)+lv*(.30+.5*max(vUp,0.))*wipe+vec3(1.,.9,.75)*vS.w*.7;outgoingLight=mix(eg,outgoingLight,vFr);\n#include <opaque_fragment>`);
  };
  const d = new T.Object3D(); mesh.place = (i, p, r, s = 1, on = 0, fl = 0) => { d.position.set(...p); d.rotation.set(...r); d.scale.setScalar(s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); a.setZ(i, on); a.setW(i, fl); }; mesh.done = () => { mesh.instanceMatrix.needsUpdate = true; a.needsUpdate = true; }; return mesh;
};

const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
/* wet concrete / black glass. wet: 0 = patchy puddles, 1 = mirror everywhere */
export const floor = ({ size = 120, color = 0x0b0d11, rough = .55, wet = 0, refl = .8, blur = 2.2, bump = .012 } = {}) => {
  const mir = new Mirror(.5), m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }), mesh = new T.Mesh(new T.PlaneGeometry(size, size), m); mesh.rotation.x = -Math.PI / 2; mesh.receiveShadow = true;
  const u = m.userData.u = { mir: { value: mir.rt.texture }, mm: { value: mir.m }, wet: { value: wet }, refl: { value: refl }, blur: { value: blur }, bump: { value: bump }, ringR: { value: -1 }, ringK: { value: 0 }, ringC: { value: new T.Vector3(1, .82, .55) }, ringP: { value: new T.Vector2() } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 wP;uniform sampler2D mir;uniform mat4 mm;uniform float wet,refl,blur,bump,ringR,ringK;uniform vec3 ringC;uniform vec2 ringP;\n${NOISE}`)
      .replace('#include <map_fragment>', 'float pud=max(wet,smoothstep(.42,.60,fbm(wP.xz*.42+3.7)));float gr0=fbm(wP.xz*9.);diffuseColor.rgb*=mix(.75+.6*gr0,.35,pud);')
      .replace('#include <opaque_fragment>', `vec4 rp=mm*vec4(wP,1.);vec2 ru=rp.xy/rp.w;vec2 nz=(vec2(vn(wP.xz*7.),vn(wP.xz*7.+9.))-.5)*bump*(1.6-pud);ru+=nz;float vv=clamp(dot(normalize(cameraPosition-wP),vec3(0.,1.,0.)),0.,1.);float fr=.06+.94*pow(1.-vv,4.);
vec3 rc=textureLod(mir,ru,blur*.35).rgb*.45+textureLod(mir,ru+vec2(0.,.004),blur).rgb*.35+textureLod(mir,ru+vec2(0.,.012),blur+1.6).rgb*.2;float ins=step(0.,ru.x)*step(ru.x,1.)*step(0.,ru.y)*step(ru.y,1.);
outgoingLight+=rc*refl*mix(.16,1.,pud)*mix(.22,1.,fr);
if(ringK>0.){float dr=distance(wP.xz,ringP)-ringR;outgoingLight+=ringC*ringK*(exp(-dr*dr*5.)*1.6+exp(-abs(dr)*.9)*.25*step(dr,0.))*(.6+.8*gr0);}
#include <opaque_fragment>`);
  };
  mesh.shoot = (scene, cam, bg = 0) => { mesh.visible = false; mir.shoot(scene, cam, mesh.position.y, bg); mesh.visible = true; }; mesh.u = u; return mesh;
};

/* light you can see in the air */
export const beam = (r0, r1, len, color, soft = 1.5) => {
  const g = new T.CylinderGeometry(r0, r1, len, 48, 1, true); g.translate(0, -len / 2, 0);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(color) }, k: { value: 1 }, t: { value: 0 }, len: { value: len }, soft: { value: soft } },
    vertexShader: 'varying vec3 n,e;varying float y;varying vec3 w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;y=position.y;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 n,e,w;varying float y;uniform vec3 c;uniform float k,t,len,soft;${NOISE}void main(){float f=pow(abs(dot(normalize(n),normalize(e))),soft);float q=clamp(-y/len,0.,1.);float d=smoothstep(0.,.03,q)*pow(1.-q,1.35);float s=.65+.7*fbm(w.xy*1.6+vec2(t*.12,-t*.07));gl_FragColor=vec4(c*k*f*d*s,1.);}` });
  const o = new T.Mesh(g, m); o.renderOrder = 8; return o;
};
/* dust in the air */
export const dust = (n, box, size = .012, seed = 3) => {
  const r = rng(seed), p = new Float32Array(n * 3), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p.set([(r() - .5) * box[0], r() * box[1], (r() - .5) * box[2]], i * 3); s[i * 2] = r(); s[i * 2 + 1] = r(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 2));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, sz: { value: size }, hh: { value: 1 }, k: { value: .25 }, c: { value: new T.Color(.6, .75, 1) }, lp: { value: new T.Vector3(0, 9, 0) }, lk: { value: 0 }, lc: { value: new T.Color(1, .7, .4) } },
    vertexShader: 'attribute vec2 s;uniform float t,sz,hh,k,lk;uniform vec3 lp,c,lc;varying vec3 col;void main(){vec3 p=position+vec3(sin(t*.31+s.x*40.)*.22,sin(t*.23+s.y*50.)*.16,cos(t*.27+s.x*70.)*.22);vec4 w=modelMatrix*vec4(p,1.),q=viewMatrix*w;gl_Position=projectionMatrix*q;gl_PointSize=max(1.,sz*(.4+s.x)*projectionMatrix[1][1]*hh/max(.05,-q.z));vec3 d=w.xyz-lp;float cone=smoothstep(.62,.05,length(d.xz)/max(.2,-d.y))*step(d.y,0.);col=(c*k+lc*lk*cone)*(.3+s.y)*smoothstep(.15,.9,-q.z);}',
    fragmentShader: 'varying vec3 col;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col*smoothstep(1.,.1,d),1.);}' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 9; return o;
};
/* soft studio surroundings for reflections */
export const studio = (R, cards) => { const s = new T.Scene(), pm = new T.PMREMGenerator(R); s.background = new T.Color(0x020203); for (const [p, w, h, c, k] of cards) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); } const e = pm.fromScene(s, .02).texture; pm.dispose(); return e; };
/* the light that hangs behind things in fog */
export const glowCard = (w, h, color, pow = 1.6) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(...color) }, k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform vec3 c;uniform float k;void main(){float d=clamp(1.-length(v),0.,1.);gl_FragColor=vec4(c*k*pow(d,${pow.toFixed(2)}),1.);}` }); return new T.Mesh(new T.PlaneGeometry(w, h), m); };
/* a sky: deep above, light along the horizon, a glow where something is about to happen */
export const dome = (r = 60) => { const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Vector3() }, mid: { value: new T.Vector3() }, low: { value: new T.Vector3() }, glow: { value: new T.Vector3() }, gd: { value: new T.Vector3(0, .08, -1).normalize() }, gp: { value: 9 } },
  vertexShader: 'varying vec3 d;void main(){d=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,glow,gd;uniform float gp;${NOISE}void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(low,mid,smoothstep(-.02,.2,y));c=mix(c,top,smoothstep(.12,.65,y));float a=max(dot(n,gd),0.);c+=glow*(pow(a,gp)*.6+pow(a,gp*6.)*.7);float cl=fbm(vec2(atan(n.x,-n.z)*3.2,y*11.)+4.);c*=.72+.56*cl;gl_FragColor=vec4(c,1.);}` });
  const o = new T.Mesh(new T.SphereGeometry(r, 48, 24), m); o.renderOrder = -10; o.set = q => { for (const k in q) { const u = m.uniforms[k]; if (Array.isArray(q[k])) u.value.set(...q[k]); else u.value = q[k]; } }; return o; };
export { NOISE, RAD, TAU, picture };
