import * as THREE from "three";
import { Ct, Fn, K, Si, Ve, bt, kt, ze } from "../engine/math.js";
import { Bn, Fe } from "../engine/gfx.js";

var Wv = 0.32;
var zr = (i) => 9 + Wv * Math.max(10 - i, 0) + 0.22 * Math.max(i - 20, 0),
  Xv = (i) => 0.56 * (Wv * Math.max(10 - i, 0));
function ka(i, t) {
  let e = zr(t),
    n = i / e,
    o = t < 10 ? Math.log(e / 9) / Wv : t < 20 ? (10 - t) / 9 : -1.111 - Math.log(e / 9) / 0.22,
    s = Math.hypot(i, t),
    a = Ct((s - 0.4) / 2.4);
  return e * dR(n, o) * a * a * (3 - 2 * a);
}
function dR(i, t) {
  return (
    0.02 * (1 + Math.sin(i * 5.3 + 1) * Math.sin(t * 4.1 + 0.5)) +
    0.01 * Math.sin(i * 11 + t * 7) +
    0.05 * Ct((Math.abs(i) - 0.45) / 0.6) ** 2
  );
}
var pR =
    Bn +
    `
uniform highp sampler3D tN; uniform float uTan,uAsp,uSunI,uAmb,uTerm,uTermW,uSc,uT,uKin,uGlowI,uNSteps,uZeta,uFg,uNight; uniform vec3 uRo,uRt,uUp,uFw,uSun; uniform vec2 uJit; uniform sampler2D tG; uniform float uFrame;
vec4 nz(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(tN,(i+f+.5)/32.,0.); }
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ogive(vec2 p,float w,float h){ p.x=abs(p.x); if(p.y<h) return max(p.x-w,-p.y); float R=w*1.5; return length(vec2(p.x+R-w,p.y-h))-R; }
float gS,gPx,gY,gSt,gM;
float hills(vec2 p){ float e=max(abs(p.x)-.45,0.)/.6; return .020*(1.+sin(p.x*5.3+1.)*sin(p.y*4.1+.5))+.010*sin(p.x*11.+p.y*7.)+.05*min(e*e,1.); }
// world -> self-similar nave coordinates
vec3 toQ(vec3 p,out float S,out float st){
  float zz=max(10.-p.z,0.), zf=max(p.z-20.,0.); S=9.+.32*zz+.22*min(zf,40.)+.15*max(zf-40.,0.); float drop=.1792*zz;
  vec3 q=vec3(p.x/S,(p.y+drop)/S, p.z<10.? log(S/9.)/.32 : p.z<20.?(10.-p.z)/9.: zf<40.? -1.111-log(S/9.)/.22 : -4.2116-log(S/17.8)/.15);
  float b=q.z/1.5, fz=floor(b), lzz=b-fz; st=q.z<0.?0.:(drop-.56*(9.*exp(.48*max(fz,0.))-9.))/S; st*=1.-smoothstep(.885,.965,lzz+.045*sin(q.x*1.9+fz*2.+1.1*sin(q.x*3.1+fz))+.012*sin(q.x*11.+2.*sin(q.x*5.1+fz))); return q; }
vec3 gQ;
// a natural arch: a fin of bedded rock with an opening, thick at the feet
float archRock(vec2 p,float dz,float w,float h,float k,float r0,float z0){ p.x=abs(p.x); float R=w*k; float s=p.y<h? p.x-w : length(vec2(p.x+R-w,p.y-h))-R; float fl=smoothstep(h+w*.85,-.1,p.y); vec2 q=abs(vec2(s-r0*.25*fl,dz))-vec2(r0*(1.+.75*fl*fl),z0*(1.+.9*fl)); return length(max(q,0.))+min(max(q.x,q.y),0.)-r0*.22; }
float map(vec3 p,bool det){
  float S,st; vec3 q0=toQ(p,S,st); gS=S; gY=q0.y; gSt=st; vec3 q=q0;
  vec3 n1=sin(q.yzx*vec3(2.3,2.1,2.6)+vec3(1.,4.,2.)+1.3*sin(q.zxy*vec3(3.1,3.7,2.9)+vec3(2.,0.,5.)));
  vec3 n2=sin(q.zxy*vec3(8.3,7.1,9.6)+n1.yzx*1.7);
  q+=n1*vec3(.075,.030,.045)+n2*vec3(.015,.010,.012); float px=gPx/S; gQ=q;
  // flanks: two eroded mountain walls, the right one low enough to let the sun in
  float bt=abs(cos(q.z*1.0472)); bt*=bt;
  float face=3.0+.50*q.y+.06*sin(q.y*3.4+n1.x*2.2)-.85*bt*smoothstep(3.4,.2,q.y); float L=(face-q.x)*.80, R=(3.4+.7*q.y-.5*bt+q.x)*.78; if(min(L,R)<.9){ float pk=nz(vec3(q.z*1.15,q.x*.5,3.)).x*.65+nz(vec3(q.z*3.1,q.x*1.3,9.)).y*.35; L=smax(L,(q.y-1.35-2.3*pk)*.62,.12); R=smax(R,(q.y-.10-.85*pk)*.7,.14); } else { L=max(L,(q.y-3.65)*.62); R=max(R,(q.y-.95)*.7); }
  // the same arch, at every size: a crowd of little ones on the snow, portals across the way, portals around those
  float i2=floor(q.z/3.+.5), d2=q.z-i2*3., g2=sin(i2*2.1+.6); float gr=q.z>0.?.32:-.15; float ex=exp(gr*d2); float x2=(q.x-.22*g2)*ex; float T2=archRock(vec2(x2,(q.y+.2)*ex),d2,1.80+.12*g2,.80,1.46,.185,.13); T2=smax(T2,-ogive(vec2(abs(x2)-2.02,q.y+.05),.12,.26),.03); if(i2<-1.5) T2=max(T2,abs(d2)*0.+.9);
  float z3=q.z-1.2, i3=floor(z3/6.+.5), d3=z3-i3*6.; ex=exp(gr*clamp(d3,-1.5,1.5)); float x3=(q.x+.35*sin(i3*2.7+1.))*ex; float T3=archRock(vec2(x3,(q.y+.3)*ex),d3,4.5,1.2,1.38,.50,.30); T3=smax(T3,-ogive(vec2(abs(x3)-4.9,q.y+.1),.34,.75),.06); if(i3<-.5) T3=max(T3,1.2);
  float z4=q.z-2.6, i4=floor(z4/12.+.5), d4=z4-i4*12.; ex=exp(gr*clamp(d4,-1.5,1.5)); float T4=archRock(vec2(q.x+.9*sin(i4*1.9+2.),q.y+.4)*ex,d4,10.5,3.2,1.40,.80,.30); if(i4<-1.5) T4=max(T4,2.);
  float shear=1./sqrt(1.+.11*dot(q0.xy,q0.xy)); float A=min(min(T2,T3),T4)*.80; float d=smin(min(L,R)*shear,A,.16); gM=0.;
  // erosion: big joints, organ-pipe fluting, benches and fine beds
  if(d<.22){ vec4 b1=nz(vec3(q.x*1.6,q.y*.6,q.z*1.6)), b2=nz(vec3(q.x*3.5,q.y*1.2,q.z*3.5)+5.); float e=(abs(b1.x-.5)-.22)*.105+(abs(b2.x-.5)-.22)*.060;
    float bn=nz(vec3(q.x*.7,q.y*9.+n1.z*.8,q.z*.7)).y, bs=smoothstep(.42,.56,bn); e+=(bs-.5)*.020;
    if(det){ float am=.040,fr=8.5; for(int i=0;i<4;i++){ float f=1.-smoothstep(.30,.85,px*fr); if(f<=0.)break; vec4 nn=nz(vec3(q.x*fr,q.y*fr*(i<2?.10:.22),q.z*fr)+float(i)*5.3); e+=(abs(nn.x-.5)-.21)*am*f*(.45+.55*bs); fr*=2.25; am*=.50; }
      float b3=nz(vec3(q.x*1.6,q.y*74.+n2.x,q.z*1.6)).z; e+=(b3-.5)*.0042*(1.-smoothstep(.0022,.008,px)); }
    d+=e*smoothstep(.22,.11,d); }
  float rr=smoothstep(.4,2.8,length(p.xz)); float fl=(q0.y-st-hills(q0.xz)*rr); { float zz=fract(q0.z/1.5); fl*=q0.z>0.&&zz>.80?.55:.86; } 
  if(det&&fl<.08){ float f=1.-smoothstep(.1,.5,px*30.); fl-=((nz(vec3(q0.x*6.+q0.z*2.,q0.z*30.,2.)).y-.5)*.0032+(nz(vec3(q0.xz*vec2(5.,9.),7.)).x-.5)*.010)*f*rr; }
  fl*=shear; gM=smoothstep(.10,-.03,fl-d); d=smin(d,fl,.18*rr+.001);
  return d*S; }
vec3 sunCol(){ return vec3(1.,.47,.20)*11.5*uSunI; }
// air, by depth: ultramarine near, rose in the middle distance, apricot under the sun and celadon away from it
vec3 hazeCol(vec3 rd,float k){ float sd=dot(rd,uSun); vec3 n=vec3(.020,.060,.200); vec3 m=mix(vec3(.060,.150,.340),vec3(.430,.190,.280),smoothstep(.42,.96,sd)); vec3 fcol=mix(vec3(.205,.375,.395),vec3(.66,.31,.20),smoothstep(.80,1.,sd)); fcol=mix(fcol,vec3(.18,.34,.44),smoothstep(.18,.62,rd.y)*.55); return mix(mix(n,m,smoothstep(0.,.40,k)),fcol,smoothstep(.30,1.,k))*uAmb; }
vec3 hazeSun(vec3 rd){ float s=max(dot(rd,uSun),0.); return (vec3(1.10,.40,.24)*pow(s,7.)*.17+vec3(2.6,1.20,.58)*pow(s,60.)*.60)*uSunI*uSunI; }
vec3 beyond(vec3 rd,float px){ vec3 c=hazeCol(rd,1.)+hazeSun(rd); float sd=dot(rd,uSun); c+=vec3(26.,15.,8.)*smoothstep(.99900,.99955,sd)*uSunI; return c; }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1,-1); gPx=e; return normalize(k.xyy*map(p+k.xyy*e,true)+k.yyx*map(p+k.yyx*e,true)+k.yxy*map(p+k.yxy*e,true)+k.xxx*map(p+k.xxx*e,true)); }
float glowAt(vec2 xz){ vec2 u=(xz-vec2(-13.,-9.))/vec2(26.,52.); if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))) return 0.; vec2 g=textureLod(tG,u,0.).rg; return g.r*smoothstep(g.g-.02,g.g+.10,uKin); }
float sunVis(float y){ return smoothstep(uTerm,uTerm+uTermW,y); }
`,
  mR =
    pR +
    `
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec2 uv=(gl_FragCoord.xy+uJit)/uRes*2.-1.; vec3 rd=normalize(uFw+uRt*uv.x*uTan*uAsp+uUp*uv.y*uTan); vec3 ro=uRo; float px=uTan*2./uRes.y*.75; float FAR=13.*uSc+60.; float n0=fract(ign(gl_FragCoord.xy)+uFrame*.618034);
  float t=.01*uSc*n0*.2+.0005,d=1.; int N=int(uNSteps); float pd=0.; for(int i=0;i<N;i++){ gPx=px*t; d=map(ro+rd*t,true); if(d<px*t*.85||t>FAR) break; t+=d*(.70+.22*smoothstep(.1,.8,d/gS)); }
  vec3 c; bool hit=t<FAR&&d<px*t*1.8;
  if(hit){ vec3 p=ro+rd*t; float e=max(px*t*1.1,.00002); vec3 n=nrm(p,e); float S=gS,mf=gM,qy=gY; gPx=px*t*4.;
    float ao=0.,w=1.; for(int k=1;k<=3;k++){ float h=.020*float(k*k)*1.5*S; ao+=clamp(map(p+n*h,false)/h*1.35,0.,1.); } ao*=.3334; ao=ao*(.20+.80*ao);
    float sv=sunVis(p.y)*mix(.10,1.,smoothstep(24.,62.,length(p.xz-vec2(0.,12.))))*mix(1.,smoothstep(1.9,2.9,t/uSc),uFg*.95*mf); float sh=0.; float df=max(dot(n,uSun),0.); float q=dot(n,uSun);
    if(uSunI*sv>.002){ if(q>-.15){ sh=1.; float st=(e*5.+.015*S)*(.6+.8*n0); gPx=px*t*6.; for(int k=0;k<15;k++){ float h=map(p+n*e*3.+uSun*st,false); sh=min(sh,14.*h/st); if(sh<.01||st>7.*S)break; st+=clamp(h,.018*S+st*.06,1.3*S); } sh=clamp(sh,0.,1.); sh=sh*sh*(3.-2.*sh); } }
    vec3 gq=gQ; vec4 nn=nz(vec3(gq.x*.9,gq.y*9.,gq.z*.9)), n3=nz(vec3(gq.x*2.,gq.y*37.,gq.z*2.)); float u=nn.x*.65+n3.y*.35; vec3 rock=mix(vec3(.30,.125,.105),vec3(.72,.42,.27),smoothstep(.25,.6,u)); rock=mix(rock,vec3(.86,.74,.60),smoothstep(.58,.82,u)); rock=mix(rock,vec3(.34,.33,.46),.6*smoothstep(.55,.8,nn.z));
    float snow=max(smoothstep(.60,.86,n.y+.22*(nn.w-.5)),mf*smoothstep(.45,.80,n.y+.2*(nn.w-.5))); vec3 alb=mix(rock,vec3(.88,.89,.93),snow);
    float warm=max(dot(n,normalize(vec3(uSun.x,.15,uSun.z))),0.);
    c=alb*(df*sh*sv*sunCol()+ao*uAmb*((.50+.50*n.y)*vec3(.060,.150,.430)*1.05+max(dot(n,vec3(.62,.35,-.70)),0.)*vec3(.050,.150,.240)*1.1+(.5-.5*n.y)*vec3(.30,.085,.10)*.50*uSunI+warm*vec3(.80,.28,.20)*.42*uSunI));
    c+=alb*df*sh*sv*vec3(.9,.16,.10)*smoothstep(.0,.35,df)*smoothstep(.75,.25,df)*1.6*uSunI;
    // cloud going over the sills, and off one ledge high on the left wall
    { float fall=0.; float fx=abs(fract(gq.z/3.+.27)-.5)*3.; float wf=smoothstep(.10+.13*(1.75-gq.y),.0,fx+.05*(nn.y-.5))*smoothstep(1.75,1.55,gq.y)*step(2.,gq.x)*(1.-mf); float fw=nz(vec3(gq.x*11.+gq.z*11.,gq.y*2.2+uT*.16,gq.z*4.)).x*.6+nz(vec3((gq.z+gq.x)*37.,gq.y*4.5+uT*.3,3.)).y*.4; float m=max(fall*(.30+.55*smoothstep(.2,.75,fw)),wf*smoothstep(.10,.75,fw)); vec3 mc=uAmb*vec3(.125,.22,.46)+sunCol()*.06*sv*(.3+.7*sh); c=mix(c,mc,m*.85); }
    // light of the lanterns themselves
    vec3 nb=n; float fld=1.; if(uNight>.01&&mf>.2){ vec2 u=p.xz; float pf=px*t, e1=max(.004,pf*1.5); vec4 lv=1.-smoothstep(vec4(.06,.02,.006,.002),vec4(.25,.08,.025,.008),vec4(pf)); vec4 am=vec4(.20,.075,.024,.0075)*lv; vec4 f0=vec4(nz(vec3(u*1.9,1.)).x,nz(vec3(u*6.3,2.)).y,nz(vec3(u*21.,3.)).z,nz(vec3(u*72.,4.)).x), fx=vec4(nz(vec3((u+vec2(e1,0.))*1.9,1.)).x,nz(vec3((u+vec2(e1,0.))*6.3,2.)).y,nz(vec3((u+vec2(e1,0.))*21.,3.)).z,nz(vec3((u+vec2(e1,0.))*72.,4.)).x), fz=vec4(nz(vec3((u+vec2(0.,e1))*1.9,1.)).x,nz(vec3((u+vec2(0.,e1))*6.3,2.)).y,nz(vec3((u+vec2(0.,e1))*21.,3.)).z,nz(vec3((u+vec2(0.,e1))*72.,4.)).x); nb=normalize(n-vec3(dot(fx-f0,am),0.,dot(fz-f0,am))/e1); fld=.35+1.1*smoothstep(.25,.75,f0.y*.4+f0.z*.3+f0.w*.15*lv.w+f0.x*.25); }
    float g=glowAt(p.xz)*smoothstep(.06,.85,t); if(g>0.){ float ge=.22; vec2 gg=vec2(glowAt(p.xz+vec2(ge,0.)),glowAt(p.xz+vec2(0.,ge)))-glowAt(p.xz); vec3 gl=normalize(vec3(gg.x/(g+.05)*2.4,.42,gg.y/(g+.05)*2.4)); float nd=max(dot(nb,gl),0.); c+=alb*vec3(1.,.47,.15)*g*uGlowI*exp(-max(p.y,0.)*.55)*mix(.25+.75*max(n.y,0.),(.08+1.7*nd*nd*nd)*fld,step(.01,uNight)); }
    c+=alb*mf*uNight*vec3(.0090,.0115,.0200)*fld*(.10+1.2*pow(max(dot(nb,normalize(vec3(-.80,.38,.35))),0.),1.6))*smoothstep(.02,.4,t)*exp(-t*.045);
  } else { t=FAR; c=beyond(rd,px); }
  // haze, mist pouring along the floor and over the sills
  float T=1.; vec3 L=vec3(0); const int M=12; float tm=hit?min(t,FAR):9.*uSc; float prev=0.; vec3 hs=hazeSun(rd); float ph=pow(max(dot(rd,uSun),0.),4.);
  for(int i=0;i<M;i++){ float f=(float(i)+n0)/float(M); float ts=tm*f*f; float f1=(float(i)+1.)/float(M); float dt=tm*(f1*f1)-prev; prev=tm*f1*f1; vec3 p=ro+rd*ts; float S,st; vec3 q=toQ(p,S,st); float h=q.y-st; float S0=max(S,.25*uSc); float rel=ts/uSc, nearK=smoothstep(.35,1.5,rel), k=1.-exp(-rel*.62);
    vec3 fl=vec3(q.x,h*1.4,q.z)*vec3(3.2,4.,3.2)+vec3(uT*.02,-uT*.015,uT*.05); vec4 a=nz(fl); vec4 b=nz(fl*2.7+3.); float m=a.x*.65+b.y*.35;
    float low=exp(-max(h,0.)*10.)*smoothstep(.25,.75,m+.10)*1.15*smoothstep(.10,.9,rel); float bank=(exp(-pow((h-.80-.15*a.z)*5.5,2.))+.8*exp(-pow((h-1.95-.2*a.w)*4.,2.)))*smoothstep(.54,.78,m)*2.3*smoothstep(.5,1.4,rel); 
    vec4 dk=nz(vec3(p.x/uSc*.45+uT*.006,p.y/uSc*2.6,p.z/uSc*.45)); float deck=smoothstep(1.0,2.0,p.y/uSc+(dk.x-.5)*1.5+(dk.y-.5)*.5)*smoothstep(1.,2.3,rel)*(1.-.8*smoothstep(3.,5.,rel))*(.4+1.2*dk.z); float den=(.020+.112*nearK+low+bank)/S0+deck*.55/uSc;
    float ex=exp(-den*dt); float sv=sunVis(p.y); vec3 sc=hazeCol(rd,k)+hs*sv*smoothstep(.3,4.5,rel)+sunCol()*(.008+.05*ph)*sv*min((low+bank)*.8+.06,1.)+deck*sunCol()*.030*sv; 
    float g=glowAt(p.xz)*smoothstep(.5,4.,ts); if(g>0.) sc+=vec3(1.,.46,.15)*g*uGlowI*.9*exp(-max(p.y,0.)*.9); 
    L+=T*(1.-ex)*sc; T*=ex; }
  c=c*T+L; if(!hit) c+=vec3(9.,5.2,2.9)*smoothstep(.99912,.99950,dot(rd,uSun))*uSunI*uSunI*(.25+.75*T); o=vec4(max(c,0.),t); }
`,
  vR = `
uniform sampler2D tC,tH; uniform vec2 uJit,uLow; uniform vec3 uRo,uRt,uUp,uFw,pRo,pRt,pUp,pFw; uniform float uTan,uAsp,pTan,uReset;
vec3 tm(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 itm(vec3 c){ return c/max(1e-3,1.-max(c.r,max(c.g,c.b))); }
void main(){ vec2 lp=vUv*uLow; vec2 cell=lp-uJit-.5; ivec2 ip=ivec2(floor(cell+.5)); ivec2 mx=ivec2(uLow)-1;
  vec3 m1=vec3(0),m2=vec3(0),acc=vec3(0); float wa=0.,best=0.,tmin=1e9; 
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=clamp(ip+ivec2(x,y),ivec2(0),mx); vec4 s=texelFetch(tC,q,0); vec3 c=tm(s.rgb); m1+=c; m2+=c*c; vec2 dd=vec2(ip+ivec2(x,y))-cell; float w=exp(-dot(dd,dd)*2.3); acc+=c*w; wa+=w; if(abs(x)+abs(y)<2) tmin=min(tmin,s.a); best=max(best,exp(-dot(dd,dd)*4.5)); }
  acc/=wa; m1/=9.; m2/=9.; vec3 sg=sqrt(max(m2-m1*m1,0.));
  vec2 u2=vUv*2.-1.; vec3 rd=normalize(uFw+uRt*u2.x*uTan*uAsp+uUp*u2.y*uTan); vec3 P=uRo+rd*tmin-pRo; float z=dot(P,pFw); vec2 pu=vec2(dot(P,pRt)/(z*pTan*uAsp),dot(P,pUp)/(z*pTan))*.5+.5;
  bool ok=uReset<.5&&z>0.&&all(greaterThan(pu,vec2(0)))&&all(lessThan(pu,vec2(1)));
  if(!ok){ o=vec4(itm(acc),tmin); return; }
  vec3 h=tm(texture(tH,pu).rgb); vec3 hc=clamp(h,m1-sg*1.35,m1+sg*1.35); float a=mix(.025,.16,best); vec3 r=mix(hc,acc,a); o=vec4(itm(r),tmin); }
`,
  ob = (i, t) => {
    let e = 1,
      n = 0;
    for (; i > 0;) ((e /= t), (n += e * (i % t)), (i = Math.floor(i / t)));
    return n;
  };
