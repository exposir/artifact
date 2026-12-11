/**
 * [INPUT]: 依赖 three；依赖 engine/gfx 的 GLSL 片段；依赖 engine/math 的随机函数；依赖 ./geometry 的几何常量。
 * [OUTPUT]: 提供天空、阴影、材质、后处理与粒子着色器，以及颜色与几何合并工具。
 * [POS]: 06-dominoes 的着色器与视觉工具层。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, K, Si, bt, kt, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { Ln } from "../../engine/fonts";
import { Qf } from "../03-boat";
import { ah, Bo, _0, lh, As, jA, ch, y5, T0, uh, $A, b5, w5, ZA, JA, QA, M5, Cr, bc, kv, rh, S5, A0, La } from "./geometry";
export var Dv = `
uniform vec3 uL; uniform float uOut, uSkyT;
vec3 skyBase(vec3 d){
  float h=clamp(d.y,0.,1.), mu=clamp(dot(d,uL),0.,1.);
  vec3 c=mix(vec3(1.10,.86,.62),vec3(.52,.70,.90),smoothstep(0.,.17,h)); c=mix(c,vec3(.13,.31,.66),smoothstep(.08,.75,h));
  c+=vec3(1.,.56,.24)*(.20*pow(mu,5.)+.7*pow(mu,36.));
  vec3 ind=mix(vec3(.86,.76,.62),vec3(.98,.93,.84),smoothstep(0.,.45,h));
  return mix(ind,c,uOut);
}`,
  tR = `
uniform float uS,uFog,uGob,uT,uPx; uniform vec3 uSun,uSky,uBounce; uniform highp sampler2DShadow tSh; uniform sampler2D tShZ; uniform mat4 uShM; uniform vec4 uShP; uniform float uFr,uFa;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 vog(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.399963+a;return vec2(cos(t),sin(t))*r;}
float shadow(vec3 P,vec3 N){
  vec3 q=(uShM*vec4(P+N*uShP.x,1.)).xyz; vec2 e=min(q.xy,1.-q.xy); float edge=smoothstep(0.,.06,min(e.x,e.y)); if(edge<=0.||q.z>=1.) return 1.;
  float a=ign(gl_FragCoord.xy+5.588238*uFr)*6.2832, b=0., n=0.;
  for(int i=0;i<7;i++){ float z=textureLod(tShZ,q.xy+vog(i,7.,a)*uShP.w,0.).r; if(z<q.z-.00001){b+=z;n+=1.;} }
  if(n<.5) return 1.;
  if(n>6.5&&(q.z-b/n)*uShP.y>uShP.w*1.2) return 1.-edge;
  float pen=clamp((q.z-b/n)*uShP.y,uShP.z,uShP.w), s=0.;
  for(int i=0;i<15;i++) s+=texture(tSh,vec3(q.xy+vog(i,15.,a)*pen,q.z));
  return mix(1.,s/15.,edge);
}
// how much of the sky the falling slab hides from a point below it
float under(vec3 P){
#ifdef DOM
 return 0.;
#endif
 return uFa<=0.?0.:uFa*smoothstep(.75,.2,abs(P.z))*smoothstep(1.5,.7,P.x-1.375)*smoothstep(-.25,.02,P.x-1.375); }
vec3 lit(vec3 alb,vec3 P,vec3 N,float thin){
  vec3 V=normalize(cameraPosition-P); float nl=dot(N,uL), sh=nl>0.?shadow(P,N):0.;
  if(uGob>.001&&sh>0.){ vec3 wp=P*uS; vec2 gp=(wp.xz-uL.xz/uL.y*wp.y)*140.+vec2(.5,7.5); gp+=vec2(sin(uT*.6)+.5*sin(uT*1.37),cos(uT*.47))*.35; float lf=fbm(gp*.22+vec2(uT*.03,0.))*.75+vnoise(gp*.9+sin(uT*.8+gp.yx*.6)*.18)*.25; sh*=mix(1.,smoothstep(.31,.52,lf)*.9+.1,uGob); }
  float up=N.y*.5+.5; vec3 amb=mix(uBounce,uSky,smoothstep(-.15,.75,up)); amb+=vec3(.07,.065,.06)*max(dot(N,vec3(-uL.x,.1,-uL.z)),0.);
  vec3 c=alb*(amb*(1.-.62*under(P))+uSun*max(nl,0.)*sh);
  c+=alb*uSun*vec3(1.,.80,.55)*thin*max(-nl,0.);
  return c;
}
vec3 fogged(vec3 c,vec3 P){ vec3 d=P-cameraPosition; float l=length(d); d/=l; float f=1.-exp(-pow(l*uFog,1.15)*exp(-max(P.y,0.)*.05)); vec3 hz=skyBase(normalize(vec3(d.x,max(d.y*.55,.015),d.z))); return mix(c,hz,clamp(f,0.,1.)); }
`,
  E5 = `
out vec3 vP,vN,vC,vL,vO; 
#ifdef CITY
in vec4 iB; flat out vec4 vB;
#endif
#ifdef DOM
in float iNum; flat out float vId;
#endif
#ifdef VCOL
in vec3 col;
#endif
void main(){
  mat4 M=modelMatrix;
#ifdef USE_INSTANCING
  M=M*instanceMatrix;
#endif
  vec4 w=M*vec4(position,1.); vP=w.xyz; mat3 m=mat3(M); vN=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))); vL=position; vO=normal; vC=vec3(1.);
#ifdef VCOL
  vC=col;
#endif
#ifdef USE_INSTANCING_COLOR
  vC=instanceColor;
#endif
#ifdef CITY
  vB=iB;
#endif
#ifdef DOM
  vId=iNum;
#endif
  gl_Position=projectionMatrix*viewMatrix*w;
}`,
  fh =
    Fe +
    Dv +
    tR +
    `in vec3 vP,vN,vC,vL,vO; layout(location=0) out vec4 o;
`,
  Uv =
    fh +
    `
void main(){ vec3 N=normalize(gl_FrontFacing?vN:-vN); vec3 wp=vP*uS; float fw=max(length(fwidth(wp)),1e-6);
  vec3 a=vC; a*=1.+.05*(vnoise(wp*900.)-.5)*smoothstep(.0016,.0004,fw)+.05*(vnoise(wp*60.)-.5)*smoothstep(.02,.004,fw);
  o=vec4(fogged(lit(a,vP,N,.04),vP),1.); }`,
  _5 =
    fh +
    `
flat in vec4 vB;
void main(){ vec3 N=normalize(vN); vec3 a=vC; vec3 d=vL*vB.xyz; // metres on the building
  float fw=length(fwidth(d))+1e-5; 
  if(abs(vO.y)<.5){ float u=abs(vO.x)>.5?d.z:d.x; vec2 cell=vec2(3.2+fract(vB.w*7.)*1.6,3.5); vec2 q=vec2(u,d.y)/cell; vec2 f=abs(fract(q)-.5); float aa=fw/3.2; vec2 w=vec2(.22+fract(vB.w*13.)*.14,.26); float win=smoothstep(w.x+aa,w.x-aa*.3,f.x)*smoothstep(w.y+aa,w.y-aa*.3,f.y); float cov=w.x*w.y*4.; win=mix(win,cov,smoothstep(.35,1.1,aa)); win*=step(1.5,d.y)*smoothstep(vB.y-.8,vB.y-1.6,d.y); a*=1.-.52*win; }
  else a*=.95;
  a*=mix(.80,1.,smoothstep(0.,.22,vL.y+.0));
  o=vec4(fogged(lit(a,vP,N,.0),vP),1.); }`,
  T5 =
    fh +
    `
flat in float vId; uniform sampler2D tNum,tBig;
void main(){ vec3 N=normalize(vN); vec3 a=vec3(.93,.925,.91); float fw=length(fwidth(vL))+1e-5;
  if(abs(vO.x)>.5){ vec2 uv=vec2(vO.x>0.?-vL.z:vL.z,vL.y-.585)/.30+.5; if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){ float k; if(vId>28.5) k=texture(tBig,uv).r; else { vec2 c=vec2(mod(vId,6.),floor(vId/6.)); k=texture(tNum,(c+vec2(uv.x,1.-uv.y))/vec2(6.,5.)).r; } a=mix(a,vId>28.5?vec3(.022,.02,.018):vec3(.045,.042,.04),k*.95); } }
  // the small ones are card, the giant ones are built: seams and weather fade in with size
  float big=smoothstep(15.,23.,vId); if(big>0.){ vec2 p=abs(vO.x)>.5?vec2(vL.z,vL.y):vec2(vL.x,vL.y); vec2 n=vec2(16.)*mix(1.,2.,smoothstep(25.,28.,vId)); vec2 g=abs(fract(p*n)-.5)/n; float l1=smoothstep(.0007+fw,.0001,.5/n.x-max(g.x,g.y)); a*=1.-big*.055*l1;
    vec2 n2=n*8.; vec2 g2=abs(fract(p*n2)-.5)/n2; a*=1.-big*.05*smoothstep(.00012+fw,0.,.5/n2.x-max(g2.x,g2.y))*smoothstep(.0012,.0003,fw);
    float tone=hash12(floor(p*n)+vId); a*=1.-big*.022*tone; float st=vnoise(vec2(p.x*90.,p.y*3.))*vnoise(vec2(p.x*31.,p.y*1.3+4.)); a*=1.-big*.16*st*smoothstep(1.,.2,vL.y); }
  a*=1.+.025*(vnoise(vec3(vL.zyx)*260.)-.5)*smoothstep(.006,.001,fw)*(1.-big);
  vec3 lc=lit(a,vP,N,.11); if(vId>28.5&&vO.x>.5) lc*=mix(1.,mix(.50,1.04,smoothstep(0.,.62,vL.y)),uFa); o=vec4(fogged(lc,vP),1.); }`,
  A5 =
    fh +
    `
float band(float x,float w,float aa){return smoothstep(w+aa,w-aa,abs(x));}
vec3 woodF(vec2 q,float fw){
  float pl=floor(q.y/.135); float ju=q.x+hash11(pl+7.)*3.; float seg=floor(ju/1.7); float id=hash12(vec2(pl,seg)); vec3 wood=mix(vec3(.40,.235,.115),vec3(.56,.36,.195),id);
  float gr=0.; float am=.5; vec2 gq=vec2(q.x*5.,q.y*55.)+id*37.; for(int i=0;i<6;i++){ float fr=pow(3.1,float(i)); float k=1.-smoothstep(.12,.6,fw*55.*fr); if(k<=0.) break; float nn=vnoise(gq*fr+vec2(0.,vnoise(gq*fr*.22)*2.2)); gr+=(nn-.5)*am*k; am*=.72; } wood*=1.+gr*.62; if(fw<.01){ float rings=sin((q.y*300.+fbm(q*vec2(6.,30.)+id*9.)*16.)); wood*=1.+.07*rings*(1.-smoothstep(.002,.01,fw)); }
  float sd=min(abs(fract(q.y/.135)-.5)-.5,0.)*-.135; float se=min(fract(ju/1.7),1.-fract(ju/1.7))*1.7; return wood*(1.-.62*smoothstep(.0013+fw,.0004,min(sd,se))*smoothstep(.05,.006,fw)); }
vec3 lawnF(vec2 p,float fw){ vec3 lawn=mix(vec3(.31,.36,.23),vec3(.40,.43,.28),vnoise(p*.35)); if(fw<.8) lawn*=1.+.35*(vnoise(p*14.)-.5)*smoothstep(.2,.02,fw)+.2*(vnoise(p*3.)-.5)*smoothstep(.8,.1,fw)+.4*(vnoise(p*vec2(120.,60.))-.5)*smoothstep(.02,.004,fw); return lawn; }
void main(){ vec3 N=vec3(0.,1.,0.); vec2 p=vP.xz*uS; float fw=max(length(fwidth(p)),1e-7); float r=length(p); vec3 a;
  float inR=min(min(p.x+3.2,5.0-p.x),min(p.y+2.6,3.2-p.y)), gd=max(abs(p.x-4.),abs(p.y));
  if(inR>.1+fw) a=woodF(p,fw);
  else if(gd<21.+fw){ vec3 lawn=lawnF(p,fw); vec3 stone=vec3(.60,.56,.50); vec2 sg=abs(fract(p/1.2)-.5); stone*=1.-.28*smoothstep(.485-fw/1.2,.497,max(sg.x,sg.y))*smoothstep(.6,.1,fw); stone*=1.+.12*(hash12(floor(p/1.2))-.5); a=mix(lawn,stone,band(p.y,.36*max(p.x,0.)+1.2,.05+fw)); if(inR>-fw) a=mix(a,woodF(p,fw),smoothstep(-fw,fw,inR)); a=mix(a,vec3(.75,.72,.66),smoothstep(.06+fw,.06,abs(inR+.06))); if(gd>21.-fw) a=mix(a,vec3(.5,.48,.45),.5); }
  else { vec3 pave=mix(vec3(.56,.53,.49),vec3(.62,.59,.54),vnoise(p*.02)), street=vec3(.36,.345,.34);
  float cell=r<430.?26.:70.; vec2 c=abs(fract(p/cell)-.5)*cell; float road=max(smoothstep(cell*.5-cell*.11-fw*.5,cell*.5-cell*.11+fw*.5,c.x),smoothstep(cell*.5-cell*.11-fw*.5,cell*.5-cell*.11+fw*.5,c.y)); float lane=fw<.5?max(band(c.x-cell*.5,.12,fw),band(c.y-cell*.5,.12,fw))*step(.45,fract((p.x+p.y)/6.))*smoothstep(.5,.1,fw):0.;
  float wedge=band(p.y,.40*max(p.x,0.)+4.,2.+fw)*(1.-smoothstep(1700.,1900.,p.x)); float park=smoothstep(.62,.66,vnoise(p/190.+3.)); vec3 block=mix(pave,lawnF(p,fw)*1.15,park*step(r,9000.));
  vec3 town=mix(block,street,road*(1.-wedge)); town=mix(town,vec3(.8),lane*road*(1.-wedge)*.8); vec2 tg=abs(fract(p/18.)-.5)*18.; vec3 plaza=vec3(.64,.60,.54)*(1.-.16*smoothstep(8.85-fw,9.,max(tg.x,tg.y))*smoothstep(8.,1.,fw)); plaza*=1.+.08*(hash12(floor(p/18.))-.5); town=mix(town,plaza,wedge); float e0=length(p-vec2(1400.,0.));
  if(e0>2400.){ vec3 land=mix(vec3(.40,.43,.28),vec3(.56,.52,.36),smoothstep(.35,.65,vnoise(p/420.))); land*=1.+.25*(vnoise(p/90.)-.5); town=mix(town,land,smoothstep(3300.,4600.,e0+(fbm(p/900.)-.5)*1500.)); }
  a=town; }
  o=vec4(fogged(lit(a,vP,N,0.),vP),1.); }`,
  R5 =
    fh +
    `
void main(){ vec3 N=normalize(vN); vec3 wp=vP*uS; float st=wp.y/95.; float f=fract(st), fw=fwidth(st); vec3 a=mix(vec3(.46,.47,.36),vec3(.72,.69,.64),smoothstep(250.,900.,wp.y+300.*(vnoise(wp.xz/400.)-.5))); a=mix(a,vec3(.93),smoothstep(1250.,1500.,wp.y+400.*(vnoise(wp.xz/260.)-.5))); a*=1.-.28*smoothstep(.16+fw,.0,f)*smoothstep(1.,.3,fw); a*=.96+.08*hash11(floor(st));
  o=vec4(fogged(lit(a,vP,N,0.),vP),1.); }`,
  C5 =
    Fe +
    Dv +
    `
uniform vec3 uR,uU,uF; uniform float uCl; in vec2 vUv; layout(location=0) out vec4 o;
void main(){ vec2 c=vUv*2.-1.; vec3 d=normalize(uF+uR*c.x+uU*c.y); vec3 s=skyBase(d);
  if(uCl>.01&&d.y>.005){ vec2 p=d.xz/(d.y+.16)*1.15+vec2(uSkyT*.022,uSkyT*.009); float n=fbm(p+fbm(p*.6)*.7); float dn=smoothstep(.50,.74,n)*smoothstep(.0,.12,d.y)*uCl; float li=fbm(p+normalize(uL.xz)*.09+fbm(p*.6)*.7); float sh=clamp((li-n)*3.2+.62,0.,1.); vec3 cc=mix(vec3(1.75,1.42,1.08),vec3(.62,.64,.76),sh); s=mix(s,cc,dn*.88); }
  o=vec4(s,1.); }`,
  P5 = "out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,1.,1.); }",
  L5 = "layout(location=0) out vec4 o; void main(){ o=vec4(gl_FragCoord.z); }",
  z5 = `void main(){ mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 gl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.); }`,
  Hv = "uniform vec2 uNF; float lz(float z){ return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); }",
  I5 = `
uniform sampler2D tD; uniform vec2 uTan; uniform float uRad,uFull; ${Hv}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 vp(vec2 u){ float z=lz(textureLod(tD,u,0.).r); return vec3((u*2.-1.)*uTan*z,z); }
void main(){ vec3 p=vp(vUv); if(p.z>uFull){o=vec4(1.);return;} vec2 px=1./uRes; vec3 a=vp(vUv+vec2(px.x,0.))-p,b=p-vp(vUv-vec2(px.x,0.)),c=vp(vUv+vec2(0.,px.y))-p,d=p-vp(vUv-vec2(0.,px.y)); vec3 dx=abs(a.z)<abs(b.z)?a:b, dy=abs(c.z)<abs(d.z)?c:d; vec3 n=normalize(cross(dy,dx)); 
  float occ=0., j=ign(gl_FragCoord.xy), an=j*6.2832; float rr=uRad*(.35+.25*p.z); float sr=min(rr/(p.z*uTan.y*2.),.22);
  for(int i=0;i<11;i++){ float r=(float(i)+j)/11.; float t=float(i)*2.399963+an; vec2 u=vUv+vec2(cos(t)*uTan.y/uTan.x,sin(t))*r*sr; vec3 v=vp(u)-p; float vv=dot(v,v), vn=dot(v,n); float f=max(0.,1.-vv/(rr*rr)); occ+=f*max(0.,vn-.012*rr-.0016*p.z)/(sqrt(vv)+.02*rr); }
  o=vec4(clamp(1.-occ/11.*2.6,0.,1.)); }`,
  N5 = `
uniform sampler2D tA,tD; ${Hv}
void main(){ vec2 px=1./uRes; float z=lz(texture(tD,vUv).r), s=0.,w=0.; for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){ vec2 u=vUv+(vec2(x,y)+.5)*px; float k=exp(-abs(lz(texture(tD,u).r)-z)/(z*.02)); s+=k*texture(tA,u).r; w+=k; } o=vec4(s/max(w,1e-3)); }`,
  F5 = `
uniform sampler2D tA,tD,tO,tU; uniform float uFoc,uAp,uMaxC,uAoK; ${Hv}
void main(){ vec4 c=texture(tA,vUv); float z=lz(texture(tD,vUv).r); float ao=texture(tO,vUv).r; ao=mix(1.,ao,uAoK); c.rgb*=mix(vec3(.20,.15,.13),vec3(1.),ao); vec4 d=texture(tU,vUv); c.rgb=c.rgb*(1.-d.a)+d.rgb; float coc=clamp((1.-uFoc/z)*uAp,-uMaxC,uMaxC); o=vec4(min(c.rgb,vec3(60.)),coc); }`,
  k5 = `
uniform sampler2D tA; uniform float uMaxC;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){ vec4 c=texture(tA,vUv); float cc=abs(c.a); vec3 s=c.rgb; float w=1.; float a=ign(gl_FragCoord.xy+5.588238*uTime)*2.4; vec2 asp=vec2(uRes.y/uRes.x,1.); float fg=max(0.,-c.a);
  for(int i=0;i<10;i++){ float t=float(i)*.6283+a, r=i%2==0?uMaxC:uMaxC*.5; vec4 q=texture(tA,vUv+vec2(cos(t),sin(t))*r*asp); if(-q.a>r*.8) fg=max(fg,-q.a); }
  float mx=min(uMaxC,max(cc,fg)*1.04+.0006); float cmax=cc;
  for(int i=0;i<46;i++){ float r=sqrt((float(i)+.5)/46.)*mx; float t=float(i)*2.399963+a; vec4 q=texture(tA,vUv+vec2(cos(t),sin(t))*r*asp); float k=abs(q.a); if(q.a>c.a) k=min(k,cc*1.6); float m=smoothstep(r-mx*.1,r+mx*.02,k); s+=mix(s/w,q.rgb,m); w+=1.; cmax=max(cmax,m*k*step(q.a,0.)); }
  o=vec4(s/w,cmax); }`,
  D5 = `
uniform sampler2D tA,tB; void main(){ vec4 a=texture(tA,vUv), b=texture(tB,vUv); float k=smoothstep(.0009,.0032,max(abs(a.a),b.a)); o=vec4(mix(a.rgb,b.rgb,k),1.); }`,
  U5 = `
in vec4 iA,iB2; out vec2 vQ; out vec4 vK; flat out vec2 vR; uniform float uTm,uKc,uAmb,uFocD,uApD; uniform vec2 uAsp; uniform vec3 uCamR,uCamU;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
uniform float uTimes[32]; uniform float uFall;
void main(){ float kind=iA.x; float s1=iB2.x,s2=iB2.y,s3=iB2.z,s4=iB2.w; vec3 c=vec3(0.); float size=0.,al=0.,rot=s1*6.28; float stretch=1.;
  if(kind<.5){ // impact burst of event k
    float k=iA.y; float age=uTm-uTimes[int(k)]; float sc=exp(.405465*(k-uKc)); float L=.55+.065*k; float u=age/L; if(u>0.&&u<1.&&sc>.02&&sc<6.){ float e=1.-exp(-3.2*u); float hw=.28*sc; vec3 b=vec3(1.25*sc-.02*sc,.0,(s1*2.-1.)*hw); vec2 dir=normalize(vec2((s2-.62)*1.5,(s1*2.-1.)*1.4+(s3-.5)*.8)); float sp=(.18+.60*s4*s4)*sc; c=b+vec3(dir.x,0.,dir.y)*sp*e; c.y=(.03+.03*s3+(.08+.42*s3*s3)*e*(1.-.35*u))*sc; size=(.05+.24*e)*(.55+.8*s2)*sc; float str=.20+.80*smoothstep(2.,20.,k); al=str*(1.-u)*(1.-u)*smoothstep(0.,.06,u)*smoothstep(.02,.08,sc); rot+=u*(s2-.5)*2.; } }
  else if(kind<1.5){ // standing plume at the last one
    float sc=exp(.405465*(29.-uKc)); float T=uTm*(.045+.05*s1)+s2; float u=fract(T); float hw=.30; vec3 b=vec3(1.18+ (s3-.5)*.5,.0,(s1*2.-1.)*hw*1.3); float out1=u*(.25+.5*s4); c=(b+vec3((s3-.4)*out1*1.2,.01+u*(.05+.20*s4),sign(s1-.5)*out1*.8))*sc; size=(.05+.22*u)*(.6+.8*s2)*sc; al=.26*uAmb*smoothstep(0.,.2,u)*(1.-u); rot+=u*(s2-.5); }
  else if(kind<2.5){ // motes
    vec3 q=fract(vec3(s1,s2,s3)+vec3(.011,.006,-.008)*uTm*(.4+s4)+.02*vec3(sin(uTm*.5+s4*40.),cos(uTm*.4+s1*30.),sin(uTm*.3+s2*50.)))-.5; c=vec3(1.5,.95,1.3)+q*vec3(4.4,2.1,3.4); size=.0035+.004*s4; al=.9*iA.y*smoothstep(9.,3.,uKc); }
  else if(kind<3.5){ // cloud puffs round the top of the last one
    float sc=exp(.405465*(29.-uKc)); float z=fract(s1+uTm*.0032*(.6+s2))*2.-1.; float ring=s3<.5?-1.:1.; c=vec3(1.3+ring*(.30+.5*s4)+.06*sin(uTm*.2+s2*9.),.70+.15*(s2-.5)+.02*sin(uTm*.3+s1*20.),z*1.5)*sc; size=(.10+.12*s4)*sc; al=.26*uAmb*smoothstep(1.,.7,abs(z))*(1.-smoothstep(.02,.3,uFall)); rot=s1*6.28+uTm*.01; stretch=1.7; }
  else if(kind>4.5){ // chips shaken off the face, hanging in the last moment
    float sc=exp(.405465*(29.-uKc)); float yy=fract(s3-uTm*.022*(.5+s1)-uFall*.35); c=vec3(1.46+.66*s2+.015*sin(uTm*.3+s4*20.),.02+.40*yy,(s1*2.-1.)*(.40-.0*s4)+.02*sin(uTm*.21+s2*30.))*sc; size=(.0007+.0032*s4*s4*s4)*sc; al=smoothstep(.45,.85,uFall)*smoothstep(0.,.08,yy)*smoothstep(1.,.9,yy); rot+=uTm*(s4-.5)*2.2; }
  else { // dust thrown by the falling face
    float sc=exp(.405465*(29.-uKc)); float st=s2*.85; float u=clamp((uFall-st)/(1.05-st),0.,1.); float T=fract(uTm*(.03+.03*s1)+s3); c=vec3(1.30+(.2+1.3*s4)*(.25+.9*u)+.1*T,.01+.16*s3*u+.05*T,(s1*2.-1.)*(.35+.7*u))*sc; size=(.06+.16*u+.05*T)*sc; al=.34*smoothstep(0.,.25,u)*smoothstep(0.,.2,T)*smoothstep(1.,.75,T); }
  vec4 v=viewMatrix*vec4(c,1.); if(kind<1.5||(kind>2.5&&kind<4.5)) al*=smoothstep(.12+size*.6,.45+size*1.6,-v.z); float coc=kind>1.5&&kind<2.5?abs(1.-uFocD/max(-v.z,.05))*uApD*-v.z/uAsp.y*.5:0.; if(kind>1.5&&kind<2.5){ float s0=size; size=size*.5+coc; al*=clamp(s0*s0*3.5/(size*size),0.,1.); }
  float cs=cos(rot),sn=sin(rot); vec2 q=position.xy*vec2(stretch,1.); q=kind>2.5&&kind<3.5?q:vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs); v.xy+=q*size*2.; vQ=position.xy*2.; vK=vec4(al,kind,s1,-v.z); vR=vec2(cs,sn); if(al<.003||size<=0.) gl_Position=vec4(2.,2.,2.,1.); else gl_Position=projectionMatrix*v; }`,
  H5 =
    Fe +
    Dv +
    `
in vec2 vQ; in vec4 vK; flat in vec2 vR; layout(location=0) out vec4 o; uniform sampler2D tD,tN; uniform vec2 uR2; uniform vec3 uLv,uSunP,uAmbP; uniform float uSoft; uniform vec2 uNF;
float lz(float z){ return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); }
void main(){ float r=length(vQ); if(r>1.) discard; float zd=lz(texture(tD,gl_FragCoord.xy/uR2).r); 
  if(vK.y>1.5&&vK.y<2.5){ if(vK.w>zd) discard; float a=vK.x*(smoothstep(1.,.86,r)*(.75+.25*r*r)); o=vec4(vec3(1.9,1.45,.95)*a*.5,0.); return; }
  if(vK.y>4.5){ if(vK.w>zd) discard; vec2 k=vec2(vQ.x*vR.x-vQ.y*vR.y,vQ.x*vR.y+vQ.y*vR.x); float e=max(abs(k.x)*(1.+vK.z),abs(k.y)*1.3+.2*k.x); float a=vK.x*smoothstep(.72,.58,e); o=vec4(mix(vec3(.34,.30,.27),vec3(.95,.86,.76),step(.0,k.x+k.y*.6))*a,a); return; }
  float n=texture(tN,vQ*.22+vec2(vK.z*7.13,vK.z*3.7)).r; float d=smoothstep(.0,.75,(1.-r*r)*.95+(n-.5)*1.25)*smoothstep(1.,.55,r); float soft=smoothstep(0.,uSoft*(vK.y>2.5&&vK.y<3.5?1.5:1.),zd-vK.w); float a=d*vK.x*soft; if(a<.004) discard;
  vec2 q=vec2(vQ.x*vR.x-vQ.y*vR.y,vQ.x*vR.y+vQ.y*vR.x); if(vK.y>2.5&&vK.y<3.5) q=vQ; float li=clamp(.5+.55*dot(q,uLv.xy)+(n-.5)*.6+.25*max(-uLv.z,0.),0.,1.4); vec3 c=uAmbP+uSunP*li; if(vK.y>2.5&&vK.y<3.5) c=vec3(.66,.69,.78)+vec3(1.,.84,.64)*li; o=vec4(c*a,a); }`;
export var nR = (i) => new THREE.Color(i),
  Wn = "#c4523a",
  Qe = "#f1ede4",
  Rs = "#cdc6ba",
  Pr = "#a49c90",
  Ro = "#57514a",
  hh = "#c99a66",
  B5 = "#a3a98f",
  O5 = "#8b9279",
  za = class {
  declare a: any;
  declare m: any;
  declare st: any;
    constructor() {
      ((this.a = []), (this.m = new THREE.Matrix4()), (this.st = [new THREE.Matrix4()]));
    }
    push(t = 0, e = 0, n = 0, o = 0, s = 1, a = 0, r = 0) {
      let l = new THREE.Matrix4().compose(
        new THREE.Vector3(t, e, n),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(a, o, r, "YXZ")),
        new THREE.Vector3(s, s, s),
      );
      return (this.st.push(this.st.at(-1).clone().multiply(l)), this);
    }
    pop() {
      return (this.st.pop(), this);
    }
    add(t, e, n = 0, o = 0, s = 0, a = 0, r = 0, l = 0) {
      t.index && (t = t.toNonIndexed());
      let c = new THREE.Matrix4().compose(
        new THREE.Vector3(n, o, s),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(a, r, l)),
        new THREE.Vector3(1, 1, 1),
      );
      t.applyMatrix4(this.st.at(-1).clone().multiply(c));
      for (let d of Object.keys(t.attributes)) d !== "position" && d !== "normal" && t.deleteAttribute(d);
      let u = nR(e),
        f = t.attributes.position.count,
        h = new Float32Array(f * 3);
      for (let d = 0; d < f; d++) ((h[d * 3] = u.r), (h[d * 3 + 1] = u.g), (h[d * 3 + 2] = u.b));
      return (t.setAttribute("col", new THREE.BufferAttribute(h, 3)), this.a.push(t), this);
    }
    box(t, e, n, o, s = 0, a = 0, r = 0, l = 0, c = 0, u = 0) {
      return this.add(new THREE.BoxGeometry(t, e, n), o, s, a, r, l, c, u);
    }
    cyl(t, e, n, o, s = 0, a = 0, r = 0, l = 0, c = 0, u = 0, f = 20) {
      return this.add(new THREE.CylinderGeometry(t, e, n, f), o, s, a, r, l, c, u);
    }
    tube(t, e, n, o = 60, s = !1) {
      return this.add(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            t.map((a) => new THREE.Vector3(...a)),
            s,
          ),
          o,
          e,
          8,
          s,
        ),
        n,
      );
    }
    done() {
      return Qf(this.a, !1);
    }
  };
export function iR(i) {
  (i.cyl(0.0037, 0.0037, 0.135, Wn, 0.0675, 0.0034, 0, 0, 0, Math.PI / 2, 6),
    i.cyl(0.0038, 0.0038, 0.01, "#c8b98f", 0.14, 0.0034, 0, 0, 0, Math.PI / 2),
    i.cyl(0.0036, 0.0036, 0.012, "#e6a79a", 0.15, 0.0034, 0, 0, 0, Math.PI / 2),
    i.cyl(0.0037, 0.0012, 0.016, "#dcb88a", -0.008, 0.0034, 0, 0, 0, -Math.PI / 2, 12),
    i.cyl(0.0012, 1e-4, 0.0055, "#3a3633", -0.0187, 0.0034, 0, 0, 0, -Math.PI / 2, 10));
}
export function oR(i, t) {
  let e = new THREE.BufferGeometry(),
    n = [],
    o = [],
    s = 150,
    a = 0.62 + t() * 0.42;
  for (let l = 0; l <= s; l++) {
    let c = l / s,
      u = c * a * 6.283,
      f = 0.0016 + 0.001 * c,
      h = 0.001 + 6e-4 * c,
      d = 1 + 0.045 * Math.abs(Math.sin(u * 4));
    if (
      (n.push(
        Math.cos(u) * f,
        h,
        Math.sin(u) * f,
        Math.cos(u) * f * 3.3 * d,
        h + 0.003 * d,
        Math.sin(u) * f * 3.3 * d,
        Math.cos(u) * f * 3.48 * d,
        h + 0.0033 * d,
        Math.sin(u) * f * 3.48 * d,
      ),
      l < s)
    ) {
      let p = l * 3;
      o.push(p, p + 1, p + 3, p + 3, p + 1, p + 4);
    }
  }
  let r = [];
  for (let l = 0; l < s; l++) {
    let c = l * 3;
    r.push(c + 1, c + 2, c + 4, c + 4, c + 2, c + 5);
  }
  for (let [l, c] of [
    [o, "#e6c597"],
    [r, Wn],
  ] as const) {
    let u = new THREE.BufferGeometry();
    (u.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)),
      u.setIndex(l),
      u.computeVertexNormals(),
      i.add(u, c));
  }
}
