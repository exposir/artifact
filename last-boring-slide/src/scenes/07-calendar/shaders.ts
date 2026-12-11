/**
 * [INPUT]: 依赖 07-calendar/model 的曲面常量与插值尺寸。
 * [OUTPUT]: 提供日历纸张、书脊、阴影和像素绘制的 GLSL 源。
 * [POS]: 07-calendar 的着色器数据层；index 组合这些源。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Fa, os, wc, to } from "./model";

var $5 = [0, 2, 4, 6, 8, 11, 13, 15, 17, 19, 22, 24],
  zi = (i) => {
    let t = String(i);
    return /[.e]/.test(t) ? t : t + ".";
  },
  Q5 = `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
uniform sampler2D uLut; uniform float uQ,uOm,uRa,uZ,uFish,uLam,uTime,uShud,uPuff,uBreath; uniform vec4 uM,uH; uniform vec2 uTr,uAn,uHead;
`,
  hR = `
vec2 rl(float T){ float x=clamp(T-(${zi(wc)}),0.,${zi(os)}-1.001); float i=floor(x),t=x-i; vec2 a=texelFetch(uLut,ivec2(int(i),0),0).rg,b=texelFetch(uLut,ivec2(int(i)+1,0),0).rg; float t2=t*t,t3=t2*t;
 return vec2(a.x*(2.*t3-3.*t2+1.)+a.y*(t3-2.*t2+t)+b.x*(-2.*t3+3.*t2)+b.y*(t3-t2), mix(a.y,b.y,t)); }
float fz(float a,float h,float m,out float e){ float v=abs(a); e=1.-1./(1.+max(v-.5,0.)*uQ); return v<=.5?a*2.*h:sign(a)*(h+m*e); }
vec3 base(vec2 p,out float S){
 float T=14.*p.x+p.y-${zi(4)}; vec2 r=rl(T); float ph=uOm*((p.y-uAn.y)*${zi(0.53)}-${zi(Fa)}*(p.x-uAn.x)*${zi(0.6533)}); float R=r.x+uRa,s=sin(ph*.5);
 vec2 q=vec2(r.x-2.*R*s*s,R*sin(ph)); vec2 w=vec2(dot(uM.xy,q),dot(uM.zw,q))+uTr; w.y=-w.y; S=r.y*${zi(14 / 0.6533)}*uZ; float rw=R*uZ, l2=uLam*uLam;
 float cr=uLam*(1.-smoothstep(.12,.75,S)); float z=l2*(.22*exp(-rw/1.1)+.95*smoothstep(2.2,13.,rw))+cr*(.10*sin(p.y*2.1+p.x*.7+uTime*.35)+.07*sin(p.x*3.3-p.y*.9-uTime*.5)+.05);
 float hang=clamp((p.y+1.06)/15.9,0.,1.), flat1=1.-uLam*.8, cx=smoothstep(.3,1.,abs(p.x-13.2)/14.7);
 z+=flat1*(.06+.8*cx*cx*hang*hang*(p.x>13.2?1.:.55)+.1*sin(p.x*.21+.4)*hang + .05*hang*sin(p.x*.55-uTime*1.15+p.y*.18)+.03*hang*sin(p.x*1.1+uTime*1.7+p.y*.4));
 z+=uLam*(1.-uFish)*.07*min(S,3.)*sin(T*.055-uTime*1.5)*smoothstep(.1,.6,S);
 z+=uShud*hang*(.36+.24*sin(p.x*.75-uTime*31.)+.18*sin(p.y*.8+uTime*24.));
 vec3 P=vec3(w,z); P.z=mix(P.z,min(P.z,uHead.y),smoothstep(uHead.x-1.5,uHead.x+.1,P.y));
 if(uFish>0.){ float ea,eb; vec3 fp; fp.x=fz(p.x-${zi(to.x)}-.5,uH.x,uH.z,ea); fp.y=-fz(p.y-${zi(to.y)}-.5,uH.y,uH.w,eb); fp.x-=sign(p.x-13.5)*uH.z*ea*.62*eb*eb; fp.y+=sign(p.y-3.5)*uH.w*eb*.62*ea*ea; fp.z=-1.15*max(ea,eb)-.5*min(ea,eb)+.10*sin(p.x*2.4+p.y*.6-uTime*1.1)*ea+.10*sin(p.y*2.6-p.x*.5+uTime*.9)*eb; P=mix(P,fp,uFish); }
 return P; }
float pil(vec2 f){ vec2 a=2.*f-1.; float w=(1.-a.x*a.x)*(1.-a.y*a.y); w=max(w,0.); return mix((pow(w+.03,.6)-.12198)/(1.0179-.12198),w,uFish*.8); }
`,
  Vv =
    Q5 +
    hR +
    `
in vec2 position; uniform mat4 projectionMatrix,modelViewMatrix; out vec2 vP; out vec3 vW,vN0,vT1,vT2; out float vA;
void main(){ vec2 p=position; float S,s1; float e=.02; vec3 P=base(p,S); vec3 a=(base(p+vec2(e,0.),s1)-P)/e, b=(base(p+vec2(0.,e),s1)-P)/e; vec3 n=normalize(cross(b,a)); if(n.z<0.) n=-n;
 float m=min(length(a),length(b)); float T=14.*p.x+p.y; float A=uPuff*mix(smoothstep(1.02,4.2,S),1.,uFish)*min(m,9.)*(1.+uBreath*sin(uTime*1.7-T*.07)); A=min(A,mix(1.3,2.9,uFish));
 vec2 f=fract(p); float hh=(p.x>=0.&&p.x<27.&&p.y>=0.&&p.y<14.)?pil(f)*A:0.; P+=n*hh*(1.-(1.-uFish)*smoothstep(uHead.x-1.2,uHead.x+.1,P.y)); vP=p; vW=P; vN0=n; vT1=a; vT2=b; vA=A; gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.); }`,
  Gv = "precision highp float; out vec4 o; void main(){ o=vec4(1.); }",
  qv = `
uniform sampler2DShadow uSh; uniform mat4 uLVP; uniform vec3 uL; uniform sampler2D uPaper; uniform float uPx,uGobo,uSlide;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(vec3 w,float soft){ vec4 c=uLVP*vec4(w,1.); vec3 s=c.xyz*.5+.5; if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))) return 1.; float a=ign(gl_FragCoord.xy)*6.283,r=0.; for(int i=0;i<6;i++){ float f=(float(i)+.5)/6.; float t=a+float(i)*2.39996; vec2 d=vec2(cos(t),sin(t))*sqrt(f)*soft; r+=texture(uSh,vec3(s.xy+d*vec2(1.,1.4),s.z-.0016)); } return r*.1666667; }
float gobo(vec3 w){ vec2 q=w.xy-uL.xy/uL.z*w.z; q=vec2(q.x*.96+q.y*.42,q.y*.9-q.x*.30); q+=vec2(.5*sin(uTime*.13),.35*sin(uTime*.17+1.))+uSlide*vec2(.26,.07)*uTime; float a=1.; float bx=abs(fract(q.x/8.4+.22)-.5)*8.4, by=abs(fract(q.y/6.2+.1)-.5)*6.2; a*=smoothstep(.13,.36,bx)*smoothstep(.13,.36,by); return mix(1.,a,uGobo); }
vec4 fibre(vec2 uv,float lod){ float o0=floor(lod),k=lod-o0; float s=.2; return mix(texture(uPaper,uv*s*exp2(o0)),texture(uPaper,uv*s*exp2(o0+1.)),k); }
vec3 paperLight(vec3 alb,vec3 N,vec3 w,float ao,float sh){ float ndl=max(dot(N,uL),0.)/mix(uL.z,.63,uSlide); float nd=mix(ndl,ndl*.55+.45*max(dot(N,uL)*.6+.4,0.)/(uL.z*.6+.4),.8); vec3 key=mix(vec3(1.0,.972,.925)*.80,vec3(1.06,.985,.87)*.80,uSlide),sky=mix(vec3(.90,.955,1.04)*.31,vec3(.99,.965,.935)*.36,uSlide); vec3 c=alb*(key*nd*sh*gobo(w)+sky*ao*(1.+.25*N.y)+vec3(.085,.07,.055)*ao); return c/(1.+max(c-.72,0.)*.45); }
`,
  tb =
    Q5 +
    qv +
    `
in vec2 vP; in vec3 vW,vN0,vT1,vT2; in float vA; out vec4 o;
uniform sampler2D uAtlas,uDays; uniform float uMw[12]; uniform float uYw,uDs,uNight,uRow,uInner,uYear,uEdge; uniform vec4 uClr; uniform float uClrA; uniform vec2 uRes;
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float pil(vec2 f){ vec2 a=2.*f-1.; float w=(1.-a.x*a.x)*(1.-a.y*a.y); w=max(w,0.); return mix((pow(w+.03,.6)-.12198)/(1.0179-.12198),w,uFish*.8); }
vec4 day(ivec2 c){ if(c.x<0||c.y<0||c.x>26||c.y>13) return vec4(0.,0.,0.,0.); return floor(texelFetch(uDays,c,0)*255.+.5); }
float ln(float d,float g,float w){ float wp=w/g,lw=max(wp,1.); return clamp(lw*.5+.5-d/g,0.,1.)*min(1.,max(wp,.16)/lw); }
vec2 gA,gB; // d(atlas-independent local)/dx,dy helpers
// label at atlas px origin a0 (size a1); q = position in cap-heights from the label's top left cap corner
float label(vec2 q,vec2 a0,vec2 a1,vec2 cap0,float capPx,float capScreen,vec2 dqx,vec2 dqy,float fat){ vec2 l=cap0+q*capPx; if(any(lessThan(l,vec2(1.)))||any(greaterThan(l,a1-1.))) return 0.; vec2 sz=vec2(2048.,1344.); float sd=textureGrad(uAtlas,(a0+l)/sz,dqx*capPx/sz,dqy*capPx/sz).r; return clamp((sd+fat)*capScreen/capPx+.5,0.,1.); }
float numl(int n,vec2 q,float cs,vec2 dqx,vec2 dqy,float fat){ return label(q,vec2(float(n%8)*256.,float(n/8)*160.),vec2(256.,160.),vec2(24.,15.),113.,cs,dqx,dqy,fat); }
void main(){
 vec2 p=vP; vec2 dx=dFdx(p),dy=dFdy(p); float pxu=uPx*gl_FragCoord.w; float l1=length(vT1),l2=length(vT2); vec2 cpx=vec2(l1,l2)*pxu; vec2 g=1./max(cpx,vec2(.5)); float asp=l1/l2;
 bool ing=p.x>=0.&&p.x<27.&&p.y>=0.&&p.y<14.; ivec2 id=ivec2(floor(p)); vec2 f=p-floor(p); vec4 D=day(id); bool isDay=D.a>1.; bool jul=id==ivec2(${to.x},${to.y});
 float lod=log2(max(l2/${zi(0.53)},.06)); vec4 fb=fibre(p*vec2(${zi(0.6533)},${zi(0.53)})*vec2(1.,1.)+3.7,lod);
 float fz=(fb.r-.5); float clr=1.; { vec2 d=max(uClr.xy-gl_FragCoord.xy,gl_FragCoord.xy-uClr.zw); clr-=uClrA*(1.-smoothstep(0.,uEdge,length(max(d,0.)))); }
 float K=0.,Rd=0.; float inner=jul?uInner:1.; float big=cpx.y, bd=big*uDs;
 if(ing){
  vec2 mm=min(vec2(1.23,1.),1.23*min(cpx.x,cpx.y)/cpx); float dk=0.,hv=0.,mw=mix(mix(.045,.032,smoothstep(80.,340.,bd)),.008,smoothstep(340.,900.,bd)); // rules
  { float k=floor(p.x+.5); ivec2 a=ivec2(int(k)-1,id.y); vec4 A=day(a),B=day(a+ivec2(1,0)); float d=abs(p.x-k); if(A.a+B.a>1.){ bool m=A.a<1.||B.a<1.||A.g!=B.g; float l=ln(d,g.x,m?mw*mm.x:.011); if(m) hv=max(hv,l); else dk=max(dk,l*.62); } }
  { float k=floor(p.y+.5); ivec2 a=ivec2(id.x,int(k)-1); vec4 A=day(a),B=day(a+ivec2(0,1)); float d=abs(p.y-k); if(A.a+B.a>1.){ bool m=A.a<1.||B.a<1.||A.g!=B.g; float l=ln(d,g.y,m?mw*mm.y:.0135); if(m) hv=max(hv,l); else dk=max(dk,l*.62); } }
  K=max(dk,hv);
  if(isDay){
   bool sun=D.b>5.5; int n=int(D.r); float t=smoothstep(40.,340.,bd); float t2=smoothstep(340.,820.,bd); float cap=mix(mix(mix(.56,.36,smoothstep(14.,44.,bd)),.25,t),.125,t2); float pad=mix(mix(.14,.10,t),.045,t2);
   vec2 q=(f*vec2(asp,1.)-vec2(pad))/cap; vec2 s=vec2(asp,1.)/cap; float a=numl(n,q,cap*big,dx*s,dy*s,mix(2.,-.3,smoothstep(8.,40.,big)))*inner; 
   if(sun) Rd=max(Rd,a); else K=max(K,a);
   if(n==1){ int m=int(D.g); float c2=mix(mix(min(.2,.80*asp*77./(uMw[m]-40.)),.085,t),.034,t2); vec2 ql=f*vec2(asp,1.); vec2 at=mix(vec2(pad,1.-pad-c2),vec2(pad+cap*.78,pad),t); vec2 s2=vec2(asp,1.)/c2; float w=label((ql-at)/c2,vec2(float(m%3)*682.,640.+float(m/3)*128.),vec2(uMw[m],128.),vec2(20.,19.),77.,c2*big,dx*s2,dy*s2,.5)*inner; if(sun) Rd=max(Rd,w); else K=max(K,w); }
   // hours, then minutes, printed finer inside
   float hp=bd/4., hpx=big/4.; float hk=smoothstep(34.,78.,hp)*inner;
   if(hk>.001){ vec2 hn=vec2(6.,4.); vec2 h=f*hn; vec2 hi=floor(h),hf=h-hi; vec2 gh=g*hn; float e=0.; vec2 ed=min(f,1.-f); float in1=smoothstep(0.,.5,min(ed.x*6.,ed.y*4.)); float qr=(jul&&hi.y>1.5&&hi.y<2.5)?1.-uRow:1.; float lh=max(ln(abs(h.x-floor(h.x+.5)),gh.x,.010)*qr,ln(abs(h.y-floor(h.y+.5)),gh.y,.012)); e=max(e,lh*.55);
    int hr=int(hi.y)*6+int(hi.x); float ha=asp*4./6.; float hc=mix(.16,.085,smoothstep(80.,230.,hp)); vec2 sh=hn*vec2(ha,1.)/hc; vec2 hq=(hf*vec2(ha,1.)-vec2(.08,.08))/hc; float skip=qr*((hi.y<.5&&hi.x<1.5)?0.:1.)*((n==1&&hi.y<1.5&&hi.x<2.5)?t2:1.); e=max(e,skip*.8*numl(hr,hq,hc*hpx,dx*sh,dy*sh,.4)*smoothstep(50.,90.,hp));
    float mp=hp/6.; float mk=smoothstep(7.,16.,mp); float yk=0.;
    float cyS=1.,cyI=0.; // whole years printed in an hour, then in every hour, reprinting themselves at other scales for ever
    if(jul&&uYear>0.){ bool first=hi==vec2(4.,1.); float dl=first?0.:.9+5.2*fract(hash12(hi+3.1)+hash12(hi.yx+8.)*.35); float th=(uYear-dl)/(6.5+2.5*hash12(hi+4.)); if(th>0.){ float i=floor(th),fr=th-i; float fx=(hf.x-.03)/.94; float front=smoothstep(0.,.42,fr)*1.02; bool nw=fx<front; float ci=nw?i:i-1.; yk=ci<0.?0.:1.; float hh=hash12(hi*3.7+ci*5.3); cyS=first&&ci<.5?1.:(hh<.24?.5:hh<.62?1.:hh<.92?2.:3.); cyI=ci; float ed2=(front-fx)*big*asp/6.; if(fr<.42&&ed2>0.) e=max(e,.6*smoothstep(3.,0.,ed2)*step(.17,hf.y)*step(hf.y,.95)*qr*step(.5,hi.x+hi.y)); } }
    if(mk>.001&&yk<.999){ vec2 m=hf*vec2(10.,6.); vec2 gm=gh*vec2(10.,6.); float lm=max(ln(abs(m.x-floor(m.x+.5)),gm.x,.02),ln(abs(m.y-floor(m.y+.5)),gm.y,.03)); vec2 fi=step(vec2(.6),m)*step(m,vec2(9.4,5.4)); float tick=lm; e=max(e,tick*.3*mk*(1.-yk)*qr); }
    yk*=qr; if(hi.y<.5&&hi.x<.5) yk=0.; if(yk>.001){ vec2 u=(hf-vec2(.05,.20))/vec2(.90,.74); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float tl=max(cyS,1.); vec2 ti=floor(u*tl); u=(fract(u*tl)-.5)*(tl>1.?1.07:1.)+.5; vec2 sz=vec2(27.,14.)*min(cyS,1.); vec2 hs=hi+ti*7.+cyI*3.; float dir=hash12(hs+1.)<.5?1.:-1.; vec2 c=u*sz; float kb=1.25+1.15*sin(uTime*.55+hash12(hs+2.)*6.283); float ux=dir>0.?u.x:1.-u.x; float ek=exp(kb)-1.; float xw=log(1.+ux*ek)/kb, xs=ek/(kb*(1.+ux*ek)); c.x=sz.x*(dir>0.?xw:1.-xw); c.x+=-dir*uTime*(.45+.5*hash12(hs))*(cyS<1.?.6:1.)+hash12(hs+9.)*27.; if(cyS<1.) c.y+=hash12(hs+6.)<.5?0.:7.; vec2 cm=vec2(mod(c.x,27.),c.y); ivec2 ci=ivec2(floor(cm)); vec4 d2=day(ci); vec2 cf=fract(cm); bool inT=u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.; vec2 gc=gh/vec2(.90,.74)*sz*tl*vec2(xs,1.); 
       float w=1.; if(d2.a>1.&&inT){ float mono=max(ln(abs(cf.x-.5)*-1.+.5,gc.x,.05),ln(.5-abs(cf.y-.5),gc.y,.05)); float ca=ha/(27./14.)*(.90/.74)/xs; vec2 sg=hn/vec2(.90,.74)*sz*tl*vec2(xs*ca,1.)/.36; float cp=hpx*.74/(sz.y*tl); float nn=numl(int(d2.r),(cf*vec2(ca,1.)-vec2(.09,.30))/.36,cp*.36,dx*sg,dy*sg,4.); float bl=mix(.34,smoothstep(0.,max(gc.x,.02),cf.x-.12)*smoothstep(0.,max(gc.x,.02),.70-cf.x)*smoothstep(0.,max(gc.y,.02),cf.y-.24)*smoothstep(0.,max(gc.y,.02),.74-cf.y)*.8,smoothstep(1.4,3.2,min(cp,1./gc.x))); nn=mix(bl,nn,smoothstep(6.,10.,cp)); e=max(e,mono*.42*smoothstep(3.,8.,cp)); if(d2.b>5.5) Rd=max(Rd,nn*hk); else e=max(e,nn*.98*w); } }
       }
    K=max(K,e*hk*mix(1.,clr,.85)); }
   // alternate months carry a light tint of black
   
  }
 } else {
  float c=.30; float nt=0.; vec2 s=vec2(asp,1.)/c;
  if(p.y<0.&&p.x>-.2){ ${$5.map(
    (i, t) =>
      `if(p.x>=${zi(i)}&&p.x<${zi(i)}+3.){ int m=${t}; vec2 q=(vec2((p.x-${zi(i)}-.04)*asp,p.y+.46))/c; nt=max(nt,label(q,vec2(float(m%3)*682.,640.+float(m/3)*128.),vec2(uMw[m],128.),vec2(20.,19.),77.,c*big,dx*s,dy*s,.4)); }`,
  ).join(`
`)} K=max(K,nt); }
  if(p.x<0.&&p.x>-.75&&p.y>=0.&&p.y<14.){ int r=id.y%7; int w=r==0?0:r==1?1:r==2?2:r==3?1:r==4?3:4; float cc=.27; vec2 sw=vec2(asp,1.)/cc; vec2 q=vec2((p.x+.42)*asp,f.y-.365)/cc; float a=label(q,vec2(float(w)*192.,1152.),vec2(192.,192.),vec2(96.,37.),113.,cc*big,dx*sw,dy*sw,.4); if(r==6) Rd=max(Rd,a); else K=max(K,a); }
  // register marks and the control strip of a printed sheet
  vec2 gg=g; for(int i=0;i<2;i++){ vec2 c0=vec2(i==0?-.98:27.4,i==0?14.45:7.); vec2 d=(p-c0)*vec2(asp,1.); float R=length(d); float gy=g.y; float x=max(max(ln(abs(R-.16),gy,.022),ln(abs(d.x),gy,.018)*step(abs(d.y),.3)),ln(abs(d.y),gy,.018)*step(abs(d.x),.3)); K=max(K,x); vec2 dr=d-vec2(.018,.012); Rd=max(Rd,ln(abs(length(dr)-.16),gy,.022)*.9); }
  if(p.y>14.36&&p.y<14.62&&p.x>9.&&p.x<18.){ float i=floor((p.x-9.)/.5); float fx=fract((p.x-9.)/.5); float v=i<9.?(i+1.)/9.:1.-(i-9.)/9.; float dot1=step(length((fract(p*vec2(14.*asp,14.)*mat2(.7,.7,-.7,.7))-.5)),sqrt(v)*.62); if(fx<.94){ if(i<9.) K=max(K,mix(dot1,v,.5)*.95); else Rd=max(Rd,mix(dot1,v,.5)*.95); } }
 }
 // --- the day's bulge
 vec3 t1=vT1/l1,t2=vT2/l2; vec3 N=vN0; float ao=1.; float edge=1.; vec2 ed=min(f,1.-f);
 float puffN=ing?clamp(vA/max(min(l1,l2),1e-3)*8.,0.,1.):0.;
 if(ing){ vec2 c=2.*f-1.; vec2 c1=1.-c*c; float w=max(c1.x*c1.y,0.); float dP=mix(.6*pow(w+.03,-.4)*1.1162,1.,uFish*.8); vec2 dh=dP*(-4.*c)*c1.yx;
  // seams pucker like a quilt pulled tight
  float px1=sin(f.x*46.+hash12(floor(p)+vec2(0.,floor(f.y+.5)))*40.+uTime*.35)*exp(-ed.y*13.), px2=sin(f.y*38.+hash12(floor(p)*1.7+vec2(floor(f.x+.5),0.))*40.-uTime*.3)*exp(-ed.x*13.); dh+=vec2(px1*smoothstep(0.,.12,ed.x),px2*smoothstep(0.,.12,ed.y))*1.25;
  dh+=vec2(sin(p.x*9.+p.y*6.+uTime*.4+sin(p.y*5.)*1.7),sin(p.y*10.-p.x*5.-uTime*.35+sin(p.x*6.)*1.6))*.16; 
  N=normalize(N-t1*dh.x*vA/l1-t2*dh.y*vA/l2); float m=ed.x*asp*ed.y/(ed.x*asp+ed.y+1e-4)*1.25; ao=mix(1.,mix(mix(.42,.72,uFish),1.,smoothstep(0.,.2,m))*.86+.14,puffN); }
 N=normalize(N+(t1*(fb.g-.5)+t2*(fb.b-.5))*.42);
 // perforations: rows of pin holes that open into slits as the sheet is pulled
 float gap=0.,lip=0.;
 if(ing&&isDay){ float st=smoothstep(130.,380.,bd)*(1.-.75*uFish); if(st>.001){ for(int i=0;i<2;i++){ float al=i==0?f.y:f.x; float dd=i==0?ed.x*asp:ed.y; float sd=i==0?step(.5,f.x):step(.5,f.y); vec2 key=floor(p)+(i==0?vec2(sd,0.):vec2(0.,sd)); float h=hash12(key*vec2(1.3,2.1)+float(i)*17.); float len=.25+.6*h; float c=.5+(hash12(key+5.)-.5)*.35; float s=clamp(1.-abs(al-c)/(len*.5),0.,1.); float wob=dd<.03?(vn(vec2(al*46.,h*90.))-.5)+.6*(vn(vec2(al*140.,h*40.))-.5):0.; float wd=st*h*.017*pow(s,.6)*(1.+.25*sin(uTime*.9+h*20.)); if(h>.35&&dd<.03){ float x=dd-wd-wob*.006*step(.001,s)*st; float aa=g.y; gap=max(gap,s>0.?smoothstep(aa,-aa,x):0.); lip=max(lip,s>0.?smoothstep(.016,.0,x)*st:0.); } } } }
 float sh=shadow(vW+vN0*.02,.0065);
 float inkN=.93+.14*fz; vec3 alb=vec3(.905,.895,.868)*(1.+.10*fz)*(.975+.05*fb.a);
 if(isDay&&mod(D.g,2.)>.5) alb*=mix(1.,.952,inner); if(isDay&&D.b>5.5) alb*=mix(vec3(1.),vec3(1.,.955,.935),inner);
 float kk=clamp(K*(1.+fz*.35),0.,1.)*inkN*mix(1.,clr,.97), rr=clamp(Rd*(1.+fz*.35),0.,1.)*inkN*mix(1.,clr,.97);
 alb*=mix(vec3(1.),vec3(.80,.045,.035),rr); alb*=mix(vec3(1.),vec3(.028,.028,.031),kk);
 alb=mix(alb,vec3(.93,.92,.9),lip*.6*(1.-gap));
 vec3 col=paperLight(alb,N,vW,ao,sh); col=mix(col,vec3(.012,.0105,.0095),gap*.96);
 if(uFish>0.){ vec2 a=abs(p-vec2(${zi(to.x)},${zi(to.y)})-.5); vec2 e=1.-1./(1.+max(a-.5,0.)*uQ); float q=max(e.x,e.y); col*=mix(vec3(1.),(jul?vec3(1.):mix(vec3(.93,.925,.915),vec3(.70,.69,.68),smoothstep(0.,.9,q))),uFish); if(jul){ float m=ed.x*asp*ed.y/(ed.x*asp+ed.y+1e-4)*1.35; col*=mix(1.,mix(.66,1.,smoothstep(-.01,.06,m)),uFish); } }
 col*=mix(vec3(1.),jul?vec3(.05,.07,.13):vec3(.16,.17,.2),uNight);
 o=vec4(max(col,0.),1.); }`,
  C0 = `
precision highp float; in vec3 position; uniform mat4 projectionMatrix,modelViewMatrix,modelMatrix; uniform float uTime,uShud,uLam; out vec2 vU; out vec3 vW; out vec3 vN0;
float zz(vec2 p){ float h=clamp((1.15-p.y)/2.5,0.,1.); return .02*sin(p.x*.5+uTime*.8)*h+.1*uShud*sin(p.x*1.1-uTime*28.)*h+.05*h*uLam*sin(p.x*.9+uTime*1.3); }
void main(){ vec3 p=position; float e=.02; float z=zz(p.xy); p.z+=z; vec3 n=normalize(vec3(-(zz(position.xy+vec2(e,0))-z)/e,-(zz(position.xy+vec2(0,e))-z)/e,1.)); vU=position.xy; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vN0=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  eb =
    "precision highp float; precision highp sampler2D; precision highp sampler2DShadow; uniform float uTime;" +
    qv +
    `
in vec2 vU; in vec3 vW,vN0; out vec4 o;
float ln(float d,float g,float w){ float wp=w/g,lw=max(wp,1.); return clamp(lw*.5+.5-d/g,0.,1.)*min(1.,wp/lw); }
void main(){ vec4 fb=fibre(vU+11.3,0.); float fz=fb.r-.5; float g=length(dFdy(vU))+1e-5; vec3 N=normalize(vN0+vec3((fb.gb-.5)*.42,0.)); vec3 alb=vec3(.905,.895,.868)*(1.+.10*fz)*(.975+.05*fb.a); float ao=1.;
 float K=0.,R=0.; for(int i=0;i<2;i++){ vec2 d=vU-vec2(i==0?-9.24:9.24,.83); float r=length(d); K=max(K,max(max(ln(abs(r-.085),g,.012),ln(abs(d.x),g,.010)*step(abs(d.y),.16)),ln(abs(d.y),g,.010)*step(abs(d.x),.16))); R=max(R,ln(abs(length(d-vec2(.010,-.007))-.085),g,.012)); }
 alb*=mix(vec3(1.),vec3(.80,.045,.035),R*.9); alb*=mix(vec3(1.),vec3(.028,.028,.031),K*.92);
 // red bookcloth spine
 float y=vU.y+1.06; float cl=smoothstep(-g,g,-y+.0); if(cl>0.){ vec2 w=vU*vec2(46.,46.); float weave=.5+.5*sin(w.x*6.2832)*sin(w.y*6.2832); vec3 rc=vec3(.035,.034,.035)*(.72+.4*weave+.35*fz); alb=mix(alb,rc,cl); float c=(vU.y+1.17)/.11; N=normalize(N+cl*vec3((weave-.5)*.25,c*.5,0.)); }
 float sp=0.; vec3 add=vec3(0.); for(int i=0;i<4;i++){ float x0=-6.9+4.6*float(i); vec2 d=vec2(vU.x-x0,vU.y+1.155); float q=length(vec2(max(abs(d.x)-.21,0.),d.y)); float m=smoothstep(.026+g,.026-g,q); vec2 ds=d-vec2(.02,-.03); float qs=length(vec2(max(abs(ds.x)-.21,0.),ds.y)); alb*=1.-.55*smoothstep(.06,.015,qs)*(1.-m); float ny=clamp(d.y/.026,-1.,1.); vec3 nm=normalize(vec3(d.x*.6,ny,sqrt(max(1.-ny*ny,.02)))); float sn=pow(max(dot(nm,normalize(uL+vec3(0,0,1))),0.),38.); alb=mix(alb,vec3(.33,.335,.34)*(.35+.65*nm.z),m); add+=m*sn*vec3(1.1,1.05,.95); N=mix(N,vec3(0,0,1),m); }
 float sh=shadow(vW+vec3(0,0,.03),.005); vec3 col=paperLight(alb,N,vW,ao,sh)+add*sh; o=vec4(col,1.); }`,
  nb =
    "precision highp float; precision highp sampler2D; precision highp sampler2DShadow; uniform float uTime,uNight;" +
    qv +
    `
in vec2 vU; in vec3 vW,vN0; out vec4 o; void main(){ vec4 a=texture(uPaper,vU*.31),b=texture(uPaper,vU*.093+.37); float f=(a.r-.5)*1.4+(b.r-.5); vec3 alb=vec3(.56,.030,.022)*(1.+f*.35)*(.86+.28*b.a); vec3 N=normalize(vec3((a.gb-.5)*.8+(b.gb-.5)*.6,1.)); float sh=shadow(vW,.010); o=vec4(paperLight(alb,N,vW,.9,sh)*mix(1.,.18,uNight),1.); }`;

export { zi, Q5, hR, Vv, Gv, qv, tb, C0, eb, nb };
