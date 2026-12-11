/**
 * [INPUT]: 依赖 engine/gfx 的 Bn/Fe。
 * [OUTPUT]: 提供天空噪声、太阳着色器与 fb 太阳渲染器。
 * [POS]: 09-selectall 的太阳与天空层；向合成器提供太阳纹理。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Bn, Fe } from "../../engine/gfx";

var AR =
    Bn +
    `
float tv(vec2 p,float per,float sd){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); vec2 a=mod(i,per),b=mod(i+1.,per); return mix(mix(hash12(a+sd),hash12(vec2(b.x,a.y)+sd),f.x),mix(hash12(vec2(a.x,b.y)+sd),hash12(b+sd),f.x),f.y); }
float tf(vec2 u,float per,float sd){ float a=.5,s=0.; for(int k=0;k<6;k++){ s+=a*tv(u*per,per,sd+float(k)*13.1); per*=2.; a*=.5; } return s; }
void main(){ o=vec4(tf(vUv,6.,1.),tf(vUv,10.,41.),tf(vUv,7.,77.),tf(vUv,24.,133.)); }`,
  RR =
    Fe +
    `
uniform sampler2D tN; uniform vec2 uSc; uniform float uSr,uAsp,uTan,uT,uGain,uStar,uCor,uYaw,uWhite,uMw; uniform vec2 uStarShift;
vec3 stars(vec2 p){ vec3 s=vec3(0.); for(int l=0;l<2;l++){ float sc=15.+31.*float(l); vec2 g=p*sc+float(l)*17.3; vec2 id=floor(g); float h=hash12(id); if(h>.66){ vec2 f=fract(g); vec2 c=.15+.7*hash22(id+3.1); float d=length(f-c)/sc; float b=pow(hash12(id+8.7),10.)*1.1+.012; float px=uTan*2./uRes.y; float r=px*(.75+.5*b); s+=mix(vec3(1.,.8,.62),vec3(.68,.8,1.),hash12(id+5.5))*b*exp(-d*d/(r*r))*.8; } } return s; }
float ridge(float x){ x=1.-abs(x*2.-1.); return x*x; }
void main(){
  vec2 cl=vUv*2.-1.; vec2 a=vec2(cl.x*uAsp,cl.y); vec3 c=vec3(0.);
  if(uStar>0.){ vec2 sp=a*uTan+uStarShift; c+=stars(sp)*uStar; float band=exp(-pow((sp.y*.8+sp.x*.5-.2)*2.4,2.)); if(band>.02){ float mw=texture(tN,sp*vec2(.9,1.2)).r*.65+texture(tN,sp*2.7+.3).g*.35; c+=(vec3(.006,.0068,.009)*smoothstep(.34,.8,mw)+vec3(.0015,.002,.003))*band*uStar; } }
  if(uSr>0.){ vec2 p=(a-uSc)/uSr; float r=length(p); float px=2./uRes.y/uSr; vec3 S=vec3(0.); float cover=0.;
    if(r<1.+px*2.){ cover=smoothstep(1.+px,1.-px,r); float mu=sqrt(max(1.-r*r,0.)); vec3 n=vec3(p,mu); float an=uYaw+uT*.006,cy=cos(an),sy=sin(an); n=vec3(n.x*cy+n.z*sy,n.y,n.z*cy-n.x*sy);
      float T=uT*.06; vec3 w=vec3(vnoise(n*6.+T),vnoise(n*6.+31.-T),vnoise(n*6.+57.+T))-.5; 
      float big=vnoise(n*2.3+w*.4)*.6+vnoise(n*5.1+w*.8)*.4; float net=ridge(vnoise(n*17.+w*1.6+T*.6)); 
      float lod=smoothstep(.02,.006,px); float g1=vnoise(n*62.+w*3.+T*3.), g2=vnoise(n*128.+w*4.-T*4.); float gran=mix(.5,g1*.5+g2*.5,lod); float spk=ridge(vnoise(n*vec3(40.,40.,40.)+w*9.+T*2.));
      // sunspots: pairs, umbra and combed penumbra, in two bands
      float spot=0.,plg=0.; for(int i=0;i<7;i++){ float fi=float(i); float lo=fi*.83+.9*sin(fi*2.3)+.2, la=(mod(fi,2.)<.5?1.:-1.)*(.16+.26*hash11(fi+3.)); float sz=.5+.75*hash11(fi+11.); vec3 sc=normalize(vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo))); vec3 dv=n-sc; if(dot(dv,dv)<.06){ float d=length(dv*vec3(1.,1.35,1.))/sz+(g1-.5)*.02+(spk-.5)*.012; spot=max(spot,smoothstep(.040,.026,d)*.5+smoothstep(.022,.014,d)*.5); vec3 c2=normalize(sc+vec3(.07,.012,0.)*sz); float d2=length(n-c2)/sz+(g1-.5)*.022; spot=max(spot,smoothstep(.016,.009,d2)*.75); vec3 c3=normalize(sc+vec3(.045,-.028,0.)*sz); spot=max(spot,smoothstep(.011,.006,length(n-c3)/sz)*.6); plg=max(plg,exp(-dot(dv,dv)/(sz*sz)*40.)*sz); } }
      float v=.05+.38*gran+.22*net+.20*spk+.75*(big-.45); v+=smoothstep(.56,.75,big)*spk*.35; v+=plg*(.12+1.1*pow(ridge(vnoise(n*26.+w*5.)),1.5)); v*=1.-.88*spot;
      float limb=.10+.90*pow(max(mu,0.),.72); vec3 cold=vec3(.22,.018,.0015), mid=vec3(1.05,.235,.022), hot=vec3(2.6,1.35,.42);
      vec3 k=mix(cold,mid,smoothstep(.08,.58,v)); k=mix(k,hot,smoothstep(.48,1.2,v)); S=k*limb*mix(vec3(1.,.66,.45),vec3(1.),pow(max(mu,0.),.5)); S+=vec3(1.5,.42,.07)*(pow(1.-mu,9.)*.9); S*=1.12; }
    vec3 out_=vec3(0.); if(r>.985&&uCor>0.){ float ang=atan(p.y,p.x); float h=max(r-1.,0.); float au=ang*.1591549; float near=smoothstep(.5,.3,h);
      if(near>0.){ float spic=textureLod(tN,vec2(au*9.,h*3.-uT*.03),0.).a; out_+=vec3(1.5,.32,.06)*exp(-h*(52.+90.*spic))*.9;
      // prominences: nested loops anchored on the limb, and hanging curtains
      float pr=0.; for(int i=0;i<5;i++){ float fi=float(i); float a0=fi*1.31+.7*sin(fi*3.7)+.35; float wd=.045+.12*hash11(fi+2.), ht=.05+.15*hash11(fi+5.); float da=mod(ang-a0+3.14159265,6.2831853)-3.14159265; if(abs(da)<wd*1.9&&h<ht*1.6){ vec4 tn=textureLod(tN,vec2(au*3.,h*1.6-uT*.005+fi*.17),0.); vec4 t2=textureLod(tN,vec2(au*11.,h*4.-uT*.014),0.); vec2 q=vec2(da/wd,h/ht)+(tn.rg-.5)*.7+(t2.rg-.5)*.2; q.x+=q.y*.5*sin(fi*7.); float ln=length(q), al=atan(q.y,q.x); float st=textureLod(tN,vec2(al*.16-uT*.006*(mod(fi,2.)<.5?1.:-1.),ln*1.5+fi*.23),0.).b; st=pow(ridge(st),2.2); float st3=ridge(textureLod(tN,vec2(al*.4-uT*.012,ln*4.+fi*.7),0.).a); float env=exp(-pow((ln-.78)/.26,2.)); float foot=.55+.45*exp(-q.y*q.y*3.); pr+=env*(st*1.5+st3*st3*.6+.10)*foot*smoothstep(0.,.5,tn.b+.12); float lg=.5+.5*textureLod(tN,vec2(au*26.,h*2.-uT*.02),0.).b; pr+=exp(-abs(q.x)*3.)*smoothstep(1.2,.1,q.y)*lg*lg*.18; } }
      out_+=vec3(1.9,.40,.09)*pr*.75*smoothstep(1.-px,1.+.006,r)*near; }
      // corona
      float st=textureLod(tN,vec2(au+.13,r*.035-uT*.0012),0.).r; float st2=textureLod(tN,vec2(au*2.+.4,r*.09-uT*.003),0.).g; float ray=textureLod(tN,vec2(au*5.,r*.03-uT*.001),0.).b; float k=smoothstep(.34,.66,st)*1.25+.10; 
      float inner=exp(-h*6.5)*.62+exp(-h*2.2)*.10, outer=.115/pow(r,2.3)*k*(.55+.55*st2+.45*ray); out_+=(vec3(1.,.74,.48)*inner*(.7+.6*st2)+vec3(.95,.86,.76)*outer)*uCor; }
    S=mix(S,vec3(1.,.90,.74)*dot(S,vec3(.6,.5,.1))*1.7,uWhite);
    c=mix(c*(1.-smoothstep(3.,1.,r)*.9)+out_*uGain,S*uGain,cover); }
  o=vec4(c,1.);
}`;
function fb({ gfx: i }) {
  let t = i.target({ w: 512, h: 512, type: THREE.UnsignedByteType, wrap: THREE.RepeatWrapping, mips: !0 }),
    e = {
      tN: t.texture,
      uSc: new THREE.Vector2(),
      uSr: 0,
      uAsp: 1.78,
      uTan: 0.3,
      uT: 0,
      uGain: 1,
      uStar: 1,
      uCor: 1,
      uYaw: 0,
      uWhite: 0,
      uMw: 1,
      uStarShift: new THREE.Vector2(),
    },
    n = i.pass(RR, e);
  return {
    u: n.u,
    init() {
      let o = i.pass(AR);
      (o.render(t), o.dispose());
    },
    render: (o) => n.render(o),
  };
}

export { AR, RR, fb };
