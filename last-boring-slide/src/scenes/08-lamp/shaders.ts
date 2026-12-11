/**
 * [INPUT]: 依赖 engine/gfx 的 Bn GLSL 片段。
 * [OUTPUT]: 提供体积光追、时域重建与地面/天空着色器源。
 * [POS]: 08-lamp 的着色器数据层；pointCloud 与 world 共同消费。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Bn } from "../../engine/gfx";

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
`;

export { pR, mR, vR };
