// 54-64 s. The first screen of the website, built for real: the name, the person, the burning lines.
// Then how to reach them. Then the lamp goes off.
import { T, V, ASP, R, clamp, lerp, ramp, hit, fly, kf, wob, RAD, drawn, E } from '../core.js';
import { letters, title, pose } from '../type.js';
import { me, light } from '../me.js';
import { dust, studio } from '../set.js';

// the website's own room, light for light
const ROOM = `varying vec2 v;uniform float t,I,Lk,all;uniform vec2 K;const float W=1.7778;
float g(float d,float w){return exp(-d*d/(w*w));}
vec3 lane(float x,float y,float a,float b,float p,float y0,float y1,float w0,float w1,float sp,float ph){float q=(y-y0)/(y1-y0),u=clamp(q,0.,1.3);float cx=mix(a,b,pow(u,p));float w=mix(w0,w1,u);float sl=(b-a)*p*pow(max(u,.02),p-1.)/(y1-y0)*W;float d=(x-cx)*W/sqrt(1.+sl*sl);float f=smoothstep(-.02,.22,q)*smoothstep(1.25,.75,q);float run=0.;for(int i=0;i<3;i++){float c=fract(t*sp+ph+float(i)*.37)*1.6-.3;run+=g(u-c,.07+.05*u)*(1.-.25*float(i));}return (vec3(.62,.22,.055)*(.55+.35*u)+vec3(1.,.50,.16)*run*1.25)*g(d,w)*f;}
void main(){float x=v.x,y=v.y;vec3 c=vec3(0.);
if(all>.5){float m=smoothstep(.10,.62,y)*smoothstep(1.06,.62,y);c=mix(vec3(.020,.006,.030),vec3(.125,.010,.018),m)*(.25+.75*I);c+=vec3(.20,.012,.022)*g(length(vec2((x-.5)*W*.8,(y-.60))),.42)*I;c+=vec3(.16,.03,.02)*g(length(vec2((x-K.x)*W,(y-K.y))),.34)*I*.5;c*=1.-.5*pow(abs(x-.5)*2.,3.);c*=smoothstep(1.06,.70,y)*.92+.08;}
else{c=(lane(x,y,.265,-.05,1.12,.30,.84,.010,.034,.10,.0)+lane(x,y,.735,1.03,1.45,.30,.86,.010,.036,.085,.45)+lane(x,y,.775,.90,1.2,.74,1.12,.012,.026,.07,.2)*.55+lane(x,y,.16,.02,1.1,.70,1.14,.012,.026,.06,.7)*.35)*Lk;}
gl_FragColor=vec4(pow(max(c,0.),vec3(2.2/1.25))*(all>.5?1.25:2.2),1.);}`;