function sb(i) {
  let { gfx: t } = i,
    e = ze(91),
    n = 32,
    o = new Uint8Array(n * n * n * 4);
  for (let j = 0; j < o.length; j++) o[j] = e() * 256;
  let s = new THREE.Data3DTexture(o, n, n, n);
  ((s.format = THREE.RGBAFormat),
    (s.minFilter = s.magFilter = THREE.LinearFilter),
    (s.wrapS = s.wrapT = s.wrapR = THREE.RepeatWrapping),
    (s.unpackAlignment = 1),
    (s.needsUpdate = !0));
  let a = 52e3,
    r = new Float32Array(a * 3),
    l = new Float32Array(a * 4),
    c = (j) => 2.1 * Math.sin(j * 0.23 + 0.6) + 1 * Math.sin(j * 0.61 + 1.1),
    u = [],
    f = (j) => Math.sqrt(-2 * Math.log(1 - j() * 0.9999)) * Math.cos(6.2832 * j());
  for (let j = 0; j < 64; j++) {
    let J = -5.2 + 40 * Math.pow(e(), 1.25),
      Pt = zr(J),
      $ = e() < 0.6 ? c(J) + f(e) * 1.1 : (e() * 2 - 1) * Pt * 0.78;
    Math.abs($) > Pt * 0.86 || u.push([$, J, 0.1 + 0.55 * Math.pow(e(), 2.4)]);
  }
  u.push([0.4, 0.5, 0.5]);
  let h = u.reduce((j, J) => j + J[2] * J[2] + 0.03, 0),
    d = 0,
    p = 0;
  for (; d < a && p++ < a * 6;) {
    let j,
      J,
      Pt = e();
    if (d < 2) ((j = d ? 0.0025 : 0), (J = d ? 0.0032 : 0));
    else if (d < 1500) {
      let W = 0.016 + 0.5 * Math.pow(e(), 1.5),
        D = e() * 6.2832;
      ((j = Math.cos(D) * W), (J = Math.sin(D) * W));
    } else if (Pt < 0.46) {
      let W = e() * h,
        D = 0;
      for (; D < u.length - 1 && (W -= u[D][2] ** 2 + 0.03) > 0;) D++;
      let z = u[D];
      ((j = z[0] + f(e) * z[2] * (0.4 + e())), (J = z[1] + f(e) * z[2] * (0.4 + e())));
      let pt = 0.075;
      e() < 0.6 && (e() < 0.5 ? (j = Math.round(j / pt) * pt) : (J = Math.round(J / pt) * pt));
    } else if (Pt < 0.7) {
      let W = u[(e() * u.length) | 0],
        D = null,
        z = 1e9;
      for (let gt = 0; gt < 9; gt++) {
        let dt = u[(e() * u.length) | 0],
          Kt = Math.hypot(dt[0] - W[0], dt[1] - W[1]);
        dt !== W && Kt < z && ((z = Kt), (D = dt));
      }
      if (!D) continue;
      let pt = e(),
        ht = Math.sin(pt * Math.PI) * 0.12 * z * (W[0] > D[0] ? 1 : -1);
      ((j = W[0] + (D[0] - W[0]) * pt + ht * 0.6 + f(e) * 0.018),
        (J = W[1] + (D[1] - W[1]) * pt + ht * 0.4 + f(e) * 0.018));
    } else if (Pt < 0.84)
      ((J = -5.5 + 41 * e()), (j = c(J) + (e() < 0.5 ? -1 : 1) * (0.1 + 0.1 * e() * e())));
    else if (
      ((J = -5.8 + 42 * Math.pow(e(), 1.1)),
      (j = (e() * 2 - 1) * zr(J) * 0.9),
      e() > 0.25 + 0.75 * Math.exp(-Math.abs(j - c(J)) * 0.35))
    )
      continue;
    if (
      J < -6.2 ||
      J > 38 ||
      Math.abs(j) > zr(J) * 0.95 ||
      (Math.abs(j - c(J)) < 0.07 && Pt > 0.6 && d > 1500)
    )
      continue;
    let $ = Math.hypot(j, J);
    if (d > 1 && $ < 0.014) continue;
    ((r[d * 3] = j), (r[d * 3 + 1] = ka(j, J) + 0.004 + 0.003 * e()), (r[d * 3 + 2] = J));
    let tt = 1e9;
    for (let W of u) tt = Math.min(tt, Math.hypot(W[0] - j, W[1] - J) - W[2]);
    ((l[d * 4] = Ct(Math.pow($ / 38, 0.72) * 0.93 + 0.05 * e() + 0.012 * Math.max(tt, 0))),
      (l[d * 4 + 1] = e()),
      (l[d * 4 + 2] = Math.pow(e(), 3.2)),
      (l[d * 4 + 3] = e()),
      d < 2 && ((l[d * 4] = 5e-4), (l[d * 4 + 2] = 0.75)),
      d++);
  }
  let x = d,
    v = 128,
    m = 256,
    g = new Float32Array(v * m),
    b = new Float32Array(v * m);
  for (let j = 0; j < x; j++) {
    let J = (((r[j * 3] + 13) / 26) * v) | 0,
      Pt = (((r[j * 3 + 2] + 9) / 52) * m) | 0;
    J >= 0 && Pt >= 0 && J < v && Pt < m && (g[Pt * v + J] += 0.4 + l[j * 4 + 2]);
  }
  let y = (j, J) => {
      let Pt = new Float32Array(v * m),
        $ = new Float32Array(v * m),
        tt = [],
        W = 0;
      for (let D = -J * 2; D <= J * 2; D++) {
        let z = Math.exp((-D * D) / (2 * J * J));
        (tt.push(z), (W += z));
      }
      for (let D = 0; D < m; D++)
        for (let z = 0; z < v; z++) {
          let pt = 0;
          for (let ht = -J * 2; ht <= J * 2; ht++) pt += tt[ht + J * 2] * j[D * v + Ct(z + ht, 0, v - 1)];
          Pt[D * v + z] = pt / W;
        }
      for (let D = 0; D < m; D++)
        for (let z = 0; z < v; z++) {
          let pt = 0;
          for (let ht = -J * 2; ht <= J * 2; ht++) pt += tt[ht + J * 2] * Pt[Ct(D + ht, 0, m - 1) * v + z];
          $[D * v + z] = pt / W;
        }
      return $;
    },
    S = y(g, 1),
    M = y(g, 5),
    w = new Uint16Array(v * m * 2),
    E = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < m; j++)
    for (let J = 0; J < v; J++) {
      let Pt = j * v + J,
        $ = -13 + (26 * (J + 0.5)) / v,
        tt = -9 + (52 * (j + 0.5)) / m;
      ((w[Pt * 2] = E(S[Pt] * 0.6 + M[Pt] * 0.8)),
        (w[Pt * 2 + 1] = E(Ct(Math.pow(Math.hypot($, tt) / 38, 0.72) * 0.93))));
    }
  let T = new THREE.DataTexture(w, v, m, THREE.RGFormat, THREE.HalfFloatType);
  ((T.minFilter = T.magFilter = THREE.LinearFilter), (T.needsUpdate = !0));
  let _ = t.target({ scale: 0.4 }),
    R = t.target({}),
    L = t.target({}),
    k = R,
    P = L,
    C = 0,
    A = !1,
    N = () => ({ value: new THREE.Vector3() }),
    G = { uRo: N(), uRt: N(), uUp: N(), uFw: N(), uTan: { value: 0.66 }, uAsp: { value: 1.78 } },
    B = { pRo: N(), pRt: N(), pUp: N(), pFw: N(), pTan: { value: 0.66 } },
    ot = {
      tN: { value: s },
      tG: { value: T },
      uSunI: { value: 0 },
      uAmb: { value: 0 },
      uTerm: { value: 50 },
      uTermW: { value: 20 },
      uSc: { value: 14 },
      uT: { value: 0 },
      uKin: { value: 0 },
      uGlowI: { value: 1 },
      uNSteps: { value: 116 },
      uZeta: { value: 1 },
      uFg: { value: 0 },
      uNight: { value: 0 },
      uSun: { value: new THREE.Vector3(-0.55, 0.24, 0.8).normalize() },
      uJit: { value: new THREE.Vector2() },
      uFrame: { value: 0 },
    },
    ut = t.pass(mR, { ...ot, ...G }),
    lt = t.pass(vR, {
      tC: _.texture,
      tH: null,
      uJit: ot.uJit,
      uLow: { value: new THREE.Vector2() },
      uReset: { value: 1 },
      ...G,
      ...B,
    }),
    Z = new THREE.Matrix4(),
    H = new THREE.BufferGeometry();
  (H.setAttribute("position", new THREE.BufferAttribute(r.subarray(0, x * 3), 3)),
    H.setAttribute("aS", new THREE.BufferAttribute(l.subarray(0, x * 4), 4)));
  let Y = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uKin: ot.uKin,
        uT: ot.uT,
        tD: { value: null },
        uH: { value: 1080 },
        uGain: { value: 1 },
        uFlat: { value: 0.4 },
        uOcc: { value: 0 },
        uEmb: { value: 0 },
        uRoP: G.uRo,
        uTerm: ot.uTerm,
      },
      vertexShader: `precision highp float; in vec3 position; in vec4 aS; uniform mat4 modelViewMatrix,projectionMatrix; uniform float uKin,uT,uH,uGain,uFlat,uOcc,uEmb; uniform sampler2D tD; uniform vec3 uRoP; out vec3 vC; out float vR,vH,vF;
     void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float dist=length(mv.xyz); vec2 u=gl_Position.xy/gl_Position.w*.5+.5; float td=textureLod(tD,u,0.).a; float vis=mix(1.,smoothstep(dist*.82-.2,dist*.90-.08,td),uOcc)*smoothstep(.016,.06,dist); float k=uKin-aS.x; float on=smoothstep(0.,.035,k); float fl=1.+2.2*exp(-k*22.)*on; float tw=.80+.20*sin(uT*(1.3+2.*aS.y)+aS.w*40.)*sin(uT*(.7+1.1*aS.w)+aS.y*30.); 
      float s=uH*(.0024+.012*aS.z*aS.z)/max(dist,.02)*1.0; float s0=clamp(s,1.35*uH/1080.,5.5*uH/1080.); float e=(.22+1.0*aS.z)*min(1.,.25+5./(dist+3.)); float pool=clamp(.055*uH/max(dist,.02)/1080.*1.,0.,1.); float big=clamp(uH*.011/max(dist,.02),0.,90.*uH/1080.); vH=smoothstep(6.,18.,big); gl_PointSize=mix(s0*2.6,max(big,s0*2.6),vH); vR=gl_PointSize/(s0*2.6); vF=uFlat; vC=mix(vec3(1.,.40,.10),vec3(1.,.62,.28),aS.y)*mix(vec3(1.),vec3(1.,.60,.16),uEmb)*e*on*fl*tw*vis*uGain; if(on<=0.||vis<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader:
        "precision highp float; in vec3 vC; in float vR,vH,vF; out vec4 o; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p*vR,p*vR); vec2 q=p/vec2(1.,max(vF,.12)); float h=dot(q,q); float pool=vH*.07*max(1./(1.+h*26.)-1./27.,0.)*step(h,1.); o=vec4(max(vC*(exp(-r*5.)*1.2-.008),0.)+vC*vec3(1.,.72,.5)*pool,1.); }",
    }),
    q = new THREE.Points(H, Y);
  q.frustumCulled = !1;
  let st = new THREE.Scene();
  st.add(q);
  let ct = [];
  {
    let j = new Map(),
      J = (tt, W) => tt * 4096 + W,
      Pt = 0.0115,
      $ = Array.from({ length: x }, (tt, W) => W).filter((tt) => Math.hypot(r[tt * 3], r[tt * 3 + 2]) < 2.6);
    for (let tt of $) {
      let W = Math.floor(r[tt * 3] / Pt) + 2e3,
        D = Math.floor(r[tt * 3 + 2] / Pt) + 2e3,
        z = !0;
      for (let ht = -1; ht <= 1 && z; ht++)
        for (let gt = -1; gt <= 1 && z; gt++)
          for (let dt of j.get(J(W + ht, D + gt)) || [])
            if (tt > 1 && Math.hypot(r[dt * 3] - r[tt * 3], r[dt * 3 + 2] - r[tt * 3 + 2]) < 0.0105) {
              z = !1;
              break;
            }
      if (!z) continue;
      ct.push(tt);
      let pt = J(W, D);
      if ((j.has(pt) ? j.get(pt).push(tt) : j.set(pt, [tt]), ct.length >= 5200)) break;
    }
  }
  let V = ct.length,
    ft = new Float32Array(V * 4),
    nt = new Float32Array(V * 4);
  ct.forEach((j, J) => {
    let Pt = r[j * 3],
      $ = r[j * 3 + 2],
      tt = ka(Pt, $),
      W = 0.006;
    (ft.set([Pt, tt, $, j < 2 ? 1.25 : 0.55 + 0.55 * l[j * 4 + 1]], J * 4),
      nt.set(
        [
          (ka(Pt + W, $) - ka(Pt - W, $)) / (2 * W),
          (ka(Pt, $ + W) - ka(Pt, $ - W)) / (2 * W),
          l[j * 4],
          l[j * 4 + 3],
        ],
        J * 4,
      ));
  });
  let Mt = new THREE.InstancedBufferGeometry();
  (Mt.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]),
      3,
    ),
  ),
    Mt.setAttribute("aP", new THREE.InstancedBufferAttribute(ft, 4)),
    Mt.setAttribute("aN", new THREE.InstancedBufferAttribute(nt, 4)),
    (Mt.instanceCount = V));
  let Et = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uKin: ot.uKin, uT: ot.uT, tN: { value: s } },
      vertexShader:
        "precision highp float; in vec3 position; in vec4 aP,aN; uniform mat4 modelViewMatrix,projectionMatrix; uniform float uKin,uT; out vec2 vL,vW; out float vI; void main(){ float R=.014; vec2 o=position.xy*R; vec3 w=aP.xyz+vec3(o.x,o.x*aN.x+o.y*aN.y,o.y); vec4 mv=modelViewMatrix*vec4(w,1.); float dist=length((modelViewMatrix*vec4(aP.xyz,1.)).xyz); gl_Position=projectionMatrix*mv; float k=uKin-aN.z; float on=smoothstep(0.,.030,k)*(1.+.8*exp(-k*24.)); vI=aP.w*on*(.88+.12*sin(uT*(3.+2.*aN.w)+aN.w*40.))*smoothstep(.014,.05,dist)*smoothstep(3.2,1.2,dist); vL=position.xy*14.; vW=aP.xz*1000.+vL; if(vI<=.001) gl_Position=vec4(2.,2.,2.,1.); }",
      fragmentShader: `precision highp float; precision highp sampler3D; in vec2 vL,vW; in float vI; out vec4 o; uniform sampler3D tN; vec4 nz(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(tN,(i+f+.5)/32.,0.); } float fo; vec4 w4;
     float ht(vec2 p){ vec4 a=nz(vec3(p*.62,1.)), b=nz(vec3(p.x*3.4+p.y*.8,p.y*3.4,5.)); return (a.x-.5)*.95*w4.y+(b.x-.5)*.34*w4.z+(b.y*b.z-.25)*.14*w4.z; }
     void main(){ float r=length(vL); if(r>14.) discard; fo=length(fwidth(vL))*.7; w4=1.-smoothstep(vec4(.35),vec4(1.2),fo*vec4(.22,.85,2.6,8.)); float h0=ht(vW), e=max(.10,fo*.7); vec3 N=normalize(vec3(-(ht(vW+vec2(e,0.))-h0)/e,1.,-(ht(vW+vec2(0.,e))-h0)/e)); float H=1.9; vec3 l=vec3(-vL.x,H-h0*.4,-vL.y); float r2=dot(l,l); vec3 ld=l/sqrt(r2); float nd=max(dot(N,ld)*.85+.15,0.); float sh=1.; for(int k=1;k<=2;k++){ float s=float(k)*.55/max(r,.6); if(s>.9) break; float y=h0+(H-h0)*s; sh*=smoothstep(-.10,.16,y-ht(vW+(-vL)*s)); } vec4 fn=nz(vec3(vW*1.3,7.)); float fr=smoothstep(.20,.90,fn.z*.55+fn.x*.45); vec3 alb=mix(vec3(.070,.056,.026),vec3(.36,.36,.36),fr*.8); float E=4.6/(r2+.6); o=vec4(vec3(1.,.50,.175)*alb*E*nd*mix(.25,1.,sh)*smoothstep(14.,5.,r)*vI,1.); }`,
    }),
    at = new THREE.Mesh(Mt, Et);
  ((at.frustumCulled = !1), st.add(at), (q.renderOrder = 2));
  let rt = -1,
    U = 0;
  return {
    U: ot,
    cam: G,
    N: x,
    pts: q,
    pm: Y,
    pScene: st,
    get tex() {
      return k.texture;
    },
    get target() {
      return k;
    },
    invalidate() {
      A = !1;
    },
    resize() {
      A = !1;
    },
    setCamera(j) {
      ((G.uTan.value = Math.tan((j.fov * Math.PI) / 360)), (G.uAsp.value = j.aspect), j.updateMatrixWorld());
      let J = j.matrixWorld.elements;
      (G.uRt.value.set(J[0], J[1], J[2]),
        G.uUp.value.set(J[4], J[5], J[6]),
        G.uFw.value.set(-J[8], -J[9], -J[10]),
        G.uRo.value.set(J[12], J[13], J[14]));
    },
    render(j, J) {
      let Pt = !A || J ? (i.headless ? 14 : 4) : 1;
      (!A || J) && (lt.u.uReset.value = 1);
      for (let $ = 0; $ < Pt; $++) {
        ((C = (C + 1) % 4096),
          (ot.uFrame.value = C % 256),
          ot.uJit.value.set(ob((C % 16) + 1, 2) - 0.5, ob((C % 16) + 1, 3) - 0.5),
          $ === 0 && Pt > 1 && (lt.u.uReset.value = 1),
          (ot.uNSteps.value = Math.round(116 * (0.7 + 0.3 * j.q))),
          ut.render(_),
          lt.u.uLow.value.set(_.width, _.height));
        let tt = P;
        ((P = k),
          (k = tt),
          (lt.u.tH.value = P.texture),
          lt.render(k),
          (lt.u.uReset.value = 0),
          B.pRo.value.copy(G.uRo.value),
          B.pRt.value.copy(G.uRt.value),
          B.pUp.value.copy(G.uUp.value),
          B.pFw.value.copy(G.uFw.value),
          (B.pTan.value = G.uTan.value));
      }
      A = !0;
    },
  };
}
var P0 = (i, t) =>
    0.05 * Math.sin(i * 0.9 + 1) * Math.sin(t * 0.7) +
    0.03 * Math.sin(i * 2.1 + t * 1.7) +
    0.012 * Math.sin(i * 5.3 - t * 4.1),
  xR = 12,
  Da = "vec3(1.,.50,.175)",
  gR =
    Bn +
    `
