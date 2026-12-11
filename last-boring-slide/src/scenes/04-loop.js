import * as THREE from "three";
import { Ct, Fn, K, bt } from "../engine/math.js";
import { Ln } from "../engine/fonts.js";

var m0 = `precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform float uT,uPx,uK,uV; uniform vec4 uChild; uniform vec3 uMean;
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
var Pa = [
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
function $y({ steps: i = 6, cx: t = 0, cy: e = 0, radius: n = 26 } = {}) {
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
var Sv = 3,
  Qy = Pa.length,
  t5 = Qy - Sv,
  DA = 6,
  Ar = (i) => (i < Qy ? Math.max(0, i) : Sv + ((i - Sv) % t5)),
  UA = `precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uM; uniform vec2 uExt; uniform float uZ; out vec2 vP;
void main(){ vec2 p=position.xy*uExt; vP=p; vec2 w=uM.zw+vec2(uM.x*p.x-uM.y*p.y,uM.y*p.x+uM.x*p.y); gl_Position=projectionMatrix*vec4(960.+60.*w.x,540.-60.*w.y,0.,1.); gl_Position.z=uZ; }`,
  v0 = (i, t, e, n, o) => {
    let s = o * o,
      a = s * o;
    return (2 * a - 3 * s + 1) * i + (a - 2 * s + o) * e + (-2 * a + 3 * s) * t + (a - s) * n;
  },
  Zy = (i, t, e, n, o) => {
    let s = o * o;
    return (6 * s - 6 * o) * i + (3 * s - 4 * o + 1) * e + (-6 * s + 6 * o) * t + (3 * s - 2 * o) * n;
  },
  e5 = 0.78,
  ih = 120,
  x0 = (() => {
    let i = [0],
      t = 0;
    for (let e = 0; e < 14 * ih; e++) {
      let n = (e + 0.5) / ih,
        o = 0.165 * Math.exp(0.3 * Math.min(n, 7.5)) * Fn(n / 1.6),
        s = Fn((n - 7.2) / 3.4);
      ((t += K(o, e5, s) / ih), i.push(t));
    }
    return i;
  })(),
  Jy = (i) => {
    let t = Math.max(0, i) * ih,
      e = Math.floor(t),
      n = x0.length - 1;
    return e >= n ? x0[n] + ((t - n) / ih) * e5 : K(x0[e], x0[e + 1], t - e);
  },
  Mv = (i) => ((i = Ct(i)), i * i * i * i * (35 + i * (-84 + i * (70 - 20 * i)))),
  n5 = {
    id: "loop",
    title: "The loop",
    enterWith: "wash",
    hud: {
      font: "monoMed",
      color: (i) =>
        i.beat === 0 ? "#ffc414" : i.beat === 1 ? (i.at(1) < 1.9 ? "#ffc414" : "#292ba3") : "#151412",
    },
    beats: [
      { dur: 4, hold: 4, delay: 1.8, page: "2,584" },
      { dur: 4, hold: 5, page: "4,181" },
      { dur: 4, hold: 5, page: "10,946" },
      { dur: 10, hold: 7, page: "75,025" },
    ],
    notes: [
      "Start with the plain fact. In May 2026, Anthropic said Claude wrote over 80 percent of the code it merged.",
      "Code is only the first part. By Anthropic's own measure, Claude led under 1 percent of its AI research in February 2026 and 26 percent in August. The fan has 26 blades. The sliver is one.",
      "METR looked at Anthropic in November 2026 and put progress at about twice the old rate, mostly thanks to AI. The small wheel turns exactly twice for each turn of the big one.",
      "And then it closes. Each version helps build the next one, and each step takes less time than the last. Let it run.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({ samples: 4, depth: !0, type: THREE.UnsignedByteType }),
        o = new THREE.Scene();
      o.matrixWorldAutoUpdate = !1;
      let s = new THREE.PlaneGeometry(32, 18),
        a = (U, j, J = {}) => {
          let Pt = new THREE.RawShaderMaterial({
              vertexShader: UA,
              fragmentShader: U,
              glslVersion: THREE.GLSL3,
              side: THREE.DoubleSide,
              uniforms: {
                uM: { value: new THREE.Vector4() },
                uZ: { value: 0 },
                uT: { value: 0 },
                uPx: { value: 0.01 },
                uK: { value: 0 },
                uV: { value: 1 },
                uChild: { value: new THREE.Vector4() },
                uMean: { value: new THREE.Vector3() },
                uExt: { value: new THREE.Vector2(1, 1) },
                ...J,
              },
            }),
            $ = new THREE.Mesh(j, Pt);
          return (($.frustumCulled = !1), ($.visible = !1), o.add($), $);
        },
        r = "v0123456789",
        l = 192,
        c = [],
        u = document.createElement("canvas");
      ((u.width = l * r.length), (u.height = 256));
      {
        let U = u.getContext("2d");
        ((U.font = Ln("displayBold", 190)),
          (U.textAlign = "center"),
          (U.textBaseline = "alphabetic"),
          (U.fillStyle = "#fff"),
          [...r].forEach((j, J) => {
            let Pt = U.measureText(j).width,
              $ = Math.min(1, 176 / Pt);
            (c.push((Pt * $) / l),
              U.save(),
              U.translate(l * (J + 0.5), 196),
              U.scale($, 1),
              U.fillText(j, 0, 0),
              U.restore());
          }));
      }
      let f = new THREE.CanvasTexture(u);
      ((f.colorSpace = THREE.NoColorSpace),
        (f.generateMipmaps = !0),
        (f.minFilter = THREE.LinearMipmapLinearFilter),
        (f.anisotropy = 4));
      let h = `precision highp float; in vec2 vP; out vec4 o; uniform sampler2D tA; uniform vec3 uBg,uFg; uniform vec4 uDig; uniform float uN,uPx,uT; uniform vec3 uMean;
      uniform vec4 uOff,uWid;
      void main(){ vec2 p=vec2(vP.x+.5,vP.y+.5); float x=p.x*uN; vec2 gx=vec2(dFdx(x)/11.,dFdx(p.y)),gy=vec2(dFdy(x)/11.,dFdy(p.y)); float mag=length(gx*vec2(2112.,256.)),a=0.; for(int i=0;i<4;i++){ float l=x-uOff[i]-uWid[i]*.5; if(abs(l)<uWid[i]*.5){ float s=textureGrad(tA,vec2((uDig[i]+.5+l)/11.,p.y),gx,gy).a; float k=clamp(.5*mag,.06,.5); a=mag<1.?smoothstep(.5-k,.5+k,s):s; } }
        o=vec4(mix(uBg,uFg,a),1.); }`,
        d = $y({ cx: 2.2, cy: -1.4, radius: 38, steps: 7 }),
        p = Pa.map((U, j) => {
          let J = a(m0 + U.glsl + jy, s),
            Pt = J.material.uniforms;
          (Pt.uChild.value.set(...U.child), Pt.uMean.value.set(...U.mean));
          let $ = { d: U, i: j, me: J, u: Pt, tag: null, pen: null };
          if (U.tag) {
            let tt = new THREE.PlaneGeometry(1, 1);
            (($.tag = a(h, tt, {
              tA: { value: f },
              uBg: { value: new THREE.Vector3(...wv[U.tag.bg]) },
              uFg: { value: new THREE.Vector3(...wv[U.tag.fg]) },
              uDig: { value: new THREE.Vector4() },
              uN: { value: 2 },
              uOff: { value: new THREE.Vector4() },
              uWid: { value: new THREE.Vector4() },
            })),
              ($.tag.material.vertexShader =
                "precision highp float; in vec3 position; uniform mat4 projectionMatrix; uniform vec4 uM,uRect; uniform float uZ; out vec2 vP; void main(){ vP=position.xy; vec2 p=uRect.xy+position.xy*uRect.zw; vec2 w=uM.zw+vec2(uM.x*p.x-uM.y*p.y,uM.y*p.x+uM.x*p.y); gl_Position=projectionMatrix*vec4(960.+60.*w.x,540.-60.*w.y,0.,1.); gl_Position.z=uZ; }"),
              ($.tag.material.uniforms.uRect = { value: new THREE.Vector4() }),
              ($.ver = -1));
          }
          return (
            U.penrose &&
              (($.pen = a(
                m0 +
                  `in vec4 vI; in vec3 vA; in float vF; vec3 pal(float k,float or,float s){ if(s>.5) return k<.5?(mod(or,2.)<.5?PAP:PNK):(mod(or,5.)<1.5?YEL:mod(or,5.)<3.5?ORG:PNK); return k<.5?(mod(or,2.)<.5?ULT:BLU):(mod(or,5.)<1.5?RED:mod(or,5.)<3.5?vec3(.82,.16,.14):ORG); }
          uniform vec2 uExt; void main(){ if(abs(vP.x)>16.*uExt.x||abs(vP.y)>9.*uExt.y) discard; vec2 q=rot(-vA.z)*(vP-vA.xy); float ha=vI.z,hb=vI.w; float side=step(0.,vF); vec3 c=pal(vI.x,vI.y,side); float n=1./length(vec2(ha,hb)); float e=(abs(q.x)*hb+abs(q.y)*ha-ha*hb)*n; float r=length(q); vec3 k2=side>.5?(vI.x<.5?RED:ULT):(vI.x<.5?YEL:PAP); float m=min(ha,hb); if(vI.x>.5) ink(c,k2,abs(r-m*.46)-m*.12); else ink(c,k2,max(abs(q.x)-ha*.45,abs(q.y)-hb*.22)); if(vI.x>.5) ink(c,k2,r-m*.14);
            c=mix(c,ULT,fil(-e-.075)*.0+clamp(.5+(e+.055)/uPx,0.,1.)); float sh=1.-.28*(1.-abs(vF)); c*=sh; ink(c,PAP,childD(vP)-.16); c=tooth(c,vP); c=mix(c,uMean,smoothstep(.2,.6,uPx)); o=vec4(c,1.); }`,
                d,
              )),
              ($.pen.material.vertexShader = `precision highp float; in vec3 position; in vec2 cen; in vec4 inf; in vec3 axs; uniform mat4 projectionMatrix; uniform vec4 uM,uChild; uniform float uZ,uT; out vec2 vP; out vec4 vI; out vec3 vA; out float vF;
          void main(){ float d=length(axs.xy-uChild.xy); float ph=fract(uT*.16-d*.052+.012*sin(axs.x*1.7+axs.y*2.3)); float t=smoothstep(0.,.16,ph)-smoothstep(.5,.66,ph); float f=cos(t*3.14159265); vF=f; vI=inf; vA=axs; vP=position.xy; vec2 ax=vec2(-sin(axs.z),cos(axs.z)); vec2 v=position.xy-cen; float al=dot(v,ax); float sc=max(abs(f),.02); v+=ax*al*(sc-1.); vec2 p=cen+v; vec2 w=uM.zw+vec2(uM.x*p.x-uM.y*p.y,uM.y*p.x+uM.x*p.y); gl_Position=projectionMatrix*vec4(960.+60.*w.x,540.-60.*w.y,0.,1.); gl_Position.z=uZ; }`)),
            $
          );
        }),
        x = (U, j) => {
          let J = i.text(U, { raster: 1.6, ...j });
          return ((J.home = [J.x, J.y]), o.add(J.mesh), J);
        },
        v = x("AI now writes the code.", {
          x: 112,
          y: 148,
          size: 112,
          font: "display",
          color: "#151412",
          valign: "middle",
          tracking: -0.02,
        }),
        m = x("Claude wrote over 80% of the code Anthropic merged. May 2026.", {
          x: 118,
          y: 262,
          size: 32,
          font: "textMed",
          color: "#151412",
          valign: "middle",
        }),
        g = x("And leads 26% of the research.", {
          x: 112,
          y: 148,
          size: 88,
          font: "display",
          color: "#292ba3",
          valign: "middle",
          tracking: -0.02,
        }),
        b = x("Share of Anthropic's AI research led by Claude, its own measure.", {
          x: 118,
          y: 262,
          size: 32,
          font: "textMed",
          color: "#292ba3",
          valign: "middle",
        }),
        y = x("under 1%", { x: 190, y: 404, size: 50, font: "display", color: "#ef4129", valign: "middle" }),
        S = x("February 2026", {
          x: 192,
          y: 460,
          size: 28,
          font: "textMed",
          color: "#292ba3",
          valign: "middle",
        }),
        M = x("26%", {
          x: 888,
          y: 560,
          size: 190,
          font: "displayBold",
          color: "#f4efe3",
          align: "center",
          valign: "middle",
          tracking: -0.03,
        }),
        w = x("August 2026", {
          x: 888,
          y: 694,
          size: 30,
          font: "textMed",
          color: "#f4efe3",
          align: "center",
          valign: "middle",
        }),
        E = x(
          `So the next one comes