export default async A => {
  const scene = new T.Scene(), over = new T.Scene(), cam = new T.PerspectiveCamera(V ? 50 : 36, ASP, .05, 60), CUT = A + 4, OFF = A + 8.5;
  scene.environment = studio(R, [[[0, 6, 4], 8, 3, [1, .96, .94], 6], [[-6, 1, 3], 3, 6, [1, .12, .10], 5], [[6, 1, 3], 3, 6, [1, .45, .2], 4]]);
  const plane = (w, h, z, all) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ transparent: !all, depthWrite: false, blending: all ? T.NoBlending : T.AdditiveBlending, uniforms: { t: { value: 0 }, I: { value: 0 }, Lk: { value: 0 }, all: { value: all }, K: { value: new T.Vector2(.5, .5) } }, vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ROOM })); m.position.set(0, 2.6, z); m.renderOrder = all ? -5 : -4; scene.add(m); return m; };
  const wall = plane(V ? 22 : 24, V ? 15 : 13.5, -7, 1), lanes = plane(V ? 9.4 : 14.6, V ? 8.6 : 8.2, -2.6, 0);
  const wm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .34, emissive: 0xffffff, emissiveIntensity: 0 }), word = letters('CHRIS', wm, { size: 1, w: 800, depth: .24, bevel: .012, track: -.005, seg: 14 }), WK = (V ? 3.75 : 8.25) / word.width; word.letters.forEach(m => { m.material = wm.clone(); }); word.scale.setScalar(WK); word.position.set(0, V ? 4.28 : 2.78, V ? -1.1 : -1.6); scene.add(word);
  const top = new T.DirectionalLight(0xffffff, 0), redL = new T.PointLight(0xff2016, 0, 16, 1.2), ambL = new T.PointLight(0xff8a3c, 0, 16, 1.2); top.position.set(.4, 6, 6); redL.position.set(-4.6, 2.4, -3.4); ambL.position.set(4.6, 2.4, -3.4); scene.add(top, redL, ambL);
  const him = await me('hedge', 5.7), alt = await me('sky', 4.6); him.position.set(0, V ? -1.05 : -1.12, 0); scene.add(him, alt);
  const ember = dust(170, [11, 7, 7], .018, 12); ember.position.set(0, -.6, .5); ember.material.uniforms.c.value.setRGB(1, .36, .10); scene.add(ember);

  // words on the glass
  const sub = title('Websites that move.', { px: V ? 104 : 88, w: 600, track: -.045, align: 'center', x: 0, y: V ? -600 : -372, max: V ? 960 : 1500 }); over.add(sub);
  const X0 = V ? -470 : 96, head = title('Let\u2019s build\nyours.', { px: V ? 184 : 150, w: 800, track: -.05, x: X0, y: V ? 640 : 196, lead: .98 }), PXN = V ? 112 : 92, PXM = V ? 57 : 44, YN = V ? 196 : -146, YM = V ? 58 : -258, IS = V ? 92 : 74, GX = X0 + IS + (V ? 30 : 28);
  const num = title('0903 696 1268', { px: PXN, w: 700, track: -.03, x: GX, y: YN, by: 'char' }), mail = title('christopherpraise864@gmail.com', { px: PXM, w: 600, track: -.025, x: GX, y: YM, by: 'char', max: V ? 830 : 700 }); over.add(head, num, mail);
  const grab = async u => { const s = await (await fetch(u)).text(), d = / d="([^"]+)"/.exec(s)[1], n = +/viewBox="0 0 (\d+)/.exec(s)[1]; return { p: new Path2D(d), n }; }, [wa, ma] = await Promise.all([grab('img/ic/whatsapp.svg'), grab('img/ic/mail.svg')]);
  const badge = (ic, col, y, k) => { const m = new T.Mesh(new T.PlaneGeometry(IS, IS), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { m: { value: drawn(256, 256, c => { const s = 256 * k / ic.n; c.translate(128 * (1 - k), 128 * (1 - k)); c.scale(s, s); c.fillStyle = '#fff'; c.fill(ic.p); }, { ani: 4 }) }, c: { value: new T.Color(col) }, a: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D m;uniform vec3 c;uniform float a;void main(){float k=texture2D(m,v).a*a;gl_FragColor=vec4(c*k,k);}' })); m.position.set(X0 + IS / 2, y, 0); over.add(m); return m; };
  const b1 = badge(wa, '#25d366', YN + PXN * .355, .96), b2 = badge(ma, '#ffffff', YM + mail.px * .30, .96);
  const credit = title('Music: Escape Velocity by Scott Buckley \u2013 released under CC-BY 4.0. www.scottbuckley.com.au', { px: V ? 24 : 25, w: 500, track: -.01, align: 'center', y: V ? -60 : -8, max: V ? 1000 : 1500, by: 'line' }); over.add(credit);

  const path = V ? [{ t: A, p: [.5, 3.15, 9.6], l: [0, 3.15, 0] }, { t: A + .6, p: [.32, 3.12, 8.0], l: [0, 3.15, 0] }, { t: A + 4, p: [-.22, 3.0, 6.7], l: [0, 3.10, 0] }] : [{ t: A, p: [.9, 2.7, 9.4], l: [0, 2.85, 0] }, { t: A + .6, p: [.62, 2.72, 7.9], l: [0, 2.85, 0] }, { t: A + 4, p: [-.55, 2.78, 6.5], l: [0, 2.9, 0] }];
  const path2 = V ? [{ t: CUT, p: [.30, 4.5, 6.9], l: [.24, 4.62, 0] }, { t: CUT + .5, p: [.26, 4.52, 7.4], l: [.24, 4.62, 0] }, { t: A + 10, p: [.02, 4.52, 6.9], l: [.24, 4.62, 0] }] : [{ t: CUT, p: [1.55, 2.9, 5.0], l: [1.62, 2.95, 0] }, { t: CUT + .5, p: [1.66, 2.9, 5.5], l: [1.70, 2.95, 0] }, { t: A + 10, p: [2.05, 2.9, 5.15], l: [1.72, 2.96, 0] }];
  const flick = (q, a) => q < a ? 0 : q < a + .05 ? .8 : q < a + .12 ? .1 : lerp(.5, 1, ramp(q, a + .12, a + .5));
  const update = t => {
    const q = t - A, two = t >= CUT, pth = two ? path2 : path; cam.position.set(...fly(t, pth, 'p')); cam.position.x += wob(t * .8, 1) * .018; cam.position.y += wob(t * .7, 4) * .014; const l = fly(t, pth, 'l'); l[0] -= 17 * (1 - E.outX(clamp(q / .52))); if (!two) l[0] += .02 * hit(q - 2, 6) * Math.sin(q * 55) * (q > 2 ? 1 : 0); cam.up.set(two ? .012 : .05 * (1 - ramp(q, 0, .7)), 1, 0); cam.lookAt(...l); cam.fov = (V ? 50 : 36) + (two ? 0 : 7 * (1 - ramp(q, 0, .8, 'outC')) - 2.5 * hit(q - 2, 3) * (q > 2 ? 1 : 0));
    cam.lens = { a: two ? .05 : .032, f: cam.position.z - (two ? 0 : .1) };
    const off = t < OFF ? 1 : t < OFF + .05 ? .25 : 0, red = flick(q, .02) * off, amb = flick(q, .62) * off, key = flick(q, 1.0) * off, beat = q > 2 && !two ? hit(q - 2, 2.2) : two ? hit(t - CUT, 2.4) : 0;
    wall.material.uniforms.I.value = (red * .75 + .35 * beat) * off; wall.material.uniforms.K.value.set(two && !V ? .42 : .5, .5); wall.scale.setScalar(two ? 1.45 : 1); lanes.material.uniforms.Lk.value = (amb * .75 + .9 * beat) * off * (two ? .16 : 1); lanes.material.uniforms.t.value = 3.1 + q * 2.4 + 1.6 * E.outC(clamp((q - 2) / 1.2)); lanes.position.x = 0;
    word.visible = !two; word.letters.forEach((m, i) => { const a = .10 + i * .11, z = clamp((q - a) / .5), on = q < a ? 0 : q < a + .04 ? 1.2 : q < a + .09 ? .2 : 1; m.material.emissiveIntensity = on * (.42 + .5 * hit(q - a - .09, 6)); m.position.z = -.9 * (1 - E.outX(z)); m.material.color.setScalar(.12 + .88 * on); });
    top.intensity = .75 * key + .2 * red; redL.intensity = 34 * red; ambL.intensity = 30 * amb; scene.environmentIntensity = .08 + .16 * key; him.visible = !two; alt.visible = two;
    him.set({ k: 1, sat: .54, gam: 1.75, expo: 1.52, rlf: 1.45, amb: [.022 * red + .012 * key, .007 * red + .010 * key, .012 * red + .010 * key], rl: [.55 * red, .05 * red, .06 * red], rr: [.5 * amb, .26 * amb, .14 * amb],
      lights: [light(-.31 + .06 * Math.sin(t * .9), .24, .21, .74, [1, .075, .075], (3.9 + 1.5 * beat) * red), light(1.2 - .05 * Math.sin(t * .8), .36, .20, .60, [1, .56, .34], (2.9 + 1.8 * beat) * amb), light(.78, -.30, .5, .72, [1, .70, .68], .95 * key), light(.45, .05, .9, .8, [1, .86, .78], .26 * key)] });
    alt.set({ k: 1, sat: .62, gam: 1.7, expo: 1.75, rlf: 1.4, amb: [.020 * red, .009 * red, .012 * red], rl: [.55 * red, .05 * red, .06 * red], rr: [.55 * amb, .30 * amb, .18 * amb],
      lights: [light(-.12, .34, .24, .62, [1, .075, .075], (2.5 + 1.2 * beat) * red), light(1.16, .20, .34, .62, [1, .60, .38], (2.1 + 1.2 * beat) * amb), light(.74, -.12, .62, .62, [1, .84, .76], .95 * key)] });
    ember.material.uniforms.t.value = t * 1.6; ember.position.y = -.9 + (t - A) * .16; ember.material.uniforms.hh.value = (V ? 1920 : 1080) * .5; ember.material.uniforms.k.value = 1.1 * amb;
    sub.visible = q > .95 && q < 3.95; pose(sub, i => ({ sl: 1.02 * (1 - E.outX(clamp((q - 1.0 - i * .09) / .5))) + 1.02 * E.inC(clamp((q - 3.55 - i * .03) / .3)), col: 1.05 }));
    const w = t - CUT, gone = ramp(t, OFF + .30, OFF + .62), al = 1 - gone; head.visible = num.visible = mail.visible = b1.visible = b2.visible = two && al > .002;
    if (two) { pose(head, i => ({ a: al, sl: 1.02 * (1 - E.outX(clamp((w - i * .07) / .45))), col: 1.08 })); pose(num, i => ({ a: al, sl: 1.02 * (1 - E.outX(clamp((w - .50 - i * .032) / .42))), col: 1.08 })); pose(mail, i => ({ a: al * (w > 1.0 + i * .022 ? 1 : 0), y: -10 * (1 - E.outC(clamp((w - 1.0 - i * .022) / .2))), col: 1.0 }));
      const p1 = E.back(clamp((w - .46) / .34)), p2 = E.back(clamp((w - .96) / .34)); b1.scale.setScalar(Math.max(.001, p1)); b2.scale.setScalar(Math.max(.001, p2)); b1.material.uniforms.a.value = al * clamp(p1); b2.material.uniforms.a.value = al * clamp(p2); }
    credit.visible = t > OFF + .55; pose(credit, () => ({ a: .62 * ramp(t, OFF + .55, OFF + .8) * (1 - ramp(t, A + 9.72, A + 9.95)) }));
  };
  return { scene, over, cam, bg: 0x030103, n: t => t - A < .6 ? 26 : 12, shutter: .5, update,
    post: t => { const q = t - A, w = t - CUT; return { expo: 1.12, bloom: .30, strk: .10, sth: 2.4, vig: .36, con: .15, sat: 1.06, grain: .03, ca: .004 + .010 * hit(w, 8) * (w > 0 ? 1 : 0), flash: w >= 0 ? .26 * hit(w, 34) : 0, flashC: [1, .55, .42], hal: .10, fade: 1 - ramp(t, A + 9.9, A + 10, 'lin') }; } };
};