precision highp float; uniform vec3 uL[2]; uniform vec2 uI,uTw; uniform sampler2D tS0,tS1; uniform vec3 uCam; uniform float uT;
float gh(vec2 p){ return .05*sin(p.x*.9+1.)*sin(p.y*.7)+.03*sin(p.x*2.1+p.y*1.7)+.012*sin(p.x*5.3-p.y*4.1); }
vec2 shUv(vec3 d){ return d.xz/(1.-d.y)*.40+.5; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(int i,vec3 P){ vec3 v=P-uL[i]; float r=length(v); vec3 d=v/r; if(d.y>.55) return 1.; vec2 u=shUv(d); float s=0.; float a=ign(gl_FragCoord.xy)*6.2832; float rad=.0018+.0030*clamp(r*.22,0.,1.); for(int k=0;k<7;k++){ float f=sqrt((float(k)+.5)/7.); float t=a+float(k)*2.399963; vec2 o=vec2(cos(t),sin(t))*f*rad; float z=i==0?textureLod(tS0,u+o,0.).r:textureLod(tS1,u+o,0.).r; s+=step(r-.025-.012*r,z); } return s/7.; }
float cage(int i,vec3 d){ float a=atan(d.z,d.x)+(i==0?uTw.x:uTw.y); float b=abs(fract(a/1.5708)-.5)*1.5708; float bar=1.-.72*smoothstep(.10,.03,abs(b)); float base=smoothstep(-.99,-.90,d.y); float top=smoothstep(.80,.55,d.y); return mix(.55,bar,smoothstep(-.9,-.5,d.y))*base*top; }
vec3 lit(vec3 P,vec3 N,float wrap,float tr,vec3 alb,float gloss,bool sh){ vec3 c=vec3(0); vec3 V=normalize(uCam-P); for(int i=0;i<2;i++){ float I=i==0?uI.x:uI.y; if(I<=0.) continue; vec3 v=uL[i]-P; float r2=dot(v,v),r=sqrt(r2); if(r>14.) continue; vec3 l=v/r; float nl=dot(N,l); float df=max((nl+wrap)/(1.+wrap),0.)+tr*max(-nl,0.); float s=sh?shadow(i,P):1.; float E=I/(r2+.015)*s*cage(i,-l); vec3 H=normalize(l+V); float sp=gloss*pow(max(dot(N,H),0.),38.); c+=${Da}*E*(alb*df+vec3(sp)); } return c; }
`,
  Yv = `uniform vec3 uLs; out float vR; void shProj(vec3 w){ vec3 v=w-uLs; float r=length(v); vec3 d=v/r; vR=r; vec2 u=d.xz/(1.-d.y)*.80; gl_Position=vec4(u,r/${xR.toFixed(1)}*2.-1.,1.); if(d.y>.6) gl_Position=vec4(9.,9.,9.,1.); }`,
  yR = "precision highp float; in float vR; out vec4 o; void main(){ o=vec4(vR,0.,0.,1.); }";
function ab(i) {
  let { gfx: t } = i,
    e = t.target({ samples: 4, depth: !0 }),
    n = new THREE.PerspectiveCamera(40, 1.78, 0.06, 600),
    o = (Y) => t.target({ w: Y, h: Y, type: THREE.HalfFloatType, filter: THREE.NearestFilter, depth: !0 }),
    s = [o(1536), o(1024)],
    a = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(2.5, 1, 3.2)],
    r = {
      uL: { value: a },
      uI: { value: new THREE.Vector2(0, 0) },
      uTw: { value: new THREE.Vector2() },
      tS0: { value: s[0].texture },
      tS1: { value: s[1].texture },
      uCam: { value: new THREE.Vector3() },
      uT: { value: 0 },
    },
    l = new THREE.Scene(),
    c = [new THREE.Scene(), new THREE.Scene()],
    u = [{ value: a[0] }, { value: a[1] }],
    f = (Y, q, st = {}, ct = {}) =>
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: { ...r, ...st },
        vertexShader: Y,
        fragmentShader: gR + q,
        side: THREE.DoubleSide,
        ...ct,
      }),
    h = (Y, q, st) => {
      let ct = new THREE.ShaderMaterial({
          glslVersion: THREE.GLSL3,
          uniforms: { ...r, uLs: u[st] },
          vertexShader: q,
          fragmentShader: yR,
          side: THREE.DoubleSide,
        }),
        V = Y.isInstancedMesh ? Y : new THREE.Mesh(Y.geometry, ct);
      return (
        (V.material = ct),
        (V.frustumCulled = !1),
        (V.matrixAutoUpdate = !1),
        (V.matrix = Y.matrixWorld),
        (V.matrixWorldAutoUpdate = !1),
        (V.matrixWorld = Y.matrixWorld),
        c[st].add(V),
        V
      );
    },
    d =
      "out vec3 vP,vN,vO; out vec2 vU; void main(){ vO=position; vU=uv; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }",
    p = Yv + "void main(){ shProj((modelMatrix*vec4(position,1.)).xyz); }",
    x = new THREE.PlaneGeometry(44, 44, 150, 150);
  x.rotateX(-Math.PI / 2);
  {
    let Y = x.attributes.position;
    for (let q = 0; q < Y.count; q++) Y.setY(q, P0(Y.getX(q), Y.getZ(q)));
    x.computeVertexNormals();
  }
  let v = new THREE.Mesh(
    x,
    f(
      d,
      Fe.replace(Bn, "") +
        "in vec3 vP,vN,vO; out vec4 o; void main(){ vec2 p=vP.xz; float a=fbm(p*3.),b=fbm(p*17.+4.),c=vnoise(p*90.); vec3 N=normalize(vN+vec3(vnoise(p*31.)-.5,0.,vnoise(p*31.+9.)-.5)*.9); vec3 alb=mix(vec3(.030,.022,.014),vec3(.085,.066,.040),b); float fr=smoothstep(.45,.75,a*.5+b*.5+.15*c); alb=mix(alb,vec3(.42,.43,.45),fr*.55); float d=length(uCam-vP); float sp=step(.986,hash12(floor(p*420.)))*step(.5,fract(hash12(floor(p*420.)+3.)*7.+dot(normalize(uCam-vP),vec3(31.,17.,23.))*1.5))*smoothstep(7.,2.,d); o=vec4(lit(vP,N,.25,0.,alb,.04+sp*9.*fr,true),1.); }",
    ),
  );
  l.add(v);
  let m = new THREE.BufferGeometry();
  {
    let Y = [],
      q = [];
    for (let ct = 0; ct <= 5; ct++)
      if ((Y.push(-1, ct / 5, 0, 1, ct / 5, 0), ct < 5)) {
        let V = ct * 2;
        q.push(V, V + 1, V + 2, V + 1, V + 3, V + 2);
      }
    (m.setAttribute("position", new THREE.BufferAttribute(new Float32Array(Y), 3)), m.setIndex(q));
  }
  let g = `in vec4 iP,iQ; uniform float uT; float gh(vec2 p){ return .05*sin(p.x*.9+1.)*sin(p.y*.7)+.03*sin(p.x*2.1+p.y*1.7)+.012*sin(p.x*5.3-p.y*4.1); }
   vec3 blade(out vec3 n,out float t){ t=position.y; float a=iP.z; vec2 d=vec2(cos(a),sin(a)); vec2 s=vec2(-d.y,d.x); float gust=sin(uT*.9+iP.x*.55+iP.y*.35)*.5+.5; float w=(.06+.16*gust*gust)*sin(uT*2.1+iQ.w*6.28+iP.x*1.3)+.10*gust; float bend=iQ.x+w*.5; float h=iP.w; vec3 root=vec3(iP.x,gh(iP.xy)-.01,iP.y); float th=bend*t; vec3 p=root+vec3(d.x,0.,d.y)*h*(1.-cos(th*1.2))*.9*sign(bend+.001)+vec3(d.x,0.,d.y)*h*.25*t+vec3(.35,0.,.12)*w*h*t*t+vec3(0.,h*sin(min(abs(th),1.6)*1.0+.0001)/max(abs(bend),.001),0.); float wd=iQ.y*(1.-t*t*.94); p.xz+=s*position.x*wd; vec3 tn=normalize(vec3(d.x*sin(th),cos(th)+.15,d.y*sin(th))); n=normalize(cross(vec3(s.x,0.,s.y),tn)); n=normalize(n+vec3(s.x,0.,s.y)*position.x*.55); return p; }`,
    b =
      g +
      "out vec3 vP,vN; out vec3 vK; void main(){ vec3 n; float t; vec3 p=blade(n,t); vP=p; vN=n; vK=vec3(t,iQ.z,iQ.w); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",
    y = g + Yv + "void main(){ vec3 n; float t; vec3 p=blade(n,t); shProj(p); }",
    S =
      "in vec3 vP,vN,vK; out vec4 o; void main(){ vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); if(dot(N,V)<0.) N=-N; float t=vK.x; vec3 alb=mix(vec3(.13,.11,.05),mix(vec3(.42,.35,.19),vec3(.30,.32,.16),vK.y),t); float fr=smoothstep(.15,.95,t+.45*(vK.z-.5)); alb=mix(alb,vec3(.74,.75,.78),fr*.6); o=vec4(lit(vP,N,.35,.55,alb*mix(.45,1.25,t),.03+.16*fr,true),1.); }",
    M = ze(17),
    w = [
      [-1.16, 0.72, 0.34],
      [0.86, 0.05, 0.25],
      [1.35, 1.15, 0.42],
      [-0.55, 1.9, 0.2],
      [1.55, 3.9, 0.33],
      [3.5, 2.9, 0.26],
      [-2.6, -0.2, 0.3],
    ],
    E = { x: -0.36, z: 0.26, a: 0.22, w: 0.98, h: 0.551 },
    T = (Y, q) => {
      let st = Y - E.x,
        ct = q - E.z,
        V = Math.cos(E.a),
        ft = Math.sin(E.a);
      return Math.abs(st * V - ct * ft) < E.w * 0.52 && Math.abs(st * ft + ct * V) < E.h * 0.54;
    };
  function _(Y, q, st) {
    let ct = new Float32Array(q * 4),
      V = new Float32Array(q * 4),
      ft = 0,
      nt = 0,
      Mt = Y ? [2.5, 3.2] : [0, 0],
      Et = [];
    for (let U = 0; U < 260; U++) {
      let j = st * Math.sqrt(M()),
        J = M() * Ve;
      Et.push([
        Mt[0] + Math.cos(J) * j,
        Mt[1] + Math.sin(J) * j,
        0.06 + 0.16 * M(),
        M() * Ve,
        0.6 + 0.8 * M(),
      ]);
    }
    for (; ft < q && nt++ < q * 8;) {
      let U,
        j,
        J = 1,
        Pt = M() * Ve;
      if (M() < 0.55) {
        let D = Et[(M() * Et.length) | 0],
          z = D[2] * Math.sqrt(-2 * Math.log(1 - M() * 0.99)) * 0.8,
          pt = M() * Ve;
        ((U = D[0] + Math.cos(pt) * z),
          (j = D[1] + Math.sin(pt) * z),
          (J = D[4] * 1.25),
          (Pt = pt + (M() - 0.5) * 1.4));
      } else {
        let D = st * Math.pow(M(), 0.62),
          z = M() * Ve;
        ((U = Mt[0] + Math.cos(z) * D), (j = Mt[1] + Math.sin(z) * D), (J = 0.55));
      }
      if (T(U, j)) continue;
      let $ = 0;
      for (let D of w) Math.hypot(U - D[0], j - D[1]) < D[2] * 0.86 && ($ = 1);
      if ($ || (Y === 1 && Math.hypot(U, j) < 2.05) || (Y === 0 && Math.hypot(U - 2.5, j - 3.2) < 2))
        continue;
      let tt = Math.hypot(U - Mt[0], j - Mt[1]),
        W = (0.12 + 0.26 * Math.pow(M(), 1.5)) * J * (0.8 + 0.5 * Math.sin(U * 1.7) * Math.sin(j * 1.3));
      (ct.set([U, j, Pt, Math.max(0.04, W * K(0.75, 1.05, Ct(tt / 2)))], ft * 4),
        V.set([0.25 + 1.15 * M(), 0.0022 + 0.0024 * M(), M(), M()], ft * 4),
        ft++);
    }
    let at = new THREE.InstancedBufferGeometry();
    ((at.index = m.index),
      at.setAttribute("position", m.attributes.position),
      at.setAttribute("iP", new THREE.InstancedBufferAttribute(ct, 4)),
      at.setAttribute("iQ", new THREE.InstancedBufferAttribute(V, 4)),
      (at.instanceCount = ft));
    let rt = new THREE.Mesh(at, f(b, S));
    return ((rt.frustumCulled = !1), l.add(rt), h(rt, y, Y), rt);
  }
  let R = [_(0, 76e3, 8), _(1, 26e3, 5.5)],
    L = new THREE.Vector3();
  w.forEach((Y, q) => {
    let st = new THREE.IcosahedronGeometry(1, 14),
      ct = st.attributes.position,
      V = ze(q + 5),
      ft = V() * 9,
      nt = V() * 9;
    for (let Et = 0; Et < ct.count; Et++) {
      L.fromBufferAttribute(ct, Et).normalize();
      let rt =
          1 +
          (0.16 * Math.sin(L.x * 3.1 + ft) * Math.sin(L.y * 2.7 + nt) +
            0.1 * Math.sin(L.z * 4.3 + ft) +
            0.035 * Math.sin(L.x * 11 + nt) * Math.sin(L.z * 9 + L.y * 7) +
            0.012 * Math.sin(L.y * 23 + L.x * 19)),
        U =
          Math.max(-0.2, L.dot(new THREE.Vector3(Math.cos(ft), 0.4, Math.sin(ft)).normalize()) - 0.62) * 0.55;
      (L.multiplyScalar(rt - Math.max(0, U)), ct.setXYZ(Et, L.x, L.y * 0.72, L.z));
    }
    st.computeVertexNormals();
    let Mt = new THREE.Mesh(
      st,
      f(
        d,
        Fe.replace(Bn, "") +
          "in vec3 vP,vN,vO; out vec4 o; void main(){ float a=fbm(vO*5.),b=fbm(vO*16.),c=vnoise(vO*60.); vec3 N=normalize(vN+(vec3(vnoise(vO*22.),vnoise(vO*22.+7.),vnoise(vO*22.+13.))-.5)*.7); vec3 alb=mix(vec3(.045,.040,.036),vec3(.135,.122,.11),a*.6+b*.4); alb=mix(alb,vec3(.30,.27,.12),smoothstep(.60,.68,fbm(vO*9.+3.))*.6); float fr=smoothstep(.25,.8,N.y+.5*(b-.5)); alb=mix(alb,vec3(.40,.415,.44),fr*.6*smoothstep(.2,.6,c+.25)); o=vec4(lit(vP,N,.08,0.,alb,.10+.2*fr,true),1.); }",
      ),
    );
    (Mt.scale.setScalar(Y[2]),
      Mt.position.set(Y[0], P0(Y[0], Y[1]) + Y[2] * 0.28, Y[1]),
      (Mt.rotation.y = q * 1.7),
      Mt.updateMatrixWorld(),
      l.add(Mt),
      h(Mt, p, q === 4 || q === 5 ? 1 : 0));
  });
  let k =
      "uniform float uT; vec3 shp(vec3 p){ vec2 q=p.xz; float cx=smoothstep(.25,.5,p.x/.98)*smoothstep(.05,.5,p.z/.551); float cy=smoothstep(.2,.5,-p.x/.98)*smoothstep(0.,.5,-p.z/.551); p.y+=cx*cx*(.075+.030*sin(uT*2.3)+.018*sin(uT*5.1+p.x*9.)); p.x-=cx*.05; p.y+=cy*.03; p.y+=.010*sin(p.x*7.+1.)*sin(p.z*9.)+.004*sin(uT*3.+p.x*12.)*(1.-.5*cy); return p; }",
    P = new THREE.PlaneGeometry(E.w, E.h, 40, 24);
  P.rotateX(-Math.PI / 2);
  let C = new THREE.Mesh(
    P,
    f(
      k +
        "out vec3 vP,vN; out vec2 vU; void main(){ vec3 p=shp(position),a=shp(position+vec3(.01,0,0)),b=shp(position+vec3(0,0,.01)); vU=uv; vec3 n=normalize(cross(b-p,a-p)); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*w; }",
      "in vec3 vP,vN; in vec2 vU; out vec4 o; void main(){ vec3 N=normalize(vN); o=vec4(lit(vP,N,.12,.45,vec3(.80,.80,.79),.02,true),1.); }",
    ),
  );
  (C.position.set(E.x, P0(E.x, E.z) + 0.045, E.z),
    (C.rotation.y = E.a),
    C.updateMatrixWorld(),
    l.add(C),
    h(C, k + Yv + "void main(){ shProj((modelMatrix*vec4(shp(position),1.)).xyz); }", 0));
  let A = () =>
      f(
        d,
        `in vec3 vP,vN; out vec4 o; void main(){ vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); vec3 c=vec3(0); for(int i=0;i<2;i++){ float I=i==0?uI.x:uI.y; vec3 v=uL[i]-vP; float r2=dot(v,v); vec3 l=v/sqrt(r2); float d=max(dot(N,l),0.)+.12; float s=pow(max(dot(N,normalize(l+V)),0.),24.); c+=${Da}*I*.22/(r2+.02)*(vec3(.045,.038,.030)*d+vec3(.20,.16,.11)*s); } o=vec4(min(c,vec3(.9)),1.); }`,
      ),
    N = [0, 1].map((Y) => {
      let q = new THREE.Group(),
        st = A(),
        ct = (j, J = 0, Pt = 0, $ = 0) => {
          let tt = new THREE.Mesh(j, st);
          return (tt.position.set(J, Pt, $), q.add(tt), tt);
        };
      (ct(new THREE.CylinderGeometry(0.062, 0.07, 0.022, 28), 0, -0.085, 0),
        ct(new THREE.CylinderGeometry(0.034, 0.05, 0.03, 20), 0, -0.062, 0),
        ct(new THREE.CylinderGeometry(0.026, 0.078, 0.055, 28), 0, 0.105, 0),
        ct(new THREE.CylinderGeometry(0.016, 0.024, 0.03, 16), 0, 0.146, 0));
      let V = ct(new THREE.TorusGeometry(0.026, 0.0035, 8, 24), 0, 0.186, 0);
      for (let j = 0; j < 4; j++) {
        let J = (j * Math.PI) / 2 + Math.PI / 4;
        ct(
          new THREE.CylinderGeometry(0.003, 0.003, 0.18, 8),
          Math.cos(J) * 0.058,
          0.005,
          Math.sin(J) * 0.058,
        );
      }
      ct(new THREE.TorusGeometry(0.058, 0.0026, 8, 32), 0, 0.02, 0).rotation.x = Math.PI / 2;
      let ft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.145, 32, 1, !0),
        f(
          d,
          `in vec3 vP,vN; out vec4 o; uniform float uG; void main(){ vec3 V=normalize(uCam-vP); float f=pow(1.-abs(dot(normalize(vN),V)),2.2); o=vec4(${Da}*uG*(.10+.75*f),1.); }`,
          { uG: { value: 0 } },
          { transparent: !0, blending: THREE.AdditiveBlending, depthWrite: !1 },
        ),
      );
      ((ft.position.y = 0.003), q.add(ft));
      let nt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.1, 0.15),
        f(
          "uniform vec3 uCam; out vec2 vU; void main(){ vU=uv*2.-1.; vec3 w=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 d=normalize(vec3(uCam.x-w.x,0.,uCam.z-w.z)); vec3 r=vec3(d.z,0.,-d.x); w+=r*position.x+vec3(0.,position.y,0.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",
          `in vec2 vU; out vec4 o; uniform float uG,uSeed; void main(){ vec2 p=vU; float k=uG; float y=p.y*.5+.5; p.x+=.10*sin(uT*7.+uSeed+y*5.)*y*y+.05*sin(uT*11.3+uSeed)*y; float w=.34*pow(max(y-.12,0.),.45)*pow(max(1.-y,0.),.72)*1.7*(.35+.65*k); float d=abs(p.x)-w; float f=smoothstep(.05,-.10,d)*smoothstep(.10,.2,y); float core=smoothstep(.0,-.16,d)*smoothstep(.16,.34,y)*smoothstep(.95,.35,y); vec3 c=mix(vec3(1.,.30,.05)*3.5,vec3(1.,.66,.28)*13.,core); float blue=smoothstep(.3,.12,y)*f; c=mix(c,vec3(.10,.20,.8)*1.2,blue*.7); float halo=exp(-dot(p*vec2(1.3,1.),p*vec2(1.3,1.))*3.4)*.6; o=vec4((c*f+${Da}*halo)*k,1.); }`,
          { uG: { value: 0 }, uSeed: { value: Y * 4 } },
          { transparent: !0, blending: THREE.AdditiveBlending, depthWrite: !1 },
        ),
      );
      ((nt.position.y = -0.005), q.add(nt), l.add(q));
      let Mt = Y ? [2.5, 3.2] : [0, 0],
        Et = P0(Mt[0] + 0.3, Mt[1] + 0.12),
        at = [
          [0.3, Et - 0.05, 0.12],
          [0.292, Et + 0.5, 0.118],
          [0.285, Et + 1, 0.115],
          [0.27, Et + 1.28, 0.11],
          [0.2, Et + 1.42, 0.085],
          [0.09, Et + 1.45, 0.04],
          [0, Et + 1.38, 0],
          [-0.012, Et + 1.31, -0.004],
        ].map((j) => new THREE.Vector3(j[0] + Mt[0], j[1], j[2] + Mt[1])),
        rt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(at), 60, 0.0085, 8), A());
      (l.add(rt), rt.updateMatrixWorld(), h(rt, p, Y));
      let U = at[7].clone();
      return { G: q, glass: ft, flame: nt, hook: U, len: 0.3 };
    }),
    G = 7,
    B = new THREE.BufferGeometry();
  B.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([
        0, 0, -0.5, 1, 0, -0.7, 0.9, 0, 0.35, 0, 0, -0.5, 0.9, 0, 0.35, 0, 0, 0.5, 0, 0, -0.5, -0.9, 0, 0.35,
        -1, 0, -0.7, 0, 0, -0.5, 0, 0, 0.5, -0.9, 0, 0.35,
      ]),
      3,
    ),
  );
  let ot = new THREE.InstancedBufferGeometry();
  ot.setAttribute("position", B.attributes.position);
  let ut = new Float32Array(G * 4);
  for (let Y = 0; Y < G; Y++) ut.set([Y, M(), M(), M()], Y * 4);
  (ot.setAttribute("iM", new THREE.InstancedBufferAttribute(ut, 4)), (ot.instanceCount = G));
  let lt = new THREE.Mesh(
    ot,
    f(
      "in vec4 iM; uniform float uT; uniform vec3 uL[2]; out vec3 vP; vec3 pth(float t){ float a=iM.y*6.28; float r=.16+.34*iM.z+.10*sin(t*.7+a); return vec3(cos(t*(1.4+1.1*iM.w)+a)*r+.05*sin(t*7.3+a*3.),.02+.22*sin(t*1.9+a*2.)*(.4+iM.w)+.04*sin(t*9.+a),sin(t*(1.7+.8*iM.y)+a*1.7)*r+.05*sin(t*6.1+a)); } void main(){ vec3 c=uL[0]+pth(uT),c2=uL[0]+pth(uT+.02); vec3 f=normalize(c2-c); vec3 r=normalize(cross(f,vec3(.2,1.,.1))); vec3 u=cross(r,f); float fl=sin(uT*(38.+9.*iM.z)+iM.y*30.); vec3 p=position; float an=fl*1.05*sign(p.x); float x=abs(p.x); vec3 w=c+(r*p.x*cos(an)+u*x*sin(abs(an)*sign(fl))-f*p.z)*(.013+.008*iM.z); vP=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",
      `in vec3 vP; out vec4 o; void main(){ vec3 v=uL[0]-vP; float r2=dot(v,v); o=vec4(min(${Da}*uI.x*.075/(r2+.03)+vec3(0.),vec3(2.2)),1.); }`,
    ),
  );
  ((lt.frustumCulled = !1), l.add(lt));
  let Z = t.pass(
      Fe +
        `uniform vec3 uRo,uRt,uUp,uFw,uLa,uLb; uniform vec2 uI; uniform float uTan,uAsp,uBr,uFade; 
    float sc(vec3 ro,vec3 rd,vec3 L,float t1){ vec3 q=ro-L; float b=dot(q,rd); float D=sqrt(max(dot(q,q)-b*b,.0009)); return (atan((t1+b)/D)-atan(b/D))/D; }
    void main(){ vec2 u=vUv*2.-1.; vec3 rd=normalize(uFw+uRt*u.x*uTan*uAsp+uUp*u.y*uTan); float t1=rd.y<-.001?min(-uRo.y/rd.y+.0,60.):60.; vec3 c=vec3(0);
      float ta=dot(uLa-uRo,rd); vec3 pa=uRo+rd*ta; float m=.55+.9*fbm(pa*vec3(1.6,2.6,1.6)+vec3(uTime*.12,-uTime*.05,uTime*.07)); c+=${Da}*uI.x*.0013*sc(uRo,rd,uLa,t1)*m; if(uI.y>0.){ c+=${Da}*uI.y*.0013*sc(uRo,rd,uLb,t1)*m; }
      // breath: every few seconds a cloud leaves the bottom of the frame and drifts into the light
      for(int k=0;k<2;k++){ float per=5.2; float tt=uTime+float(k)*per*.5+.6; float id=floor(tt/per); float f=fract(tt/per); vec2 p=vec2(u.x*uAsp,u.y); vec2 o0=vec2(-.05+.12*(hash11(id+3.)-.5),-1.12); vec2 ce=o0+vec2(.55*f+.35*f*f,1.0*sqrt(f)*.85); float rad=.10+.75*pow(f,.7); vec2 d=(p-ce)/rad; float n=fbm(vec3(d*1.5+id*7.,tt*.45)); float den=smoothstep(1.,.0,length(d)+.9*(n-.5))*smoothstep(0.,.10,f)*pow(1.-f,1.7); vec3 bp=uRo+rd*1.15; float E=uI.x/(dot(uLa-bp,uLa-bp)+.05); float fw=.35+.65*pow(max(dot(rd,normalize(uLa-uRo)),0.),10.); c+=mix(${Da},vec3(.9,.62,.40),.5)*den*n*E*.011*fw*uBr; }
      o=vec4(c*uFade,1.); }`,
      {
        uRo: new THREE.Vector3(),
        uRt: new THREE.Vector3(),
        uUp: new THREE.Vector3(),
        uFw: new THREE.Vector3(),
        uLa: { value: a[0] },
        uLb: { value: a[1] },
        uI: r.uI,
        uTan: 1,
        uAsp: 1,
        uBr: 1,
        uFade: 1,
      },
      { blending: THREE.AdditiveBlending, transparent: !0 },
    ),
    H = new THREE.Vector3();
  return {
    L: a,
    update(Y, q, st) {
      let ct = Y.t;
      r.uT.value = ct;
      let V = 0.18 + 0.82 * Y.k(0, 0, 1.8, bt.out2),
        ft = Y.k(1, 0.35, 1.5, bt.lin),
        nt = ft <= 0 ? 0 : Ct(bt.out3(ft) * (1 + 0.5 * Math.sin(ft * 9) * (1 - ft))),
        Mt = (Et) =>
          1 + 0.05 * Si(ct * 5 + Et * 31) + 0.035 * Si(ct * 11 + Et * 17) + 0.03 * Si(ct * 1.7 + Et * 7);
      (r.uI.value.set(5.6 * V * Mt(0), 6.6 * nt * Mt(1)),
        N.forEach((Et, at) => {
          let rt = 0.55 + 0.45 * Si(ct * 0.23 + at * 5),
            U = (0.05 * Math.sin(ct * 2.05 + at) + 0.035 * Math.sin(ct * 1.31 + at * 2)) * rt,
            j = (0.085 * Math.sin(ct * 2.3 + 1 + at * 2) + 0.03 * Math.sin(ct * 0.9)) * rt,
            J = Et.len + 0;
          (a[at].set(
            Et.hook.x + Math.sin(j) * J,
            Et.hook.y - Math.cos(j) * Math.cos(U) * J,
            Et.hook.z + Math.sin(U) * J,
          ),
            Et.G.position.copy(a[at]));
          let Pt = 0.35 * Math.sin(ct * 0.37 + at) + at * 0.5;
          (Et.G.rotation.set(U, 0, j),
            Et.G.rotateY(Pt),
            at ? (r.uTw.value.y = Pt) : (r.uTw.value.x = Pt),
            (Et.glass.material.uniforms.uG.value = (at ? nt : V) * 0.55),
            (Et.flame.material.uniforms.uG.value = (at ? nt : V) * Mt(at)),
            (Et.flame.visible = Et.glass.visible = at === 0 || nt > 0));
        }),
        (n.fov = q.fov),
        (n.aspect = q.aspect),
        n.position.copy(q.position).multiplyScalar(1e3),
        n.quaternion.copy(q.quaternion),
        (n.near = Ct(n.position.y * 0.05, 0.05, 4)),
        (n.far = 700),
        n.updateProjectionMatrix(),
        n.updateMatrixWorld(),
        r.uCam.value.copy(n.position),
        (R[1].visible = nt > 0));
    },
    render(Y, q, st) {
      let ct = t.r;
      l.updateMatrixWorld();
      for (let nt = 0; nt < 2; nt++) {
        if (nt && r.uI.value.y <= 0) continue;
        (ct.setRenderTarget(s[nt]), ct.setClearColor(16777215, 1));
        let Mt = ct.getClearColor(wR);
        (ct.setClearColor(bR, 1), ct.clear(), ct.render(c[nt], n));
      }
      t.draw(l, n, e);
      let V = Z.u,
        ft = n.matrixWorld.elements;
      return (
        V.uRo.value.copy(n.position),
        V.uRt.value.set(ft[0], ft[1], ft[2]),
        V.uUp.value.set(ft[4], ft[5], ft[6]),
        V.uFw.value.set(-ft[8], -ft[9], -ft[10]),
        (V.uTan.value = Math.tan((n.fov * Math.PI) / 360)),
        (V.uAsp.value = n.aspect),
        (V.uTime.value = Y.t),
        (V.uBr.value = 1 - Ct(st.rise * 12)),
        Z.render(e),
        e.texture
      );
    },
  };
}
var bR = new THREE.Color(1, 1, 1),
  wR = new THREE.Color();
function rb(i, t, e) {
  let { gfx: n } = i,
    o = n.target({ depth: !0 }),
    s = n.target({ scale: 0.25 }),
    a = n.target({ scale: 0.25 }),
    r = n.pass(
      "uniform sampler2D tA; uniform vec2 uPx; void main(){ vec3 c=vec3(0); for(int y=0;y<2;y++)for(int x=0;x<2;x++) c+=min(texture(tA,vUv+(vec2(x,y)*2.-1.)*uPx).rgb,vec3(9.)); c*=.25; float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.55,1.9,l); o=vec4(c,1.); }",
      { tA: null, uPx: new THREE.Vector2() },
    ),
    l = n.pass(
      `uniform sampler2D tA; uniform vec2 uS; uniform float uLen; float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
    void main(){ vec3 c=vec3(0); float w=0.; vec2 d=(uS-vUv)*uLen; float j=ign(gl_FragCoord.xy); for(int i=0;i<24;i++){ float f=(float(i)+j)/24.; vec2 u=vUv+d*f; float k=exp(-f*1.6)*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5); c+=texture(tA,u).rgb*k; w+=exp(-f*1.6); } o=vec4(c/w,1.); }`,
      { tA: null, uS: new THREE.Vector2(), uLen: 0.9 },
    ),
    c = n.pass(
      "uniform sampler2D tA; uniform vec2 uPx; void main(){ vec3 c=vec3(0); float w=0.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ float g=exp(-float(x*x+y*y)*.35); c+=texture(tA,vUv+vec2(x,y)*uPx).rgb*g; w+=g; } o=vec4(c/w,1.); }",
      { tA: null, uPx: new THREE.Vector2() },
    ),
    u = n.pass(
      "uniform sampler2D tA,tR,tN; uniform float uRay,uFar,uNear,uNd; void main(){ vec3 c=texture(tA,vUv).rgb*uFar+texture(tR,vUv).rgb*uRay; if(uNear>0.) c+=texture(tN,vUv).rgb*uNear; c*=1.-uNd*smoothstep(.40,.02,vUv.y); o=vec4(c,1.); }",
      { uNd: 0, tA: null, tR: null, tN: null, uRay: 0, uFar: 0, uNear: 0 },
    ),
    f = new THREE.Vector3(),
    h = !1,
    d = 130,
    p = new THREE.InstancedBufferGeometry();
  p.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([0, 0, 0.32, 0, 0, -0.34, 1, 0, -0.1, 0, 0, 0.32, -1, 0, -0.1, 0, 0, -0.34]),
      3,
    ),
  );
  let x = ze(44),
    v = new Float32Array(d * 4);
  for (let y = 0; y < d; y++) v.set([y < 78 ? 0 : 1, x(), x(), x()], y * 4);
  (p.setAttribute("iB", new THREE.InstancedBufferAttribute(v, 4)), (p.instanceCount = d));
  let m = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      side: THREE.DoubleSide,
      uniforms: {
        uRo: t.cam.uRo,
        uRt: t.cam.uRt,
        uUp: t.cam.uUp,
        uFw: t.cam.uFw,
        uSc: t.U.uSc,
        uT: t.U.uT,
        uA: { value: 0 },
        tD: { value: null },
      },
      vertexShader: `precision highp float; in vec3 position; in vec4 iB; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uRo,uRt,uUp,uFw; uniform float uSc,uT; uniform sampler2D tD; out float vA; vec3 pth(float t){ float g=iB.x; float T=t/(g<.5?64.:95.)+g*.37; float f=fract(T); float a=iB.y*6.283; vec2 o=vec2(cos(a),sin(a))*sqrt(iB.z); float D=g<.5?.85:1.9; vec3 c=uFw*(D+.22*o.y+.05*sin(t*.5+a*3.))+uRt*((f-.5)*(g<.5?-2.9:5.6)*D/.95+.34*o.x*D+.03*sin(t*.63+a*5.))+uUp*(.16*D+.30*D*sin(f*3.1+g)*.6+.11*D*(iB.w-.5)+.03*sin(t*.8+a*4.)); return uRo+uSc*c; }
      void main(){ vec3 c=pth(uT),d=pth(uT+.4)-c; vec3 f=normalize(d+vec3(1e-6)); vec3 r=normalize(cross(f,vec3(0.,1.,0.))); vec3 u=cross(r,f); float fl=sin(uT*(5.5+2.*iB.w)+iB.y*40.)*(.5+.5*sin(uT*.9+iB.z*20.)); float s=uSc*(.0058+.0030*iB.w); float an=.25+.65*fl; vec3 w=c+s*(r*position.x*cos(an)+u*abs(position.x)*sin(an)+f*position.z*.8); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vec4 cc=projectionMatrix*viewMatrix*vec4(c,1.); float td=textureLod(tD,cc.xy/cc.w*.5+.5,0.).a; float dist=length(c-uRo); vA=smoothstep(dist*.96,dist,td); float ff=abs(cc.x/cc.w); vA*=1.-smoothstep(1.02,1.12,ff); }`,
      fragmentShader:
        "precision highp float; in float vA; out vec4 o; uniform float uA; void main(){ o=vec4(vec3(.030,.034,.060),vA*uA*.92); }",
    }),
    g = new THREE.Mesh(p, m);
  g.frustumCulled = !1;
  let b = new THREE.Scene();
  return (
    b.add(g),
    {
      resize() {},
      render(y, S, M, w, E) {
        h ||
          ((h = !0),
          t.render(S, !0),
          (r.u.tA.value = t.tex),
          r.render(s),
          (l.u.tA.value = s.texture),
          l.render(a),
          (c.u.tA.value = a.texture),
          c.render(s),
          (m.uniforms.tD.value = t.pm.uniforms.tD.value = t.tex),
          n.r.setRenderTarget(o),
          n.r.render(t.pScene, M),
          n.r.render(b, M),
          t.invalidate());
        let T = t.U,
          _ = T.uSunI.value,
          R = w.h > 0.02 ? kt(Ct((w.h - 0.02) / 0.1)) : 0,
          L = 1 - kt(Ct((w.h - 0.05) / 0.1));
        R > 0 ? t.render(S, E) : t.invalidate();
        let k = 0;
        if (R > 0 && _ > 0.01) {
          f.copy(T.uSun.value).multiplyScalar(1e3).add(M.position).project(M);
          let A = f.x * 0.5 + 0.5,
            N = f.y * 0.5 + 0.5;
          ((k = 0.27 * _),
            (r.u.tA.value = t.tex),
            r.u.uPx.value.set(1 / n.W, 1 / n.H),
            r.render(s),
            (l.u.tA.value = s.texture),
            l.u.uS.value.set(Ct(A, -0.2, 1.2), Ct(N, -0.2, 1.2)),
            l.render(a),
            (c.u.tA.value = a.texture),
            c.u.uPx.value.set(1 / s.width, 1 / s.height),
            c.render(s));
        }
        let P = L > 0 ? e.render(S, M, w) : null;
        ((u.u.tA.value = t.tex),
          (u.u.tR.value = s.texture),
          (u.u.tN.value = P),
          (u.u.uRay.value = k),
          (u.u.uFar.value = R),
          (u.u.uNear.value = P ? L : 0),
          (u.u.uNd.value = 0.72 * S.k(2, 5.5, 9.5, kt)),
          u.render(o),
          w.h > 0.0025 &&
            T.uKin.value > 0 &&
            ((t.pm.uniforms.tD.value = t.tex),
            (t.pm.uniforms.uH.value = n.H),
            (t.pm.uniforms.uOcc.value = R),
            (t.pm.uniforms.uFlat.value = Math.max(0.14, Math.min(1, -t.cam.uFw.value.y + 0.12))),
            n.r.setRenderTarget(o),
            n.r.render(t.pScene, M)));
        let C = S.k(2, 4.2, 7.5, kt);
        (C > 0 &&
          ((m.uniforms.uA.value = C),
          (m.uniforms.tD.value = t.tex),
          n.r.setRenderTarget(o),
          n.r.render(b, M)),
          n.post(o, y, {
            exposure: K(0.95, 0.78, Ct(_)),
            bloom: K(0.75, 0.42, Ct(_)),
            threshold: K(0.55, 1.2, Ct(_)),
            radius: 0.85,
            tone: "aces",
            contrast: K(1.06, 1.22, Ct(_)),
            saturation: K(1.16, 1.2, Ct(_)),
            vignette: K(0.35, 0.22, Ct(_)),
            grain: 0.028,
            halation: 0.6,
            time: S.t,
          }));
      },
    }
  );
}
var lb = {
  id: "lamp",
  title: "How far you can see",
  enterWith: "portal-out",
  hud: { color: "#ffffff", font: "monoMed" },
  beats: [
    { dur: 4.5, hold: 3, delay: 1.6, page: "1.6 \xD7 10^19" },
    { dur: 7, hold: 4, page: "4.1 \xD7 10^26" },
    { dur: 11, hold: 8, page: "8.9 \xD7 10^40" },
  ],
  notes: [
    "Forget test scores. Intelligence is how far you can see. This is one person, with one lantern, in the dark. Everything inside the pool you can think about. Everything outside it is not there.",
    "Now light the brightest lantern anyone ever carried. Einstein. Look at how much more of the field he lights. Almost nothing. Now everyone alive, all eight billion of us, together. It is beautiful. It is also still night.",
    "So what does it look like when the sun comes up? All of this was always here. What we called the world was one small fold in it.",
  ],
  create(i) {
    let { gfx: t, view: e } = i,
      n = new THREE.PerspectiveCamera(60, 1.78, 0.001, 4e3),
      o = sb(i),
      s = ab(i),
      a = rb(i, o, s),
      r = i.overlay(),
      l = i.text(
        `Intelligence is
