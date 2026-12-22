precision highp float;
  varying vec2 v; uniform vec2 res; uniform mat3 rot; uniform float R, time, holo;
  uniform sampler2D tDay, tNight, tClouds, tWater; uniform vec3 sun;
  const float PI=3.14159265;
  vec2 sph(vec3 w){ float lon=atan(w.x,w.z); float lat=asin(clamp(w.y,-1.,1.)); return vec2(lon/(2.*PI)+.5, .5-lat/PI); }
  vec4 samp(sampler2D t, vec2 uv){
  #ifdef HAS_DERIV
    vec2 uv2=vec2(fract(uv.x+.5)-.5,uv.y);
    return fwidth(uv.x)<=fwidth(uv2.x)+1e-6 ? texture2D(t,uv) : texture2D(t,uv2);
  #else
    return texture2D(t,uv);
  #endif
  }
  void main(){
    float m=min(res.x,res.y);
    vec2 p=(v*res-res*.5)/(m*.5);
    float r=length(p);
    float px=2./m;
    vec3 atmo=mix(vec3(.25,.55,1.),vec3(.2,1.,.65),holo);
    if(r>R){
      float t=(r-R)/(R*.22);
      float halo=pow(clamp(1.-t,0.,1.),2.6)*mix(.55,.7,holo);
      gl_FragColor=vec4(atmo*halo,halo);
      return;
    }
    float z=sqrt(max(R*R-r*r,0.))/R;
    vec3 nv=vec3(p/R,z);
    vec3 w=rot*nv;
    vec2 uv=sph(w);
    float edge=smoothstep(R,R-px*1.5,r);
    float fres=pow(1.-z,2.4);
    if(holo>.5){
      float water=samp(tWater,uv).r;
      float land=1.-smoothstep(.3,.7,water);
      vec2 g=uv*vec2(220.,110.);
      vec2 f=fract(g)-.5;
      float cell=1.-smoothstep(.18,.34,length(f));
      float lat=abs(fract(uv.y*18.)-.5), lon=abs(fract(uv.x*36.)-.5);
      float grid=(1.-smoothstep(0.,.04,lat))*.18+(1.-smoothstep(0.,.03,lon))*.12;
      float scan=smoothstep(.0,.02,abs(fract(v.y*1.-time*.12)-.5)-.47);
      float band=.5+.5*sin(v.y*m*.9);
      vec3 c=vec3(.15,1.,.6)*cell*land*1.25+vec3(.2,.8,1.)*grid;
      c+=vec3(.1,.6,1.)*.08;
      c*=.85+.15*band; c+=vec3(.4,1.,.8)*(1.-scan)*.35;
      c+=atmo*fres*1.3;
      float a=clamp(.25+cell*land+grid+fres,0.,1.)*edge;
      gl_FragColor=vec4(c*edge,a);
      return;
    }
    vec3 day=samp(tDay,uv).rgb;
    vec3 night=samp(tNight,uv).rgb;
    float cl=samp(tClouds,uv+vec2(time*.002,0.)).r;
    float water=samp(tWater,uv).r;
    float l=dot(nv,sun);
    float dayAmt=smoothstep(-.12,.28,l);
    vec3 col=day*(.06+1.05*max(l,0.));
    col=mix(col,col+vec3(.03,.06,.12),water*.6);
    vec3 nl=pow(night,vec3(1.25))*vec3(1.6,1.15,.75)*1.9;
    col=mix(nl+day*.025,col,dayAmt);
    col=mix(col,vec3(1.)*(.08+.95*max(l,0.)),cl*.85*smoothstep(-.2,.3,l));
    vec3 h=normalize(sun+vec3(0.,0.,1.));
    float spec=pow(max(dot(nv,h),0.),60.)*water*(1.-cl)*.9;
    col+=vec3(1.,.85,.6)*spec;
    float term=exp(-pow(l*7.,2.))*.25;
    col+=vec3(1.,.45,.15)*term*(1.-cl*.5);
    col+=atmo*fres*(.35+.9*max(l+.25,0.));
    gl_FragColor=vec4(col*edge,edge);
  }