twice as fast.`,
          {
            x: 112,
            y: 214,
            size: 108,
            font: "display",
            color: "#151412",
            valign: "middle",
            tracking: -0.02,
            leading: 1.14,
          },
        ),
        T = x("METR on Anthropic, November 2026: about 2x the old rate, mostly thanks to AI.", {
          x: 118,
          y: 386,
          size: 32,
          font: "textMed",
          color: "#151412",
          valign: "middle",
        }),
        _ = [
          [0, v, m],
          [1, g, b, y, S, M, w],
          [2, E, T],
        ],
        R = i.overlay(),
        L = i.overlay(),
        k = new i.SelectBox({ handle: 10, line: 3 }),
        P = i.text(
          `The next version builds
the next version.`,
          {
            x: 112,
            y: 946,
            size: 94,
            font: "display",
            color: "#151412",
            valign: "middle",
            tracking: -0.02,
            leading: 1.13,
          },
        );
      (R.add(P), L.add(k));
      let C = t.pass(
          m0.replace(
            "precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform float uT,uPx,uK,uV; uniform vec4 uChild; uniform vec3 uMean;",
            "uniform float uPx; uniform vec4 uChild;",
          ) +
            `
      uniform sampler2D tA; uniform vec4 uView; uniform vec2 uC; uniform float uRate,uTw,uBand,uScroll,uGen;
      void main(){ vec2 d=vec2(uView.x+vUv.x*uView.z,uView.y+(1.-vUv.y)*uView.w); vec2 v=d-uC; float mag=length(v)*length(vec2(uRate,uTw))*uRes.x/uView.z; vec3 c;
        if(mag<.6) c=texture(tA,vUv).rgb; else { c=vec3(0.); float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); const int NS=22; for(int i=0;i<NS;i++){ float t=(float(i)+jt)/float(NS)-.5; vec2 q=rot(uTw*t)*v*exp(uRate*t)+uC; vec2 u=vec2((q.x-uView.x)/uView.z,1.-(q.y-uView.y)/uView.w); c+=texture(tA,clamp(u,.001,.999)).rgb; } c/=float(NS); }
        float px=uView.z/uRes.x; if(d.y>uBand-2.){ vec3 b=PAP; float sh=46.; float w=92.; float x=d.x+uScroll; float i=floor(x/w); float f=x-(i+.5)*w; float y=d.y-uBand-sh*.5; float m=mod(i,11.); vec3 k=m<1.?RED:m<2.?YEL:m<3.?BLU:m<4.?BLK:m<5.?PNK:m<6.?ULT:m<7.?MNT:m<8.?ORG:m<9.?PAP:m<10.?GRN:BLK; float ss=d.y-uBand-sh; vec3 strip=k; if(m>=8.&&m<9.){ strip=mix(PAP,BLK,clamp(.5-(length(vec2(f,y))-13.)/px,0.,1.)); strip=mix(strip,PAP,clamp(.5-(length(vec2(f,y))-9.)/px,0.,1.)); strip=mix(strip,BLK,clamp(.5-(min(abs(f),abs(y))-1.2)/px,0.,1.)*step(max(abs(f),abs(y)),20.)); } if(m>=10.){ vec2 g=mod(vec2(f,y)+46.,11.5)-5.75; float r=mix(1.,7.2,clamp(f/w+.5,0.,1.)); strip=mix(PAP,BLK,clamp(.5-(length(g)-r)/px,0.,1.)); }
          b=mix(b,strip,clamp(.5-ss/px,0.,1.)); b*=1.+(vn(d*.7)-.5)*.02; c=mix(c,b,clamp(.5-(uBand-d.y)/px,0.,1.)); }
        o=vec4(c,1.); }`,
          {
            tA: null,
            uPx: 1,
            uChild: new THREE.Vector4(),
            uView: new THREE.Vector4(),
            uC: new THREE.Vector2(),
            uRate: 0,
            uTw: 0,
            uBand: 2e3,
            uScroll: 0,
            uGen: 0,
          },
        ),
        A = 0,
        N = 0,
        G = 0,
        B = !1,
        ot = 0,
        ut = 0,
        lt = -1,
        Z = 0,
        H = !1,
        Y = [0, 0, 0, 0, 0, 0, 0, 0],
        q = [0, 0],
        st = { x: 0, y: 0, rate: 0, tw: 0 },
        ct = (U, j) => {
          let J = 0,
            Pt = 0;
          for (let $ = U + 14; $ >= U; $--) {
            let [tt, W, D, z] = Pa[Ar($)].child,
              pt = D * Math.cos(z),
              ht = D * Math.sin(z),
              gt = tt + pt * J - ht * Pt;
            ((Pt = W + ht * J + pt * Pt), (J = gt));
          }
          ((j[0] = J), (j[1] = Pt));
        },
        V = (U) => Math.log(Pa[Ar(U)].child[2]),
        ft = (U) => Pa[Ar(U)].child[3],
        nt = new Float64Array(4),
        Mt = {};
      function Et(U) {
        let j = Math.floor(A),
          J = A - j;
        for (let zt = 0; zt < 4; zt++)
          (ct(Math.max(0, j - 1 + zt), q), (Y[zt * 2] = q[0]), (Y[zt * 2 + 1] = q[1]));
        let Pt = v0(Y[2], Y[4], (Y[4] - Y[0]) / 2, (Y[6] - Y[2]) / 2, J),
          $ = v0(Y[3], Y[5], (Y[5] - Y[1]) / 2, (Y[7] - Y[3]) / 2, J) + U,
          tt = -(V(Math.max(0, j - 1)) + V(j)) / 2,
          W = -(V(j) + V(j + 1)) / 2,
          D = v0(0, -V(j), tt, W, J),
          z = -(ft(Math.max(0, j - 1)) + ft(j)) / 2,
          pt = -(ft(j) + ft(j + 1)) / 2,
          ht = v0(0, -ft(j), z, pt, J);
        ((st.x = Pt), (st.y = $), (st.rate = Zy(0, -V(j), tt, W, J)), (st.tw = Zy(0, -ft(j), z, pt, J)));
        let gt = Math.exp(D),
          dt = gt * Math.cos(ht),
          Kt = gt * Math.sin(ht),
          Ot = Pt - (dt * Y[2] - Kt * Y[3]),
          Ut = $ - (Kt * Y[2] + dt * Y[3]);
        for (let zt of p)
          ((zt.on = !1),
            (zt.me.visible = !1),
            zt.tag && (zt.tag.visible = !1),
            zt.pen && (zt.pen.visible = !1));
        let O = (zt, Ft) => {
            let wt = p[Ar(zt)];
            if (wt.on) return;
            ((wt.on = !0), (wt.idx = zt), (wt.dep = Ft));
            let mt = Math.hypot(dt, Kt),
              Dt = e.w / t.W / 60 / mt;
            ((wt.sc = mt), (wt.m0 = dt), (wt.m1 = Kt), (wt.tx = Ot), (wt.ty = Ut));
            let it = 0.85 - Ft * 0.18,
              Rt = 32 / Dt;
            ((wt.me.visible = Rt > 1),
              (wt.me.renderOrder = -Ft * 4),
              wt.u.uM.value.set(dt, Kt, Ot, Ut),
              (wt.u.uZ.value = it),
              (wt.u.uPx.value = Dt));
            {
              let xt = bt.io3((A - zt) * 1.6 + 1.4),
                Wt = Math.max(1, e.w / 1920) + 0.002,
                Xt = Math.max(1, e.h / 1080) + 0.002;
              wt.u.uExt.value.set(zt ? K(1, Wt, xt) : Wt * 1.3, zt ? K(1, Xt, xt) : Xt * 1.3);
            }
            if (wt.pen) {
              wt.pen.visible = Rt > 40;
              let xt = wt.pen.material.uniforms;
              (xt.uM.value.copy(wt.u.uM.value),
                (xt.uZ.value = it - 0.03),
                (xt.uPx.value = Dt),
                xt.uChild.value.copy(wt.u.uChild.value),
                xt.uMean.value.copy(wt.u.uMean.value),
                xt.uExt.value.copy(wt.u.uExt.value),
                (wt.pen.renderOrder = -Ft * 4 - 1));
            }
            if (wt.tag) {
              wt.tag.visible = Rt > 30;
              let xt = wt.tag.material.uniforms,
                Wt = zt + 1;
              if (wt.ver !== Wt) {
                wt.ver = Wt;
                let Xt = "v" + Wt,
                  Vt = 0.42;
                for (let St = 0; St < 4; St++) {
                  let _t = St < Xt.length ? r.indexOf(Xt[St]) : 0,
                    Yt = St < Xt.length ? c[_t] : 0;
                  (xt.uDig.value.setComponent(St, _t),
                    xt.uOff.value.setComponent(St, Vt),
                    xt.uWid.value.setComponent(St, Yt),
                    (Vt += Yt + (Yt ? 0.02 : 0)));
                }
                ((Vt += 0.4), (xt.uN.value = Vt));
                let Q = 2.5,
                  Lt = Vt * Q * 0.75,
                  [yt, It] = wt.d.tag.c;
                xt.uRect.value.set(yt * (16 - Lt / 2), It * (9 - Q / 2), Lt, Q);
              }
              (xt.uM.value.copy(wt.u.uM.value),
                (xt.uZ.value = it - 0.06),
                (wt.tag.renderOrder = -Ft * 4 - 2));
            }
          },
          I = dt,
          et = Kt,
          Tt = Ot,
          vt = Ut;
        for (let zt = 0; zt <= DA; zt++) {
          O(j + zt, zt + 1);
          let [Ft, wt, mt, Dt] = Pa[Ar(j + zt)].child,
            it = mt * Math.cos(Dt),
            Rt = mt * Math.sin(Dt);
          ((Ot += dt * Ft - Kt * wt), (Ut += Kt * Ft + dt * wt));
          let xt = dt * it - Kt * Rt;
          ((Kt = Kt * it + dt * Rt), (dt = xt));
        }
        if (j > 0) {
          let [zt, Ft, wt, mt] = Pa[Ar(j - 1)].child,
            Dt = Math.cos(-mt) / wt,
            it = Math.sin(-mt) / wt;
          ((dt = I * Dt - et * it),
            (Kt = et * Dt + I * it),
            (Ot = Tt - (dt * zt - Kt * Ft)),
            (Ut = vt - (Kt * zt + dt * Ft)),
            O(j - 1, 0));
        }
        for (let zt of _) {
          let Ft = p[zt[0]];
          for (let wt = 1; wt < zt.length; wt++) {
            let mt = zt[wt];
            if (!Ft.on) {
              mt.mesh.visible = !1;
              continue;
            }
            let Dt = (mt.home[0] - 960) / 60,
              it = (540 - mt.home[1]) / 60;
            ((mt.x = 960 + 60 * (Ft.tx + Ft.m0 * Dt - Ft.m1 * it)),
              (mt.y = 540 - 60 * (Ft.ty + Ft.m1 * Dt + Ft.m0 * it)),
              (mt.scale = Ft.sc),
              (mt.rotation = -Math.atan2(Ft.m1, Ft.m0)),
              mt.mesh.position.set(mt.x, mt.y, 0),
              mt.mesh.scale.setScalar(mt.scale),
              (mt.mesh.rotation.z = mt.rotation),
              mt.mesh.updateMatrix(),
              mt.mesh.matrixWorld.copy(mt.mesh.matrix));
          }
        }
      }
      let at = (U, j) => {
          let J = p[Ar(U)];
          if (!J.on || J.idx !== U) return !1;
          let Pt = 960 + 60 * J.tx,
            $ = 540 - 60 * J.ty,
            tt = 1920 * J.sc + j * 2,
            W = 1080 * J.sc + j * 2;
          return (k.set(Pt - tt / 2, $ - W / 2, tt, W, -Math.atan2(J.m1, J.m0)), !0);
        },
        rt = (U, j, J) => {
          j <= 0 ? (U.mesh.visible = !1) : U.show(j, J);
        };
      return {
        async init() {
          (t.r.compile(o, e.cam), (A = 0), Et(0));
          for (let U of p)
            ((U.me.visible = !0), U.tag && (U.tag.visible = !0), U.pen && (U.pen.visible = !0));
          (t.draw(o, e.cam, n), (C.u.tA.value = n.texture));
        },
        enter(U) {
          ((G = U.beat >= 3 ? Jy(U.since(3)) : 0),
            (B = !1),
            (lt = U.beat),
            (H = U.beat >= 3),
            (ot = 0),
            (A = N = Math.min(U.beat, 2) + G));
        },
        update(U) {
          if (U.beat >= 3) {
            let ht = Jy(U.since(3));
            ((G = B ? Math.max(ht, G - U.dt * 3) : ht), G <= ht && ((G = ht), (B = !1)));
          } else
            G > 0
              ? (B || ((B = !0), G > 1 && (G = 1 + ((G - 1) % t5))),
                (G = Math.max(0, G - U.dt * (1.2 + G * 3.2))))
              : (B = !1);
          ((A = U.k(1, 0.1, 2.9, Mv) + U.k(2, 0.1, 2.9, Mv) + G),
            U.dt > 1e-5 && (ot = Ct((A - N) / U.dt, -6, 6)),
            (N = A));
          let j = U.k(3, 5, 6.6, bt.out4);
          ((ut = U.k(3, 4.6, 7, bt.io3)), (p[1].u.uK.value = U.k(1, 1.6, 3.7, Mv)));
          for (let ht of p)
            ((ht.u.uT.value = U.t + 3), ht.pen && (ht.pen.material.uniforms.uT.value = U.t + 3));
          let J = { style: "rise", by: "glyph", stagger: 0.6 };
          (rt(v, U.k(0, 0.1, 1.5, bt.lin), { style: "drop", stagger: 0.7 }),
            rt(m, U.k(0, 1.1, 2.1, bt.lin), { style: "rise", by: "word" }),
            rt(g, U.k(1, 1.9, 3.2, bt.lin), J),
            rt(b, U.k(1, 2.7, 3.6, bt.lin), { style: "rise", by: "word" }),
            rt(y, U.k(1, 1.9, 2.6, bt.lin), J),
            rt(S, U.k(1, 2.2, 2.9, bt.lin), { style: "fade" }),
            rt(M, U.k(1, 2.7, 3.5, bt.lin), J),
            rt(w, U.k(1, 3.1, 3.8, bt.lin), { style: "fade" }));
          {
            let ht = U.at(2);
            ht < 1.95
              ? (E.mesh.visible = !1)
              : E.animate((gt, dt) => {
                  let Kt = gt.line,
                    Ot = Kt ? 2.95 : 1.95,
                    Ut = Kt ? 0.023 : 0.046,
                    O = bt.out4((ht - Ot - gt.j * Ut) / 0.5);
                  ((dt.dy = (1 - O) * gt.size * 1.15), (dt.clip = 1), (dt.alpha = O > 0 ? 1 : 0));
                });
          }
          (rt(T, U.k(2, 3, 3.9, bt.lin), { style: "rise", by: "word" }), Et(2.35 * ut));
          let Pt = Math.floor(A + 1e-6),
            $ = A - Pt,
            tt = 0,
            W = Pt + 1;
          (A < 1
            ? (tt = U.k(0, 2.5, 3.2, bt.lin))
            : A < 2
              ? (tt = U.k(1, 3.3, 4, bt.lin))
              : A < 3
                ? (tt = U.k(2, 3.3, 4, bt.lin))
                : (tt = Ct($ / 0.3)),
            U.dir < 0 && A % 1 > 0.001 && (tt = Math.min(tt, 1)));
          let D = Ct((1 - $) / 0.16) * (1 - 0 * j);
          (tt > 0 && at(W, K(26, 5, bt.outBack(tt, 2)) + Math.sin(U.t * 2.2) * 1.2)
            ? (k.appear(tt), k.alpha(Ct(tt * 3) * D))
            : k.alpha(0),
            U.dt > 1e-5 &&
              U.dir > 0 &&
              (tt > 0 &&
                lt < W &&
                tt < 0.9 &&
                ((lt = W), i.sfx("select", { gain: A > 3 ? 0.35 : 0.8, pitch: 1 + Math.min(0.6, A * 0.03) })),
              Math.floor(A) > Z &&
                i.sfx("pop", { gain: A > 3 ? 0.3 : 0.6, pitch: 1 + Math.min(0.8, A * 0.04) }),
              ot > 0.05 &&
                Math.floor(A + 0.85) > Math.floor(A + 0.85 - ot * U.dt) &&
                A < 4 &&
                i.sfx("whoosh", { gain: 0.7 }),
              U.beat === 3 && !H && U.since(3) > 0.3 && ((H = !0), i.sfx("riser", { gain: 0.8 }))),
            U.beat < 3 && (H = !1),
            lt > W && (lt = W - 1),
            (Z = Math.floor(A)),
            i.audio.param("speed", Ct(Math.abs(ot) / 1.6)));
          let z = C.u,
            pt = K(0.022, 0.07, Ct((Math.abs(ot) - 0.78) / 0.75)) * Ct(Math.abs(ot) * 3);
          (z.uView.value.set(e.x0, e.y0, e.w, e.h),
            z.uC.value.set(960 + 60 * st.x, 540 - 60 * st.y),
            (z.uRate.value = st.rate * ot * pt),
            (z.uTw.value = st.tw * ot * pt),
            (z.uBand.value = K(e.y1 + 30, 762, j)),
            (z.uScroll.value = A * 210 + U.t * 14),
            rt(P, U.k(3, 5.6, 7.4, bt.lin), { style: "rise", by: "glyph", stagger: 0.6 }));
        },
        render(U) {
          (t.draw(o, e.cam, n), (C.u.tA.value = n.texture), C.render(U));
          let j = Math.max(0, Math.round(((e.y1 - C.u.uBand.value) / e.h) * U.height));
          (j > 0
            ? (U.scissor.set(0, j, U.width, U.height - j),
              (U.scissorTest = !0),
              L.render(U),
              (U.scissorTest = !1),
              U.scissor.set(0, 0, U.width, U.height))
            : L.render(U),
            R.render(U));
        },
      };
    },
  };

export { n5 };