how far you can see.`,
        { x: 130, y: 150, size: 78, font: "display", leading: 1.28, color: "#fff3e2" },
      ),
      c = i.text("You", { x: 0, y: 0, size: 46, font: "textMed", valign: "middle", color: "#fff6ea" }),
      u = i.text("Einstein", { x: 0, y: 0, size: 46, font: "textMed", valign: "middle", color: "#fff6ea" }),
      f = i.text("Everyone alive", { x: 130, y: 150, size: 104, font: "display", color: "#fff3e2" }),
      h = i.text("Superintelligence", { x: 130, y: 962, size: 92, font: "display", valign: "middle" });
    r.add(l, c, u, f, h);
    let d = new THREE.Vector3(),
      p = new THREE.Vector3(),
      x = new THREE.Vector3(0, 1, 0),
      v = { near: 1, far: 0, rise: 0 },
      m = { creep: 0, glide: 0 },
      g = [0, 0, 0, 0, 0, 0, 0, 0, 0],
      b = -9,
      y = new THREE.Vector3(),
      S = (_, R, L, k, P) => {
        (g[_] < L && R >= L && P.dt > 0 && R - g[_] < 0.3 && k(), (g[_] = R));
      },
      M = (_, R, L, k) => (
        d.set(_, R, L).project(n),
        (k.x = e.x0 + (d.x * 0.5 + 0.5) * e.w),
        (k.y = e.y0 + (-d.y * 0.5 + 0.5) * e.h),
        k
      ),
      w = { x: 0, y: 0 };
    function E(_) {
      let R = 1 - Math.exp(-_.dt * 2.5);
      {
        let Et = Math.max(0, _.since(2) - 11),
          at = 2.05 * (1 - Math.exp(-Et / 2.6)) + (0.02 * Et) / (1 + Et / 1500);
        m.creep += (at - m.creep) * (1 - Math.exp(-_.dt * 9));
      }
      m.glide += (1 - Math.exp(-Math.max(0, _.since(1) - 6.5) / 40) - m.glide) * R;
      let L = _.t,
        k = _.mouse.x,
        P = _.mouse.y,
        C = _.k(1, 2.5, 6.8, (Et) => Fn(Et));
      v.rise = C;
      let A = _.k(1, 0, 2.6, bt.io3),
        N = _.k(2, 0, 11, bt.lin),
        G = bt.io3(Ct(N * 1));
      n.aspect = t.aspect;
      let B = Ct(1.78 / t.aspect, 0.8, 1.35),
        ot = Math.log(0.00125),
        ut = Math.log(2.55),
        lt = Math.exp(K(ot, ut, C)),
        Z = 0.0034 + 0.002 * A,
        H = lt,
        Y = -Math.hypot(Z, lt * 2.08),
        q = 0,
        st = 1 - Ct(C * 8);
      ((q += st * (12e-5 * Math.sin(L * 0.31) + 28e-5 * k * -1)),
        (H += st * (5e-5 * Math.sin(L * 0.43) + 12e-5 * P)));
      let ct = lt / 2.55;
      ((Y += ct * 1.1 * m.glide),
        (H -= ct * 0.35 * m.glide),
        (q += ct * (0.1 * Math.sin(L * 0.13) - 0.25 * k)),
        (H += ct * (0.05 * Math.sin(L * 0.17 + 1) + 0.12 * P)));
      let V = -0.105,
        ft = K(0.215, 0.15, A);
      {
        let Et = 0.0011 - q,
          at = 6e-4 - H,
          rt = 0.0014 - Y,
          U = Math.atan2(at, Math.hypot(Et, rt)) + 0.1,
          j = Math.atan2(Et, rt),
          J = kt(Ct(C / 0.14));
        ((V = K(V, U, J)), (ft = K(ft, j, J)));
        let Pt = kt(Ct((C - 0.66) / 0.34));
        ((V = K(V, -0.175, Pt)), (ft = K(ft, 0.02, Pt)));
      }
      let nt = K(36, 62, kt(Ct(C * 1.4)));
      if (N > 0 || _.since(2) > 0) {
        let at =
            Math.log(zr(-5.3) / 9) / 0.32 + (6.75 * (N < 0.35 ? (N * N) / 0.7 : N - 0.175)) / 0.825 + m.creep,
          rt = 9 * Math.exp(0.32 * at),
          U = 10 - (rt - 9) / 0.32,
          j = (2.55 + Xv(-5.3)) / zr(-5.3),
          J = kt(Ct(N * 1.6)),
          Pt = K(j, 0.62, J) + (1.05 - 0.62) * kt(Ct((N - 0.25) / 0.75)) + 0.05 * Math.sin(L * 0.07) * J,
          $ = K(0, 0.06 + 0.1 * Math.sin(L * 0.11), J);
        ((q = K(q, $ * rt + rt * (0.006 * Math.sin(L * 0.13) - 0.03 * k), J)),
          (H = K(H, Pt * rt - Xv(U) + rt * 0.015 * P, J)),
          (Y = U + K(Y + 5.3, 0, J)),
          (V = K(V, 0.11, kt(Ct(N * 3.2)))),
          (V = K(V, -0.075 + 0.012 * Math.sin(L * 0.09), kt(Ct((N - 0.3) / 0.7)))),
          (ft = K(ft, 0.125 + 0.015 * Math.sin(L * 0.06), kt(Ct(N * 1.3)))),
          (nt = K(nt, 66, kt(Ct(N * 1.5)))),
          (v.zeta = at),
          (v.S = rt));
      } else ((v.zeta = 1.36), (v.S = 13.9));
      let Mt = ka(0, 0);
      (n.position.set(q, H + Mt * 0, Y),
        (V += P * 0.015),
        (ft += k * 0.03 * -1),
        p.set(Math.sin(ft) * Math.cos(V), Math.sin(V), Math.cos(ft) * Math.cos(V)),
        n.up.set(0, 1, 0),
        (n.fov =
          (2 * Math.atan(Math.tan((nt * Math.PI) / 360) * (t.aspect < 1.6 ? 1.12 : 1)) * 180) / Math.PI),
        n.lookAt(q + p.x, n.position.y + p.y, Y + p.z),
        (n.near = Math.max(5e-5, lt * 0.04)),
        (n.far = n.near * 1e6),
        n.updateProjectionMatrix(),
        n.updateMatrixWorld(),
        (v.h = N > 0 ? Math.max(H, 2) : H));
    }
    return {
      enter(_) {
        (o.invalidate(),
          (b = -9),
          (m.creep = 0),
          (m.glide = _.beat > 1 ? 0.3 : 0),
          _.p[2] > 0.99 && (m.creep = 2.05));
      },
      resize() {
        (o.resize(), a.resize());
      },
      update(_) {
        (E(_), o.setCamera(n));
        let R = o.U,
          L = _.k(2, 0, 11, bt.lin) * 11;
        ((R.uT.value = _.t),
          (R.uZeta.value = v.zeta),
          (R.uSc.value = v.S),
          (R.uKin.value =
            Math.pow(
              _.k(1, 3.2, 7, (lt) => lt),
              1.8,
            ) * 1.2));
        let k = _.k(2, 0.4, 8, (lt) => kt(lt));
        ((R.uAmb.value = k * k * 0.95),
          (R.uSunI.value = _.k(2, 0.2, 3.2, (lt) => kt(lt)) * 0.72 + 0.28 * _.k(2, 5, 11, (lt) => kt(lt))));
        let P = _.k(2, 0.4, 7.6, (lt) => bt.io3(lt));
        ((R.uTerm.value = K(1.3, -0.9, P) * v.S * 1.05), (R.uTermW.value = v.S * K(0.75, 0.9, P)));
        let C = K(-0.6, -0.25, _.k(2, 2, 12, kt)),
          A = K(0.185, 0.235, _.k(2, 2, 11, bt.out2));
        (R.uSun.value.set(Math.sin(C), Math.sin(A), Math.cos(C)).normalize(),
          (R.uFg.value = _.k(2, 5.5, 9.5, kt)),
          (R.uNight.value = v.rise * (1 - _.k(2, 0.5, 4, kt))),
          (R.uGlowI.value = K(0.0056, 0.003, k)),
          (o.pm.uniforms.uGain.value = K(1, 0.8, k) * K(1, 0.42, kt(Ct((v.zeta - 4) / 5)))),
          (o.pm.uniforms.uEmb.value = kt(Ct((v.zeta - 4) / 5))),
          s.update(_, n, v),
          l.show(_.k(0, 0.2, 2.2, bt.lin), { style: "blur", by: "word", q: _.k(1, 0, 0.9, bt.lin) }));
        let N = _.k(0, 3.1, 4.2, bt.lin),
          G = _.k(1, 2.3, 2.9, bt.lin);
        (M(s.L[0].x * 0.001, s.L[0].y * 0.001, s.L[0].z * 0.001, w),
          (c.x = w.x + K(225, 165, _.k(1, 0, 2.6))),
          (c.y = w.y - 8),
          c.show(N, { style: "blur", q: G }),
          M(s.L[1].x * 0.001, s.L[1].y * 0.001, s.L[1].z * 0.001, w),
          (u.x = w.x + 120),
          (u.y = w.y - 8),
          u.show(_.k(1, 0.9, 1.9, bt.lin), { style: "blur", q: G }),
          f.show(_.k(1, 5, 6.6, bt.lin), { style: "blur", by: "glyph", q: _.k(2, 0, 1.1, bt.lin) }),
          h.show(_.k(2, 7, 9.4, bt.lin), { style: "blur", by: "glyph", q: Ct(_.exit * 5) }));
        let B = _.at(0),
          ot = _.at(1),
          ut = _.at(2);
        (S(0, B, 0.2, () => i.sfx("shimmer", { gain: 0.35 }), _),
          S(1, B, 3.1, () => i.sfx("bell", { gain: 0.4, pan: 0.3 }), _),
          S(
            2,
            ot,
            0.35,
            () => {
              (i.sfx("bell", { gain: 0.5, pitch: 1.12, pan: -0.2 }),
                i.sfx("shimmer", { gain: 0.3, pan: -0.2 }));
            },
            _,
          ),
          S(3, ot, 2.6, () => i.sfx("rise", { gain: 0.6 }), _),
          S(4, ot, 4.2, () => i.sfx("shimmer", { gain: 0.6, pitch: 0.8 }), _),
          S(5, ut, 0.05, () => i.sfx("sub", { gain: 0.7 }), _),
          S(6, ut, 0.6, () => i.sfx("rise", { gain: 0.8, pitch: 0.7 }), _),
          S(
            7,
            ut,
            7,
            () => {
              (i.sfx("bell", { gain: 0.7, pitch: 0.5 }), i.sfx("sub", { gain: 0.8 }));
            },
            _,
          ),
          i.audio.param && i.audio.param("wind", K(0.25, 0.6, v.rise) * (1 - 0.3 * k)));
      },
      render(_, R) {
        let L = Math.abs(R.t - b) > 0.13 || R.t < b;
        ((b = R.t), a.render(_, R, n, v, L), r.render(_));
      },
    };
  },
};

export { lb };
