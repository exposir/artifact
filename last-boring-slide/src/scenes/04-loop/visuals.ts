/**
 * [INPUT]: 依赖 three；依赖 engine/math 的插值、缓动与随机函数；依赖 engine/fonts 的字体族。
 * [OUTPUT]: 提供螺旋画布着色器、海报数据契约与六边形几何构建器。
 * [POS]: 04-loop 的海报视觉层，向上支撑场景装配与动画。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

import * as THREE from "three";
import { Ct, Fn, K, bt } from "../../engine/math";
import { Ln } from "../../engine/fonts";

type PosterColor = "RED" | "BLU" | "YEL" | "MNT" | "PNK" | "ULT" | "BLK" | "PAP" | "ORG" | "GRN";

export interface LoopPoster {
  child: [number, number, number, number];
  mean: [number, number, number];
  bleed?: number;
  glsl: string;
  tag?: {
    c: [number, number];
    bg: PosterColor;
    fg: PosterColor;
  };
  penrose?: boolean;
}

export var m0 = `precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform float uT,uPx,uK,uV; uniform vec4 uChild; uniform vec3 uMean;
const float PI=3.14159265,TAU=6.28318531;
const vec3 RED=vec3(.937,.255,.161),BLU=vec3(.09,.58,.87),YEL=vec3(1.,.765,.07),MNT=vec3(.58,.86,.74),PNK=vec3(.975,.725,.655),ULT=vec3(.16,.175,.64),BLK=vec3(.085,.078,.07),PAP=vec3(.957,.937,.885),ORG=vec3(1.,.49,.13),GRN=vec3(.05,.47,.36);
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float bx(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float sg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
float fil(float d){return clamp(.5-d/uPx,0.,1.);}
float fiw(float d){return clamp(.5-d/max(fwidth(d),1e-5),0.,1.);}
void ink(inout vec3 c,vec3 k,float d){c=mix(c,k,fil(d));}
void over(inout vec3 c,vec3 k,float d){c*=mix(vec3(1.),k,fil(d));}
float io(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
// half disc facing angle a
float half_(vec2 p,float r,float a){p=rot(-a)*p;return max(length(p)-r,-p.x);}
float pie(vec2 p,float r,float a,float w){p=rot(-a)*p;p.y=abs(p.y);vec2 n=vec2(-sin(w),cos(w));return max(length(p)-r,dot(p,n));}
vec2 toChild(vec2 p){return rot(-uChild.w)*(p-uChild.xy)/uChild.z;}
float childD(vec2 p){return bx(rot(-uChild.w)*(p-uChild.xy),vec2(16,9)*uChild.z);}
// the next sheet lies here: hard offset shadow and a paper margin
void bed(inout vec3 c,vec2 p,vec3 sh,float off){ink(c,sh,childD(p-vec2(off,-off))-.16);ink(c,PAP,childD(p)-.16);}
vec3 tooth(vec3 c,vec2 p){float l=log2(uPx*1.7),i=floor(l),f=l-i,s=exp2(-i);float n=mix(vn(p*s),vn(p*s*.5),f)-.5;float m=vn(p*1.3+7.)-.5;return c*(1.+n*.035+m*.02);}
`,
  jy =
    "void main(){vec3 c=poster(vP);c=tooth(c,vP);c=mix(c,uMean,smoothstep(.5,1.7,uPx));o=vec4(clamp(c,0.,1.),1.);}";
export var Pa: LoopPoster[] = [
    {
      child: [9.4, -3.62, 0.27, 0],
      mean: [0.86, 0.55, 0.1],
      bleed: 2.6,
      glsl: `
vec3 poster(vec2 p){ vec3 c=YEL; float S=6.8,y0=-6.2,x0=-12.1; float wob=(vn(p*1.1)-.5)*.16+(vn(p*5.)-.5)*.05;
 for(int i=0;i<3;i++){ vec2 q=p-vec2(x0+float(i)*S,y0+S*.5); ink(c,vec3(1.,.69,.03),bx(q,vec2(S*.5-.1))+wob*.6); }
 float u=mod(uT/1.55,4.),fw=step(u,2.),st=fw>.5?u:4.-u,i=min(floor(st),1.),g=fw>.5?st-i:1.-(st-i);
 float x=clamp((g-.12)/.6,0.,1.),e=x*x*(2.2-1.2*x); float b=g>.72?(g-.72)/.28:0.; e-=sin(b*PI*2.)*exp(-b*4.)*.045*step(.001,b); float ang=(fw>.5?e:1.-e)*PI*.5;
 vec2 piv=vec2(x0+(i+.5)*S,y0); vec2 q=rot(ang)*(p-piv)+vec2(S*.5,-S*.5);
 bed(c,p,ORG,.0);
 float sw=(vn(q*1.2+3.)-.5)*.14+(vn(q*6.)-.5)*.05; float d=bx(q,vec2(S*.5))+sw; float sh=max(bx(rot(ang)*(p-piv-vec2(.5,-.0))+vec2(S*.5,-S*.5),vec2(S*.5)),y0-p.y);
 ink(c,RED,d); float st2=vn(q*vec2(.55,7.)+vec2(0.,9.)); ink(c,vec3(.98,.42,.16),max(d+.25,(.83-st2)*.35)); ink(c,vec3(.8,.17,.1),max(d+.1,(.2-(1.-st2))*.0+ (st2-.14)*.35));
 ink(c,BLK,p.y-y0+(vn(p*vec2(.8,1.)+20.)-.5)*.14);
 return c; }`,
    },
    {
      child: [11.05, -4.45, 0.25, 0],
      mean: [0.6, 0.5, 0.62],
      glsl: `
vec3 poster(vec2 p){ vec3 c=PNK; vec2 F=vec2(-1.2,-7.7); float R=10.5,bl=TAU/100.;
 { vec2 q=p-F; float a=atan(q.x,q.y)+uT*.05; float seg=abs(fract(a*50./PI)-.5)*2.; ink(c,ULT,max(abs(length(q)-R)-.05,(seg-.5)*R*.06)); }
 // dealt sheets behind the next one
 vec2 cr=uChild.xy+vec2(16.,-9.)*uChild.z;
 for(int i=5;i>=1;i--){ float fi=float(i); float a=fi*(.2+.06*sin(uT*.9+fi*.45)); vec2 q=rot(a)*(p-cr); vec3 k=i==1?RED:i==2?YEL:i==3?BLU:i==4?PAP:RED; ink(c,k,bx(q+vec2(16.,-9.)*uChild.z,vec2(16,9)*uChild.z)); }
 bed(c,p,ULT,.22);
 // the fan
 vec2 q=p-F; float r=length(q),a=atan(q.x,q.y); float op=max(uK,.035),bw=bl*op,a0=-13.*bl; float idx=floor((a-a0)/bw); float end=(a-a0-26.*bw)*r, beg=(a0-a)*r; float wv=sin(idx*.55-uT*1.6);
 float rr=R+.13*wv*smoothstep(0.,.4,uK); float body=max(max(beg,end),r-rr); vec3 k=mod(idx,2.)<.5?ULT:vec3(.2,.27,.8); ink(c,k,body);
 float ed=(abs(fract((a-a0)/bw)-.5)-.5)*-1.*bw*r; ink(c,PNK,max(max(body,.035-0.*r),(ed-.028)));
 ink(c,YEL,max(body+.0,max(R-.62-r+.12*wv,r-rr+.3)));
 ink(c,RED,r-1.55); ink(c,PAP,half_(q,1.05,uT*.8)); ink(c,ULT,r-.34);
 // the sliver
 vec2 G=vec2(-13.6,-7.7); vec2 s=p-G; float sa=abs(atan(s.x,s.y)),sr=length(s); ink(c,RED,max((sa-.0283)*sr,sr-R)); ink(c,RED,sr-.5); ink(c,PAP,half_(s,.3,-uT*.8));
 return c; }`,
    },
    {
      child: [11.2, -2.9, 0.25, 0],
      mean: [0.5, 0.62, 0.52],
      glsl: `
float gear(vec2 p,float R,float n,float h,float th){ float r=length(p),a=atan(p.y,p.x); float t=clamp(sin(n*(a-th))*1.9,-1.,1.)*h; return (r-R-t)*.62; }
vec3 poster(vec2 p){ vec3 c=MNT; vec2 B=vec2(-8.9,-5.6); float ph=.26; vec2 S=B+10.5*vec2(cos(ph),sin(ph)); float th=-uT*.55; float ts=ph+PI+2.*(ph-th)+PI;
 // conveyor of rollers
 for(int i=0;i<7;i++){ vec2 q=p-vec2(4.2+float(i)*1.95,-6.6); ink(c,BLK,length(q)-.78); ink(c,YEL,half_(q,.6,-uT*2.+float(i)*.7)); }
 ink(c,BLK,bx(p-vec2(11.,-5.62),vec2(8.,.09)));
 // rail
 ink(c,BLK,bx(p-vec2(4.4,S.y+.95),vec2(3.1,.07))); ink(c,BLK,bx(p-vec2(4.4,S.y-.95),vec2(3.1,.07)));
 bed(c,p,BLK,.26);
 vec2 g=p-B; float d=gear(g,7.,24.,.38,th); ink(c,BLK,d); vec2 gr=rot(-th)*g; float rr=length(g);
 ink(c,RED,rr-5.6); ink(c,PAP,max(half_(g,5.6,th),rr-5.6)); ink(c,BLK,abs(rr-4.1)-.06); { float a=atan(gr.y,gr.x); float s=TAU/8.; a=mod(a+s*.5,s)-s*.5; vec2 q=rr*vec2(cos(a),sin(a))-vec2(4.1,0.); ink(c,YEL,length(q)-.82); ink(c,BLK,length(q)-.3); } ink(c,ULT,rr-1.9); ink(c,PAP,rr-.5);
 vec2 m=p-S; float e=gear(m,3.5,12.,.38,ts); ink(c,ULT,e); float mr=length(m); ink(c,YEL,mr-2.75); ink(c,RED,half_(m,2.75,ts)); ink(c,PAP,mr-.9);
 vec2 C=S+2.15*vec2(cos(ts),sin(ts)); float L=3.55; vec2 H=vec2(C.x+sqrt(L*L-(C.y-S.y)*(C.y-S.y)),S.y); ink(c,YEL,bx(p-H-vec2(-.05,0.),vec2(.62,.86))); ink(c,BLK,bx(p-H-vec2(.55,0.),vec2(.1,1.5)));
 ink(c,BLK,sg(p,C,H)-.3); ink(c,PAP,sg(p,C,H)-.08); ink(c,RED,length(p-C)-.5); ink(c,BLK,length(p-C)-.2); ink(c,RED,length(p-H)-.4); ink(c,BLK,length(p-H)-.16);
 return c; }`,
    },
    {
      child: [2.4, 0.5, 0.36, 0.14],
      mean: [0.35, 0.6, 0.75],
      tag: { c: [1, 1], bg: "BLK", fg: "YEL" },
      glsl: `
vec2 pen(float i,out float r){ r=7.55+i*1.28; float t=uT*(.32+.11*h11(i*7.+2.))*(mod(i,2.)<.5?1.:-1.)+i*1.7; return vec2(cos(t),sin(t)); }
vec3 poster(vec2 p){ vec3 c=BLU; vec2 q=p-uChild.xy; float r=length(q); float i=floor((r-6.9)/1.28);
 if(i>=0.&&i<16.){ float rr; vec2 e=pen(i,rr); float dir=mod(i,2.)<.5?1.:-1.; float a=atan(q.y,q.x),ae=atan(e.y,e.x); float back=mod((ae-a)*dir,TAU); float len=2.2+2.6*h11(i*3.1+1.)+1.1*sin(uT*.5+i); vec3 k=mod(i,5.)<.5?PAP:mod(i,5.)<1.5?YEL:mod(i,5.)<2.5?ULT:mod(i,5.)<3.5?RED:PAP;
  float w=.46; float dd=max(abs(r-rr)-w,(back-len)*rr); ink(c,k,dd); float th=abs(r-rr); ink(c,BLK,max(th-.035,0.)); ink(c,k,max(th-w,(back-len)*rr)); vec2 f=q-e*rr; ink(c,BLK,length(f)-.56); ink(c,PAP,length(f)-.2); }
 bed(c,p,ULT,.3);
 float r4; vec2 e4=pen(2.,r4); vec2 T=uChild.xy+e4*r4; vec2 A=vec2(-13.2,-6.9); float L=12.2; vec2 v=T-A; float dist=min(length(v),2.*L-.2); float al=acos(dist/(2.*L)); vec2 E=A+L*(rot(al)*normalize(v));
 ink(c,BLK,sg(p,A,E)-.62); ink(c,RED,sg(p,A,E)-.4); ink(c,BLK,sg(p,E,T)-.48); ink(c,YEL,sg(p,E,T)-.28);
 ink(c,BLK,length(p-A)-2.1); ink(c,PAP,half_(p-A,1.7,atan(E.y-A.y,E.x-A.x))); ink(c,BLK,length(p-A)-.5); ink(c,BLK,length(p-E)-1.05); ink(c,PAP,length(p-E)-.7); ink(c,RED,half_(p-E,.7,uT*1.1)); ink(c,BLK,length(p-T)-.7); ink(c,RED,length(p-T)-.36);
 return c; }`,
    },
    {
      child: [-2.5, -1.2, 0.36, 0.14],
      mean: [0.8, 0.47, 0.42],
      tag: { c: [-1, 1], bg: "YEL", fg: "RED" },
      glsl: `
vec3 warp(float i){ float m=mod(i,12.); return m<3.?PAP:m<4.?ULT:m<7.?YEL:m<8.?ULT:m<11.?PNK:ULT; }
vec3 weft(float j){ float m=mod(j,10.); return m<4.?RED:m<5.?PAP:m<7.?ULT:m<9.?RED:YEL; }
vec3 poster(vec2 p){ vec3 c=RED; float fell=4.35; float w=.8; float sc=uT*.95;
 float beat=fract(uT*.95/w); float sh=sin(uT*.95/w*PI);
 if(p.y>fell-.4){ c=RED; float i0=floor(p.x/w); for(int n=-1;n<=1;n++){ float i=i0+float(n); float od=mod(i,2.)<.5?1.:-1.; float k=(p.y-fell)/4.6; float x=(i+.5)*w+od*sh*.34*smoothstep(0.,1.,k)*(1.-.0*k); ink(c,warp(i),abs(p.x-x)-.15); }
  float tr=mod(uT*.95/w*.5,1.)*2.; float sx=tr<1.?mix(-19.,19.,io(tr)):mix(19.,-19.,io(tr-1.)); vec2 q=p-vec2(sx,6.6); float dir=tr<1.?1.:-1.; ink(c,PAP,max(abs(q.y+.0)-.09,q.x*dir)); float lens=max(length(q-vec2(0.,-4.8))-5.8,length(q-vec2(0.,4.8))-5.8); ink(c,BLK,lens); ink(c,YEL,bx(q,vec2(1.1,.32))-.1); ink(c,RED,length(q-vec2(sin(uT*9.)*.0,0.))-.26); }
 else { vec2 g=vec2(p.x,p.y+sc-0.); float i=floor(g.x/w),j=floor(g.y/w); vec2 f=vec2(fract(g.x/w)-.5,fract(g.y/w)-.5)*w; float th=.365; bool up=mod(i+j*mix(1.,3.,step(.5,fract(j/24.)))+floor(j/6.),4.)<2.; vec3 A=warp(i),B=weft(j); c=vec3(.3,.07,.1);
  if(up){ ink(c,B,abs(f.y)-th); ink(c,B*.72,max(abs(f.y)-th,w*.5-.05-abs(f.x)+.0-.0)); ink(c,A,abs(f.x)-th); } else { ink(c,A,abs(f.x)-th); ink(c,A*.72,max(abs(f.x)-th,w*.5-.05-abs(f.y))); ink(c,B,abs(f.y)-th); } }
 ink(c,BLK,bx(p-vec2(0.,fell-.28+.5*smoothstep(.0,.2,beat)*smoothstep(.75,.35,beat)),vec2(17.,.2)));
 bed(c,p,vec3(.3,.07,.1),.34); return c; }`,
    },
    {
      child: [3.2, -0.3, 0.36, 0.14],
      mean: [0.8, 0.6, 0.3],
      tag: { c: [1, 1], bg: "RED", fg: "PAP" },
      glsl: `
vec3 poster(vec2 p){ vec3 c=YEL; float sp=9.,R=4.5,th=1.12,v=2.6; float i0=floor((p.x+4.5)/sp);
 { vec2 q=p-vec2(i0*sp,0.); float sd=mod(i0,2.)<.5?1.:-1.; ink(c,sd>0.?PNK:ORG,max(abs(q.x)-4.5,q.y*sd)); vec2 s=p-vec2(i0*sp,-sd*9.); float sl=length(s); ink(c,sd>0.?RED:BLU,sl-4.0); vec2 sr=rot(-uT*.4*sd)*s; float an=atan(sr.y,sr.x); ink(c,sd>0.?PNK:PAP,max(max(sl-3.45,2.1-sl),sin(an*9.)*sl/9.)); ink(c,sd>0.?PAP:YEL,sl-1.35); }
 for(int n=-1;n<=1;n++){ float i=i0+float(n); float sd=mod(i,2.)<.5?1.:-1.; vec2 q=p-vec2(i*sp,0.); q.y*=sd; float r=length(q);
  float rt=-uT*v/3.1*1.; vec2 qq=rot(-rt)*q; float a=atan(qq.y,qq.x); if(r<3.6){ ink(c,BLK,r-3.2); float sct=sin(a*6.); ink(c,mod(i,3.)<.5?BLU:mod(i,3.)<1.5?RED:ULT,max(r-2.85,(-sct)*r/6.)); ink(c,BLK,r-1.75); ink(c,PAP,half_(q,1.35,rt)); ink(c,BLK,r-.4); }
  if(q.y>-max(.02,uPx*1.5)){ float an=atan(q.x,q.y); float s=(i+.5+an/PI)*PI*R-uT*v; float u=r-R; float d=abs(u)-th; ink(c,BLK,d-.1); ink(c,PAP,d); float per=2.827433; float j=floor(s/per); vec2 f=vec2((s-(j+.5)*per),u); float m=mod(j,4.); vec3 bg=m<1.?RED:m<2.?BLU:m<3.?YEL:ULT; vec3 fg=m<1.?PAP:m<2.?YEL:m<3.?RED:PNK; float fd=bx(f,vec2(1.16,.66)); ink(c,bg,fd); float g=m<1.?length(f)-.46:m<2.?half_(f,.5,0.):m<3.?bx(f,vec2(.36)):abs(length(f)-.36)-.14; ink(c,fg,max(g,fd)); } }
 bed(c,p,BLK,.34); return c; }`,
    },
    {
      child: [-2.3, 0.9, 0.36, 0.14],
      mean: [0.93, 0.64, 0.5],
      tag: { c: [-1, 1], bg: "ULT", fg: "YEL" },
      glsl: `
float part(vec2 f,float rad,float h,float sp){ float r=length(f); f=rot(-sp)*f; float a=atan(f.y,f.x); if(h<.2) return max(r-rad,-f.x); if(h<.36) return max(r-rad,min(rad*.5-r,max(-f.x,-f.y)));
 if(h<.52) return max(r-rad,-(r-rad*.42)); if(h<.68){ float t=clamp(sin(a*11.)*2.,-1.,1.)*rad*.09; return max((r-rad*.9-t)*.75,rad*.3-r);} if(h<.84) return max(r-rad,(abs(f.y)-rad*.22)*-1.); float s=TAU/6.; float b=mod(a+s*.5,s)-s*.5; return min(length(r*vec2(cos(b),sin(b))-vec2(rad*.68,0.))-rad*.3,r-rad*.3); }
vec3 poster(vec2 p){ vec3 c=PAP; c=mix(c,PNK,.55); vec3 I[4]; I[0]=vec3(1.,.8,.1); I[1]=vec3(.98,.36,.3); I[2]=vec3(.3,.72,.95); I[3]=vec3(.56,.52,.9);
 for(int k=0;k<4;k++){ float fk=float(k),g=k==3?9.2:k==0?5.2:4.3; vec2 q=rot(.16*fk+.04*sin(uT*.21+fk*2.))*p+vec2(uT*.22*(k==1?-1.:1.)+fk*2.3,sin(uT*.17+fk)*1.4+fk*1.3); vec2 id=floor(q/g+.5),f=q-id*g; float h=h12(id*1.7+fk*13.+3.); float rad=g*.5*(.82+.15*sin(uT*1.2+id.x*.9+id.y*1.3+fk*2.)); float sp=uT*(h>.5?.8:-.8)*(.5+h)+h*9.; if(k==3&&h<.45) continue; over(c,I[k],part(f,rad,fract(h*7.3),sp)); }
 bed(c,p,vec3(.2,.16,.4),.34); return c; }`,
    },
    {
      child: [2.2, 1.1, 0.36, 0.14],
      mean: [0.75, 0.6, 0.4],
      tag: { c: [1, 1], bg: "PAP", fg: "GRN" },
      glsl: `
vec3 poster(vec2 p){ vec3 c=GRN; float g=3.2; vec2 id=floor(p/g),f=p-(id+.5)*g; float ph=uT*.4-length(id+vec2(.3,.2))*.17+h12(id)*.06; float st=floor(ph),e=io((fract(ph)-.3)/.7); float q0=floor(h12(id+5.)*4.); float an=(st+e+q0)*PI*.5; float par=mod(id.x+id.y,2.); if(par>.5) an=-an;
 float ac=mod(an,PI*.5); float sc=1./(cos(ac)+sin(ac)); f=rot(-an)*f/sc; float pxs=1./sc; float H=g*.5; float sq=bx(f,vec2(H-.04)); vec3 t=par<.5?MNT:PAP; vec3 k1=par<.5?RED:RED; c=mix(c,t,clamp(.5-sq*sc/uPx,0.,1.));
 float r1=length(f-vec2(H)),r2=length(f+vec2(H)); float r=min(r1,r2); for(int b=0;b<3;b++){ float R=H+(float(b)-1.)*.82; vec3 k=b==0?RED:b==1?BLK:ORG; float d=max(abs(r-R)-.27,sq); c=mix(c,k,clamp(.5-d*sc/uPx,0.,1.)); }
 float ce=length(f)-.001; vec2 m=abs(f)-H; float cr=min(length(f-vec2(H,-H)),length(f-vec2(-H,H))); c=mix(c,YEL,clamp(.5-max(cr-.62,sq)*sc/uPx,0.,1.));
 bed(c,p,vec3(.02,.24,.2),.34); return c; }`,
    },
    {
      child: [-1.6, -0.5, 0.36, 0.14],
      mean: [0.72, 0.45, 0.46],
      tag: { c: [-1, 1], bg: "BLK", fg: "PNK" },
      glsl: `
vec3 poster(vec2 p){ vec2 q=rot(-uChild.w)*(p-uChild.xy); float d=bx(q,vec2(16,9)*uChild.z-1.2)-1.2; float a=atan(q.y,q.x); float en=smoothstep(0.,5.,d);
 float ph=d*.92-uT*.85+en*(1.15*sin(5.*a+uT*.45+d*.12)+.75*sin(9.*a-uT*.6-d*.3)+1.3*sin(p.x*.33+uT*.4)*cos(p.y*.36-uT*.33));
 float w=max(fwidth(ph),1e-4); float b=floor(ph),f=fract(ph); vec3 P[6]; P[0]=RED; P[1]=PAP; P[2]=ULT; P[3]=PNK; P[4]=RED; P[5]=YEL; int i=int(mod(b,6.)); int j=int(mod(b-1.,6.)); int k=int(mod(b+1.,6.)); vec3 c=P[i]; float e0=clamp(.5+f/w,0.,1.),e1=clamp(.5+(1.-f)/w,0.,1.); c=mix(P[j],c,e0); c=mix(P[k],c,e1);
 float thin=abs(f-.5)-.06; c=mix(c,i==1||i==3||i==5?RED:(i==2?BLU:PNK),clamp(.5-thin/w,0.,1.));
 bed(c,p,ULT,.0); return c; }`,
    },
    {
      child: [2.6, -0.8, 0.36, 0.14],
      mean: [0.75, 0.55, 0.3],
      tag: { c: [1, 1], bg: "ULT", fg: "PAP" },
      penrose: !0,
      glsl: `
vec3 poster(vec2 p){ vec3 c=ULT; bed(c,p,BLK,.0); return c; }`,
    },
    {
      child: [-2.6, 0.6, 0.36, 0.14],
      mean: [0.55, 0.6, 0.55],
      tag: { c: [-1, 1], bg: "RED", fg: "YEL" },
      glsl: `
float hgt(vec2 c){ float d=length(c-vec2(1.,-1.)); float s=sin(d*.75-uT*1.15)+.6*sin(c.x*.6+c.y*.35+uT*.7); float q=(s+1.6)*1.05; float fl=floor(q); return (fl+io((q-fl-.55)/.45))*.95; }
vec3 iso(vec2 p){ const float a=1.15,b=.664; float HM=4.4; vec2 uv=vec2(p.x/a-p.y/b,-p.x/a-p.y/b)*.5; float t=HM; vec2 g=uv+t/(2.*b); vec2 cell=floor(g); int face=2;
 for(int n=0;n<12;n++){ float h=hgt(cell); if(h>=t){ vec2 k=cell; float par=mod(k.x+k.y,2.); float lv=floor(h/.95+.5); float seam=abs(fract(t/.95)-.5); vec2 sp=uv+t/(2.*b)-cell; float ed=face==0?min(sp.y,1.-sp.y):min(sp.x,1.-sp.x); if(seam>.46||ed<.04) return BLK; if(face==0) return ULT; return mod(floor(t/.95),3.)<.5?BLU:mod(floor(t/.95),3.)<1.5?RED:ORG; }
  vec2 r=g-cell; float du=r.x,dv=r.y; float st=min(du,dv)*2.*b; float t2=t-st; if(h>t2){ vec2 tp=uv+h/(2.*b)-cell-.5; float lv=mod(floor(h/.95+.5),3.); float par=mod(cell.x+cell.y,2.); vec3 top=lv<.5?YEL:lv<1.5?PAP:MNT; float cd=length(tp); vec2 at=abs(tp); if(max(at.x,at.y)>.465) return BLK; if(par>.5&&cd<.27) top=lv<.5?RED:lv<1.5?ULT:PAP; return top; }
  t=t2; g=uv+t/(2.*b); if(du<dv){ cell.x-=1.; face=0; } else { cell.y-=1.; face=1; } if(t<-.5) break; }
 return BLK; }
vec3 poster(vec2 p){ vec3 c=vec3(0.); c+=iso(p+uPx*vec2(.125,.375)); c+=iso(p+uPx*vec2(-.125,-.375)); c+=iso(p+uPx*vec2(.375,-.125)); c+=iso(p+uPx*vec2(-.375,.125)); c*=.25; bed(c,p,BLK,.0); return c; }`,
    },
    {
      child: [1.9, 0.4, 0.36, 0.14],
      mean: [0.62, 0.55, 0.55],
      tag: { c: [1, 1], bg: "YEL", fg: "ULT" },
      glsl: `
vec3 pal(float i){ i=mod(i,6.); return i<1.?RED:i<2.?PAP:i<3.?ULT:i<4.?YEL:i<5.?BLU:PNK; }
vec3 poster(vec2 p){ vec3 c=PNK; float Rr=7.4; vec2 g=p+vec2(-1.2,2.6); vec2 s=vec2(2.*Rr,2.*Rr*.8660254); float row=floor(g.y/s.y+.5); float bestd=1e5; vec2 q=vec2(0.); float id=0.; for(int n=-1;n<=1;n++){ float y=(row+float(n)); float ox=mod(y,2.)<.5?0.:Rr; float x=floor((g.x-ox)/s.x+.5); vec2 ce=vec2(x*s.x+ox,y*s.y); float d=length(g-ce); if(d<bestd){ bestd=d; q=g-ce; id=x*3.+y*5.; } }
 float scl=Rr; q/=scl; float dir=mod(id,2.)<.5?1.:-1.; float px0=uPx; vec2 z=q; float tint=id; bool plain=false;
 for(int L=0;L<4;L++){ float fl=float(L); float r=length(z); float pxl=px0/scl; z=rot(uT*dir*(.22+.16*fl))*z; float a=atan(z.y,z.x); float n=L==0?42.:L==1?24.:14.; float t=clamp(sin(n*a)*1.7,-1.,1.)*(L==0?.016:.028); float d=(r-.965-t)*.7; vec3 k=pal(tint+fl*2.+1.); vec3 k2=pal(tint+fl*2.+3.); c=mix(c,k,clamp(.5-d/pxl,0.,1.));
  float ring=max(r-.9,-(r-.0)); c=mix(c,k2,clamp(.5-ring/pxl,0.,1.)); float hd=max(ring,-z.y); if(mod(tint+fl,3.)<1.) c=mix(c,k,clamp(.5-hd/pxl,0.,1.)); if(plain){ vec3 k3=pal(tint+fl*2.+5.); c=mix(c,k,clamp(.5-max(r-.62,-z.y)/pxl,0.,1.)); c=mix(c,k3,clamp(.5-(r-.3)/pxl,0.,1.)); break; } if(L==3){ c=mix(c,k,clamp(.5-(r-.45)/pxl,0.,1.)); break; }
  // into one of the seven discs
  float rr=length(z); vec2 w; float j; if(rr<1./3.){ w=z; j=0.; } else { float aa=atan(z.y,z.x); float sec=floor(aa/(TAU/6.)+.5); w=z-vec2(cos(sec*TAU/6.),sin(sec*TAU/6.))*.6667; j=1.+mod(sec,6.); } float fs=.318; if(L==0) tint+=mod(j,2.)*2.+(j<.5?3.:0.); tint+=1.; dir=-dir; z=w/fs; scl*=fs; if(L==1&&mod(j,2.)>.5) plain=true; if(length(z)>1.06) break; }
 bed(c,p,BLK,.0); return c; }`,
    },
  ],
  wv = {
    RED: [0.937, 0.255, 0.161],
    BLU: [0.09, 0.58, 0.87],
    YEL: [1, 0.765, 0.07],
    MNT: [0.58, 0.86, 0.74],
    PNK: [0.975, 0.725, 0.655],
    ULT: [0.16, 0.175, 0.64],
    BLK: [0.085, 0.078, 0.07],
    PAP: [0.957, 0.937, 0.885],
    ORG: [1, 0.49, 0.13],
    GRN: [0.05, 0.47, 0.36],
  };
export function $y({ steps: i = 6, cx: t = 0, cy: e = 0, radius: n = 26 } = {}) {
  let o = (1 + Math.sqrt(5)) / 2,
    s = [],
    a = (v, m) => [t + v * Math.cos(m), e + v * Math.sin(m)];
  for (let v = 0; v < 10; v++) {
    let m = a(n, ((2 * v - 1) * Math.PI) / 10),
      g = a(n, ((2 * v + 1) * Math.PI) / 10);
    (v % 2 === 0 && ([m, g] = [g, m]), s.push([0, [t, e], m, g]));
  }
  let r = (v, m, g) => [v[0] + (m[0] - v[0]) * g, v[1] + (m[1] - v[1]) * g];
  for (let v = 0; v < i; v++) {
    let m = [];
    for (let [g, b, y, S] of s)
      if (g === 0) {
        let M = r(b, y, 1 / o);
        m.push([0, S, M, y], [1, M, S, b]);
      } else {
        let M = r(y, b, 1 / o),
          w = r(y, S, 1 / o);
        m.push([1, w, S, b], [1, M, w, y], [0, w, M, b]);
      }
    s = m;
  }
  let l = new Map(),
    c = (v) => Math.round(v[0] * 400) + "," + Math.round(v[1] * 400);
  for (let [v, m, g, b] of s) {
    let y = r(g, b, 0.5),
      S = c(y);
    l.has(S) || l.set(S, { k: v, A: m, B: g, C: b, m: y });
  }
  let u = (v, m, g, b) => {
      let y = [];
      for (let S = 0; S < v.length; S++) {
        let M = v[S],
          w = v[(S + 1) % v.length],
          E = g * M[m] - b,
          T = g * w[m] - b;
        (E <= 0 && y.push(M), E < 0 != T < 0 && y.push(r(M, w, E / (E - T))));
      }
      return y;
    },
    f = [],
    h = [],
    d = [],
    p = [];
  for (let { k: v, A: m, B: g, C: b, m: y } of l.values()) {
    let S = [2 * y[0] - m[0], 2 * y[1] - m[1]],
      M = [m, g, S, b];
    for (let [L, k, P] of [
      [0, 1, 21.6],
      [0, -1, 21.6],
      [1, 1, 13.6],
      [1, -1, 13.6],
    ])
      if (((M = u(M, L, k, P)), M.length < 3)) break;
    if (M.length < 3) continue;
    let w = [0, 0];
    for (let L of M) ((w[0] += L[0] / M.length), (w[1] += L[1] / M.length));
    let E = Math.atan2(S[1] - m[1], S[0] - m[0]),
      T = ((Math.round(E / (Math.PI / 5)) % 5) + 5) % 5,
      _ = 0.5 * Math.hypot(S[0] - m[0], S[1] - m[1]),
      R = 0.5 * Math.hypot(b[0] - g[0], b[1] - g[1]);
    for (let L = 1; L < M.length - 1; L++)
      for (let k of [M[0], M[L], M[L + 1]])
        (f.push(k[0], k[1], 0), h.push(w[0], w[1]), d.push(v, T, _, R), p.push(y[0], y[1], E));
  }
  let x = new THREE.BufferGeometry();
  return (
    x.setAttribute("position", new THREE.BufferAttribute(new Float32Array(f), 3)),
    x.setAttribute("cen", new THREE.BufferAttribute(new Float32Array(h), 2)),
    x.setAttribute("inf", new THREE.BufferAttribute(new Float32Array(d), 4)),
    x.setAttribute("axs", new THREE.BufferAttribute(new Float32Array(p), 3)),
    (x.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)),
    x
  );
}
