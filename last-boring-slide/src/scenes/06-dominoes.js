import * as THREE from "three";
import { Ct, K, Si, bt, kt, ze } from "../engine/math.js";
import { Fe } from "../engine/gfx.js";
import { Ln } from "../engine/fonts.js";
import { Qf } from "./03-boat.js";

var ah = new THREE.Vector3();
function Bo(i, t, e, n, o, s) {
  let a = (2 * Math.PI * o) / 4,
    r = Math.max(s - 2 * o, 0),
    l = Math.PI / 4;
  (ah.copy(t), (ah[n] = 0), ah.normalize());
  let c = (0.5 * a) / (a + r),
    u = 1 - ah.angleTo(i) / l;
  return Math.sign(ah[e]) === 1 ? u * c : r / (a + r) + c + c * (1 - u);
}
var _0 = class i extends THREE.BoxGeometry {
  constructor(t = 1, e = 1, n = 1, o = 2, s = 0.1) {
    let a = o * 2 + 1;
    if (
      ((s = Math.min(t / 2, e / 2, n / 2, s)),
      super(1, 1, 1, a, a, a),
      (this.type = "RoundedBoxGeometry"),
      (this.parameters = { width: t, height: e, depth: n, segments: o, radius: s }),
      a === 1)
    )
      return;
    let r = this.toNonIndexed();
    ((this.index = null),
      (this.attributes.position = r.attributes.position),
      (this.attributes.normal = r.attributes.normal),
      (this.attributes.uv = r.attributes.uv));
    let l = new THREE.Vector3(),
      c = new THREE.Vector3(),
      u = new THREE.Vector3(t, e, n).divideScalar(2).subScalar(s),
      f = this.attributes.position.array,
      h = this.attributes.normal.array,
      d = this.attributes.uv.array,
      p = f.length / 6,
      x = new THREE.Vector3(),
      v = 0.5 / a;
    for (let m = 0, g = 0; m < f.length; m += 3, g += 2)
      switch (
        (l.fromArray(f, m),
        c.copy(l),
        (c.x -= Math.sign(c.x) * v),
        (c.y -= Math.sign(c.y) * v),
        (c.z -= Math.sign(c.z) * v),
        c.normalize(),
        (f[m + 0] = u.x * Math.sign(l.x) + c.x * s),
        (f[m + 1] = u.y * Math.sign(l.y) + c.y * s),
        (f[m + 2] = u.z * Math.sign(l.z) + c.z * s),
        (h[m + 0] = c.x),
        (h[m + 1] = c.y),
        (h[m + 2] = c.z),
        Math.floor(m / p))
      ) {
        case 0:
          (x.set(1, 0, 0), (d[g + 0] = Bo(x, c, "z", "y", s, n)), (d[g + 1] = 1 - Bo(x, c, "y", "z", s, e)));
          break;
        case 1:
          (x.set(-1, 0, 0),
            (d[g + 0] = 1 - Bo(x, c, "z", "y", s, n)),
            (d[g + 1] = 1 - Bo(x, c, "y", "z", s, e)));
          break;
        case 2:
          (x.set(0, 1, 0), (d[g + 0] = 1 - Bo(x, c, "x", "z", s, t)), (d[g + 1] = Bo(x, c, "z", "x", s, n)));
          break;
        case 3:
          (x.set(0, -1, 0),
            (d[g + 0] = 1 - Bo(x, c, "x", "z", s, t)),
            (d[g + 1] = 1 - Bo(x, c, "z", "x", s, n)));
          break;
        case 4:
          (x.set(0, 0, 1),
            (d[g + 0] = 1 - Bo(x, c, "x", "y", s, t)),
            (d[g + 1] = 1 - Bo(x, c, "y", "x", s, e)));
          break;
        case 5:
          (x.set(0, 0, -1), (d[g + 0] = Bo(x, c, "x", "y", s, t)), (d[g + 1] = 1 - Bo(x, c, "y", "x", s, e)));
          break;
      }
  }
  static fromJSON(t) {
    return new i(t.width, t.height, t.depth, t.segments, t.radius);
  }
};
var lh = Math.log(1.5),
  As = 30,
  jA = 0.01,
  ch = 1 / 8,
  y5 = 0.5,
  T0 = 9 / 16,
  uh = 1.375,
  $A = Math.asin(y5),
  b5 = (i) => jA * Math.pow(1.5, i),
  w5 = 1.5 * ch,
  ZA = w5 + y5,
  JA = (i) => i + Math.asin(Math.max(-1, Math.min(1, ZA * Math.cos(i) - w5))),
  QA = (i) => 0.32 * i + 0.68 * Math.pow(i, 2.3);
function M5(i, t, e) {
  for (let s = 0; s < As; s++) e[s] = 0;
  let n = Math.floor(i),
    o;
  (n >= As - 1 ? ((n = As - 1), (o = t)) : (o = $A * QA(i - n)), (e[n] = o));
  for (let s = n - 1; s >= 0; s--) ((o = JA(o)), (e[s] = o));
  return e;
}
var Cr = 0.5,
  bc = 1.9,
  kv = 0.47,
  rh = 0.9772,
  S5 = (bc - Cr) / kv,
  A0 = (i) => {
    if (i <= Cr) return 0;
    if (i < bc) return Math.pow((i - Cr) / (bc - Cr), S5);
    let t = 1 - ((i - bc) * (1 - rh)) / kv;
    return t <= 0.02 ? 1 + Math.log(0.02) / Math.log(rh) : 1 + Math.log(t) / Math.log(rh);
  },
  La = (i) =>
    i <= 0
      ? Cr
      : i <= 1
        ? Cr + (bc - Cr) * Math.pow(i, 1 / S5)
        : bc + (kv * (1 - Math.pow(rh, i - 1))) / (1 - rh);
var Dv = `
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
var nR = (i) => new THREE.Color(i),
  Wn = "#c4523a",
  Qe = "#f1ede4",
  Rs = "#cdc6ba",
  Pr = "#a49c90",
  Ro = "#57514a",
  hh = "#c99a66",
  B5 = "#a3a98f",
  O5 = "#8b9279",
  za = class {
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
function iR(i) {
  (i.cyl(0.0037, 0.0037, 0.135, Wn, 0.0675, 0.0034, 0, 0, 0, Math.PI / 2, 6),
    i.cyl(0.0038, 0.0038, 0.01, "#c8b98f", 0.14, 0.0034, 0, 0, 0, Math.PI / 2),
    i.cyl(0.0036, 0.0036, 0.012, "#e6a79a", 0.15, 0.0034, 0, 0, 0, Math.PI / 2),
    i.cyl(0.0037, 0.0012, 0.016, "#dcb88a", -0.008, 0.0034, 0, 0, 0, -Math.PI / 2, 12),
    i.cyl(0.0012, 1e-4, 0.0055, "#3a3633", -0.0187, 0.0034, 0, 0, 0, -Math.PI / 2, 10));
}
function oR(i, t) {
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
  ]) {
    let u = new THREE.BufferGeometry();
    (u.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)),
      u.setIndex(l),
      u.computeVertexNormals(),
      i.add(u, c));
  }
}
function V5() {
  let i = ze(11),
    t = [];
  {
    let e = new za();
    (e.push(0.019, 0, -0.0215, 0.36, 0.9), iR(e), e.pop());
    for (let [n, o, s, a, r] of [
      [-0.001, -0.0165, 0.66, 0.4, 0.3],
      [-0.0075, -0.002, 0.5, 2.2, -0.5],
      [0.004, 0.008, 0.34, 4.2, 0.75],
      [-0.0045, 0.0105, 0.3, 1, -0.8],
      [0.027, 0.0095, 0.34, 5.2, 0.8],
      [0.036, 0.014, 0.4, 2.9, -0.4],
      [0.03, -0.03, 0.7, 0.9, 0.4],
      [0.05, -0.02, 0.6, 3.3, -0.3],
      [-0.016, -0.015, 0.7, 1.7, 0.5],
    ])
      (e.push(n, -4e-4, o, a, s, r), oR(e, i), e.pop());
    for (let n = 0; n < 70; n++) {
      let o = 8e-5 + 22e-5 * i();
      e.box(
        o * 2,
        o,
        o,
        i() < 0.5 ? "#3a3633" : "#d9b587",
        -0.014 + i() * 0.04,
        o * 0.5,
        -0.012 + i() * 0.02,
        0,
        i() * 3,
        i(),
      );
    }
    (e.push(-0.075, 0, -0.036, 0.36), e.box(0.3, 0.0016, 0.03, "#e3c695", 0.15, 8e-4, 0));
    for (let n = 0; n <= 290; n++) {
      let o = n % 10 === 0 ? 0.009 : n % 5 === 0 ? 0.0065 : 0.0042;
      e.box(22e-5, 4e-5, o, "#3b352e", 0.005 + n * 0.001, 0.00163, 0.0148 - o / 2);
    }
    (e.pop(),
      e.push(0.06, 0, 0.04, -0.35, 0.8),
      e.box(0.026, 0.011, 0.017, Qe, 0, 0.0055, 0),
      e.box(0.03, 0.0114, 0.0174, Wn, 0.02, 0.0057, 0),
      e.pop(),
      e.push(0.075, 0, -0.058, 0.9),
      e.box(0.025, 0.012, 0.015, "#b9b2a6", 0, 0.006, 0),
      e.box(0.024, 0.0012, 0.009, "#8a837a", 0, 0.0125, 0),
      e.pop());
    for (let [n, o, s] of [
      [-0.03, -0.022, 0.5],
      [0.085, 0.04, 2.2],
    ])
      (e.push(n, 6e-4, o, s),
        e.tube(
          [
            [-0.012, 0, -0.004],
            [0.012, 0, -0.004],
            [0.016, 0, 0],
            [0.012, 0, 0.004],
            [-0.008, 0, 0.004],
            [-0.012, 3e-4, 0.001],
            [-0.008, 6e-4, -0.002],
            [0.008, 6e-4, -0.002],
            [0.011, 6e-4, 0],
            [0.008, 6e-4, 0.0018],
            [-0.004, 6e-4, 0.0018],
          ],
          5e-4,
          "#9a958c",
          120,
        ),
        e.pop());
    t.push({ g: e.done(), min: 0.004, max: 0.9 });
  }
  {
    let e = new za(),
      n = (s, a, r, l, c, u, f, h) => {
        (e.push(c, u, f, h),
          e.box(s, 0.004, r, l, 0, a - 0.002, 0),
          e.box(s, 0.004, r, l, 0, 0.002, 0),
          e.box(0.004, a, r, l, -s / 2 + 0.002, a / 2, 0),
          e.box(s - 0.008, a - 0.008, r - 0.01, "#ece4d3", 0.001, a / 2, 0),
          e.pop());
      };
    (n(0.24, 0.032, 0.17, Rs, 0.16, 0, -0.22, 0.2),
      n(0.22, 0.026, 0.16, "#b7b09b", 0.165, 0.032, -0.222, 0.42),
      n(0.2, 0.022, 0.145, Qe, 0.16, 0.058, -0.22, 0.1),
      n(0.25, 0.03, 0.18, Pr, 0.62, 0, 0.42, -0.5),
      n(0.21, 0.024, 0.15, Qe, 0.63, 0.03, 0.42, -0.2),
      e.push(0.42, 0, -0.3));
    let o = [
      [0, 0],
      [0.036, 0],
      [0.04, 0.004],
      [0.041, 0.095],
      [0.039, 0.096],
      [0.036, 0.012],
      [0, 0.01],
    ].map((s) => new THREE.Vector2(...s));
    (e.add(new THREE.LatheGeometry(o, 36), Qe),
      e.add(new THREE.TorusGeometry(0.027, 0.0055, 10, 24, Math.PI), Qe, 0.041, 0.05, 0, 0, 0, -Math.PI / 2),
      e.cyl(0.037, 0.037, 0.001, "#3c2417", 0, 0.083, 0),
      e.pop(),
      e.push(0.3, 0, 0.26, 0.6));
    for (let s = 0; s < 7; s++)
      e.box(
        0.21,
        4e-4,
        0.297,
        s % 2 ? "#faf7f0" : "#efeae0",
        (i() - 0.5) * 0.02,
        4e-4 + s * 5e-4,
        (i() - 0.5) * 0.02,
        0,
        (i() - 0.5) * 0.3,
        0,
      );
    (e.pop(),
      e.push(-0.12, 0, -0.2),
      e.cyl(0.04, 0.04, 0.1, Rs, 0, 0.05, 0, 0, 0, 0, 28),
      e.cyl(0.0035, 0.0035, 0.17, Wn, 0.012, 0.11, 0.006, 0.18, 0, -0.12, 6),
      e.cyl(0.0035, 0.0035, 0.16, Ro, -0.014, 0.1, 0.004, -0.1, 0, 0.16, 6),
      e.cyl(0.0035, 0.0035, 0.165, hh, 0, 0.105, -0.014, -0.16, 0, 0.05, 6),
      e.pop(),
      e.push(0.78, 0, -0.5, 0.5),
      e.cyl(0.085, 0.095, 0.022, Wn, 0, 0.011, 0, 0, 0, 0, 36),
      e.cyl(0.007, 0.007, 0.36, Wn, 0, 0.19, 0, 0, 0, 0.12),
      e.cyl(0.007, 0.007, 0.3, Wn, 0.1, 0.46, 0, 0, 0, -1),
      e.cyl(0.03, 0.085, 0.13, Wn, 0.24, 0.51, 0, 0, 0, 0.5, 28),
      e.pop(),
      t.push({ g: e.done(), min: 0.012, max: 8 }));
  }
  {
    let e = new za(),
      n = "#e9e2d5",
      o = -2.66,
      s = 0.12,
      a = (p, x, v, m) => e.box(x - p, m - v, s, n, (p + x) / 2, (v + m) / 2, o),
      r = [
        [-3.02, -1.74],
        [-1.6, -0.32],
        [-0.18, 1.1],
      ],
      l = 0.34,
      c = 2.46,
      u = 2.78;
    (a(-3.2, 2.35, 0, l),
      a(-3.2, 2.35, c, u),
      a(-3.2, -3.02, l, c),
      a(-1.74, -1.6, l, c),
      a(-0.32, -0.18, l, c),
      a(1.1, 2.35, l, c),
      a(2.35, 3.35, 2.14, u),
      a(3.35, 5, 0, u),
      e.box(8.3, 0.03, 0.2, Qe, 0.9, u + 0.015, o));
    for (let [p, x] of r) {
      let v = x - p,
        m = (p + x) / 2;
      e.box(v + 0.06, 0.05, 0.2, Qe, m, l, o + 0.02);
      for (let g of [p + 0.03, x - 0.03]) e.box(0.06, c - l, 0.07, Qe, g, (l + c) / 2, o);
      (e.box(v, 0.06, 0.07, Qe, m, c - 0.03, o), e.box(0.032, c - l, 0.05, Qe, m, (l + c) / 2, o));
      for (let g = 1; g < 4; g++) e.box(v, 0.028, 0.05, Qe, m, l + ((c - l) * g) / 4, o);
    }
    (e.box(0.07, 2.14, 0.18, Qe, 2.35, 1.07, o),
      e.box(0.07, 2.14, 0.18, Qe, 3.35, 1.07, o),
      e.box(1.07, 0.07, 0.18, Qe, 2.85, 2.14, o),
      e.push(3.32, 0, o + 0.03, -1),
      e.box(0.94, 2.09, 0.045, Wn, -0.47, 1.05, 0),
      e.add(new THREE.SphereGeometry(0.03, 14, 10), "#d8c9a0", -0.87, 1.02, 0.05));
    for (let p of [0.55, 1.5]) e.box(0.66, 0.72, 0.05, "#b8482f", -0.47, p, 0);
    (e.pop(), e.box(8.2, 0.1, 0.02, Qe, 0.9, 0.05, o + 0.07));
    let f = (p, x, v, m) => {
      e.push(p, 0, x, v);
      for (let [g, b] of [
        [-0.19, -0.19],
        [0.19, -0.19],
        [-0.19, 0.19],
        [0.19, 0.19],
      ])
        e.cyl(0.016, 0.012, 0.45, m, g, 0.225, b, b * 0.25, 0, -g * 0.25);
      e.box(0.43, 0.025, 0.42, m, 0, 0.455, 0);
      for (let g of [-0.19, 0.19]) e.cyl(0.013, 0.016, 0.43, m, g, 0.67, -0.21, -0.12, 0, 0);
      for (let g of [0.62, 0.74, 0.86]) e.box(0.41, 0.055, 0.016, m, 0, g, -0.205 - (g - 0.45) * 0.12, -0.12);
      e.pop();
    };
    (f(0.95, -1.25, 0.7, Wn),
      f(0.25, -1.6, -0.4, Qe),
      f(2.3, 1.75, 2.6, Qe),
      e.push(-1, 0, -1.92, 0.05),
      e.box(1.5, 0.035, 0.78, hh, 0, 0.735, 0));
    for (let [p, x] of [
      [-0.68, -0.32],
      [0.68, -0.32],
      [-0.68, 0.32],
      [0.68, 0.32],
    ])
      e.cyl(0.026, 0.018, 0.72, hh, p, 0.36, x);
    (e.pop(), e.push(1.75, 0, -2.4));
    for (let p of [0.02, 0.5, 1, 1.5, 1.98]) e.box(0.95, 0.025, 0.3, Qe, 0, p, 0);
    for (let p of [-0.47, 0.47]) e.box(0.025, 2, 0.3, Qe, p, 1, 0);
    let h = -0.42;
    for (let p = 0; p < 4; p++)
      for (h = -0.43; h < 0.38;) {
        let x = 0.018 + i() * 0.035,
          v = 0.24 + i() * 0.16,
          m = i();
        (e.box(
          x,
          v,
          0.2,
          m < 0.08 ? Wn : m < 0.5 ? Rs : m < 0.75 ? Qe : Pr,
          h + x / 2,
          0.035 + [0, 0.48, 0.98, 1.48][p] + v / 2,
          0.02,
        ),
          (h += x + 0.003),
          i() < 0.12 && (h += 0.12));
      }
    (e.pop(), e.push(1.35, 0, -1.9), e.cyl(0.17, 0.13, 0.34, Qe, 0, 0.17, 0, 0, 0, 0, 28));
    for (let p = 0; p < 15; p++) {
      let x = p * 2.4,
        v = 0.55 + i() * 0.75,
        m = 0.18 + i() * 0.3;
      (e.tube(
        [
          [0, 0.3, 0],
          [Math.cos(x) * m * 0.3, 0.3 + v * 0.5, Math.sin(x) * m * 0.3],
          [Math.cos(x) * m, 0.3 + v, Math.sin(x) * m],
        ],
        0.007,
        O5,
        10,
      ),
        e.add(
          new THREE.SphereGeometry(0.13, 10, 7).scale(1, 0.16, 0.5),
          B5,
          Math.cos(x) * m * 1.2,
          0.3 + v,
          Math.sin(x) * m * 1.2,
          0,
          -x,
          0.5,
        ));
    }
    (e.pop(),
      e.push(3.9, 0, -1.9),
      e.cyl(0.16, 0.16, 0.02, Ro, 0, 0.01, 0),
      e.cyl(0.012, 0.012, 1.6, Ro, 0, 0.8, 0),
      e.cyl(0.17, 0.24, 0.3, Qe, 0, 1.66, 0, 0, 0, 0, 30),
      e.pop());
    let d = (p, x, v, m, g = 1) => {
      (e.push(p, 0, x, v, g),
        e.add(new THREE.SphereGeometry(0.11, 18, 14).scale(1, 1.18, 1), m, 0, 1.62, 0),
        e.add(new THREE.CapsuleGeometry(0.17, 0.42, 6, 16).scale(1, 1, 0.62), m, 0, 1.17, 0));
      for (let b of [-0.09, 0.09])
        e.add(new THREE.CapsuleGeometry(0.075, 0.68, 5, 12), m, b, 0.43, b * 0.6, b * 0.9, 0, 0);
      for (let b of [-0.23, 0.23])
        e.add(new THREE.CapsuleGeometry(0.048, 0.5, 5, 10), m, b, 1.12, 0, b * 0.5, 0, b * 0.35);
      e.pop();
    };
    (d(4.35, -1.75, 0.3, Qe),
      d(5.8, -2.9, 0.4, Rs),
      d(6.3, -3.1, -0.3, Wn),
      d(7.6, 3.6, -1, Qe, 0.62),
      d(8, 3.8, -1.2, Qe),
      t.push({ g: e.done(), min: 0.006, max: 40 }));
  }
  {
    let e = new za(),
      n = (r, l, c, u, f, h, d, p) => {
        (e.push(r, 0, l, c), e.box(u, h, f, p, 0, h / 2, 0));
        let x = f * 0.42,
          v = new THREE.Shape();
        (v.moveTo(-f / 2 - 0.35, 0),
          v.lineTo(f / 2 + 0.35, 0),
          v.lineTo(0, x),
          v.closePath(),
          e.add(
            new THREE.ExtrudeGeometry(v, { depth: u + 0.5, bevelEnabled: !1 }),
            d,
            -u / 2 - 0.25,
            h,
            0,
            0,
            Math.PI / 2,
            0,
          ));
        for (let m = 0; m < Math.round(u / 2.6); m++)
          for (let g of [1.5, 4.1]) {
            if (g > h - 0.8) continue;
            let b = -u / 2 + 1.3 + (m * (u - 2.6)) / Math.max(1, Math.round(u / 2.6) - 1);
            (e.box(0.95, 1.25, 0.12, "#8e887e", b, g, f / 2),
              e.box(1.15, 0.08, 0.2, Qe, b, g - 0.66, f / 2 + 0.03),
              e.box(0.06, 1.25, 0.14, Qe, b, g, f / 2 + 0.01),
              e.box(0.95, 1.25, 0.12, "#8e887e", b, g, -f / 2));
          }
        (e.box(0.9, 1.6, 0.9, Rs, u * 0.28, h + x * 0.9, f * 0.12),
          e.box(1, 2.1, 0.14, Wn, -0.2, 1.05, f / 2 + 0.02),
          e.pop());
      };
    (n(12, -14, 0.05, 10, 7.5, 5.6, Wn, Qe),
      n(26.5, -19, -0.06, 11, 8, 5.8, Pr, Qe),
      n(50, -36, 0.1, 9, 7, 5.4, Rs, Qe),
      n(38, -25, 0, 12, 8, 6.2, Rs, "#e7dfd0"),
      n(-13, 12, 0.9, 9, 7, 5, Pr, Qe));
    let o = (r, l, c, u) => {
      (e.push(r, 0, l, c),
        e.box(4.2, 0.62, 1.72, u, 0, 0.62, 0),
        e.box(2.3, 0.52, 1.5, u, -0.2, 1.18, 0),
        e.box(2, 0.4, 1.54, "#5f5a54", -0.2, 1.18, 0));
      for (let f of [-1.3, 1.3])
        for (let h of [-0.8, 0.8]) e.cyl(0.33, 0.33, 0.22, "#33302d", f, 0.33, h, Math.PI / 2, 0, 0, 18);
      e.pop();
    };
    (o(16, -8.4, 0.1, Wn),
      o(21.5, -9.4, -0.05, Qe),
      o(9.2, -6.6, 0.6, Rs),
      o(27, -12.4, 0.02, Qe),
      o(17, 8.6, 0.1, Rs));
    for (let r = 0; r < 9; r++) {
      let l = 7 + r * 5.2,
        c = -(0.42 * l + 2.2);
      (e.cyl(0.05, 0.075, 5.4, Ro, l, 2.7, c, 0, 0, 0, 10),
        e.cyl(0.035, 0.035, 1.2, Ro, l, 5.35, c + 0.55, Math.PI / 2, 0, 0, 8),
        e.box(0.22, 0.1, 0.5, Qe, l, 5.33, c + 1.1));
    }
    for (let r = 0; r < 46; r++) {
      let l = -8 + r * 0.55;
      e.box(0.07, 0.95, 0.03, Qe, l, 0.48, -8.6 + Math.sin(r) * 0.01);
    }
    (e.box(25, 0.06, 0.04, Qe, 4.5, 0.74, -8.62), e.box(25, 0.06, 0.04, Qe, 4.5, 0.3, -8.62));
    let s = (r, l, c) => {
      e.push(r, 0, l, c);
      for (let u of [-0.7, 0.7])
        (e.box(0.07, 0.44, 0.42, Ro, u, 0.22, 0), e.box(0.07, 0.4, 0.06, Ro, u, 0.62, -0.2, -0.15));
      for (let u = 0; u < 4; u++) e.box(1.7, 0.03, 0.09, hh, 0, 0.455, -0.16 + u * 0.11);
      for (let u = 0; u < 3; u++) e.box(1.7, 0.09, 0.03, hh, 0, 0.58 + u * 0.12, -0.2 - u * 0.017, -0.15);
      e.pop();
    };
    (s(8.2, 5.2, 3),
      s(13.5, 7.6, 3.2),
      e.push(11.2, 0, 6.3),
      e.cyl(0.2, 0.2, 1.25, Wn, 0, 0.68, 0),
      e.cyl(0.23, 0.23, 0.12, Wn, 0, 1.33, 0),
      e.add(new THREE.SphereGeometry(0.22, 18, 10).scale(1, 0.5, 1), Wn, 0, 1.38, 0),
      e.cyl(0.24, 0.24, 0.1, Ro, 0, 0.05, 0),
      e.box(0.24, 0.04, 0.03, Ro, 0, 1.15, 0.2),
      e.pop());
    let a = (r, l, c) => {
      e.push(r, 0.34, l, c);
      for (let f of [-0.52, 0.52]) {
        e.add(new THREE.TorusGeometry(0.33, 0.022, 8, 32), Ro, f, 0, 0);
        for (let h = 0; h < 4; h++) e.cyl(0.004, 0.004, 0.64, Pr, f, 0, 0, 0, 0, h * 0.785, 5);
      }
      let u = (f, h, d, p) => {
        let x = d - f,
          v = p - h;
        e.cyl(0.022, 0.022, Math.hypot(x, v), Wn, (f + d) / 2, (h + p) / 2, 0, 0, 0, Math.atan2(-x, v), 8);
      };
      (u(-0.52, 0, -0.15, 0.5),
        u(-0.15, 0.5, 0.38, 0.52),
        u(0.38, 0.52, 0, -0.05),
        u(0, -0.05, -0.15, 0.5),
        u(-0.52, 0, 0, -0.05),
        u(0.52, 0, 0.36, 0.66),
        e.box(0.05, 0.04, 0.5, Ro, 0.34, 0.68, 0),
        e.box(0.26, 0.05, 0.12, Ro, -0.18, 0.58, 0),
        e.pop());
    };
    (a(6.6, 4.6, 0.25), a(9.9, 5.9, -0.1));
    for (let r = 0; r < 16; r++) {
      let l = 6 + r * 1.75,
        c = 0.42 * l + 3 + (r % 3) * 0.2;
      e.box(0.9, 0.42, 0.9, r % 5 ? Qe : Rs, l, 0.21, c);
    }
    t.push({ g: e.done(), min: 0.25, max: 260 });
  }
  {
    let e = new za(),
      n = (a, r, l, c, u) => {
        e.push(a, 0, r, l);
        let f = Math.round(c / 4);
        for (let [h, d] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ])
          e.box(0.35, c, 0.35, u, h, c / 2, d);
        for (let h = 0; h < f; h++) {
          let d = ((h + 0.5) * c) / f;
          (e.box(2.6, 0.2, 0.2, u, 0, d, 1, 0, 0, h % 2 ? 0.95 : -0.95),
            e.box(2.6, 0.2, 0.2, u, 0, d, -1, 0, 0, h % 2 ? -0.95 : 0.95),
            e.box(0.2, 0.2, 2.6, u, 1, d, 0, h % 2 ? 0.95 : -0.95));
        }
        (e.box(56, 0.4, 0.4, u, 17, c + 1, -0.9),
          e.box(56, 0.4, 0.4, u, 17, c + 1, 0.9),
          e.box(50, 0.4, 0.4, u, 16, c + 3.2, 0));
        for (let h = 0; h < 18; h++)
          e.box(0.2, 2.6, 0.2, u, -8 + h * 2.9, c + 2, 0.4, 0.3, 0, h % 2 ? 0.7 : -0.7);
        (e.box(5, 3.4, 2.6, Pr, -9, c, 0),
          e.box(0.4, 10, 0.4, u, 0, c + 5, 0),
          e.box(46, 0.16, 0.16, u, 22, c + 6, 0, 0, 0, -0.145),
          e.box(0.12, 26, 0.12, Ro, 34, c - 12, 0),
          e.box(5, 0.8, 2, Pr, 34, c - 25, 0),
          e.box(2.6, 2.8, 2.6, Qe, 0, c + 0.4, 2),
          e.pop());
      };
    (n(74, -62, -0.5, 58, Wn),
      n(150, -120, 0.9, 82, Wn),
      n(330, -300, 0.3, 110, "#e7e1d6"),
      ((a, r, l) => {
        e.push(a, 0, r, 0.3);
        let c = 0;
        ([
          [62, 0.22],
          [54, 0.16],
          [45, 0.14],
          [36, 0.12],
          [27, 0.11],
          [18, 0.09],
          [9, 0.07],
          [4, 0.09],
        ].forEach(([f, h], d) => {
          let p = l * h;
          for (let x = 0; x < 3; x++) {
            let v = x * 2.094 + d * 0.35;
            e.cyl(
              f * 0.42,
              f * 0.44,
              p * (1 - 0.13 * x * (d < 6 ? 1 : 0)),
              x === 0 ? "#f4efe6" : "#e9e3d8",
              Math.cos(v) * f * 0.46,
              c + (p * (1 - 0.13 * x * (d < 6 ? 1 : 0))) / 2,
              Math.sin(v) * f * 0.46,
              0,
              v,
              0,
              10,
            );
          }
          (e.cyl(f * 0.44, f * 0.46, p, "#f4efe6", 0, c + p / 2, 0, 0, 0, 0, 10), (c += p));
        }),
          e.cyl(0.6, 2.2, l * 0.06, Wn, 0, c + l * 0.03, 0, 0, 0, 0, 8),
          e.pop());
      })(2150, -1060, 828));
    let s = (a, r, l) => {
      e.push(a, 0, r);
      for (let [c, u] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        let f = [];
        for (let h = 0; h <= 8; h++) {
          let d = h / 8,
            p = l * 0.19 * Math.pow(1 - d, 2.1) + l * 0.006;
          f.push([c * p, d * l, u * p]);
        }
        e.tube(f, l * 0.0085, Wn, 24);
      }
      for (let c of [0.19, 0.37, 0.62]) {
        let u = l * 0.19 * Math.pow(1 - c, 2.1) + l * 0.012;
        e.box(u * 2.3, l * 0.016, u * 2.3, Wn, 0, l * c, 0);
      }
      (e.cyl(0.6, 1.6, l * 0.1, Qe, 0, l * 1.04, 0), e.pop());
    };
    (s(640, -560, 330), s(2480, -640, 300), t.push({ g: e.done(), min: 3, max: 1e5 }));
  }
  return t;
}
function G5() {
  let i = ze(5),
    t = [],
    e = new THREE.Color(),
    n = ["#f2eee5", "#e9e3d7", "#dfd8ca", "#d3cabb", "#efe9de", "#e4dccd", "#cfc5b6", "#e9d9c4"],
    o = (p, x, v, m, g, b, y) => t.push([p, x, v, m, g, b, y || n[(i() * n.length) | 0], i()]),
    s = (p, x, v) =>
      p > 1800 + v ? !0 : p < 0 ? Math.abs(x) > 14 + v || p < -30 : Math.abs(x) > 0.4 * p + 7 + v,
    a = (p, x) =>
      x > 0 && p < 1700
        ? Math.max(0, 0.022 * p + 0.085 * x)
        : p < 60 && x < -30
          ? Math.hypot(p, x) * 0.27
          : 1e9;
  for (let p = -8; p < 17; p++)
    for (let x = -14; x < 14; x++) {
      let v = (p + 0.5) * 26,
        m = (x + 0.5) * 26,
        g = Math.hypot(v, m);
      if (g > 420 || Math.max(Math.abs(v - 4), Math.abs(m)) < 34 || !s(v, m, 12) || i() < 0.1) continue;
      let b = i() < 0.4 ? 2 : 1;
      for (let y = 0; y < b; y++) {
        let S = b === 1 ? 12 + i() * 7 : 8 + i() * 1.5,
          M = 11 + i() * 7,
          w = Ct(g / 260),
          E = 7 + i() * 9 + w * i() * 34;
        ((E = Math.min(E, a(v, m))),
          !(E < 5) &&
            (o(
              v + (b === 1 ? (i() - 0.5) * 3 : (y - 0.5) * 10),
              m + (i() - 0.5) * 3,
              S,
              E,
              M,
              0,
              i() < 0.05 ? "#c4624c" : null,
            ),
            E > 24 && m < 0 && i() < 0.6 && o(v, m, S * 0.6, E + 4 + i() * 6, M * 0.6, 0)));
      }
    }
  for (let p = -36; p < 78; p++)
    for (let x = -48; x < 40; x++) {
      let v = (p + 0.5) * 70,
        m = (x + 0.5) * 70;
      if (Math.hypot(v, m) < 450 || !s(v, m, 34)) continue;
      let b = Math.hypot(v - 1400, m);
      if (b > 3300 + 700 * Math.sin(Math.atan2(m, v - 1400) * 5) || i() < 0.06 + 12e-5 * b) continue;
      let y =
          Math.exp(-((v - 2300) ** 2 + (m + 1150) ** 2) / 56e4) +
          0.5 * Math.exp(-((v - 2900) ** 2 + (m - 900) ** 2) / 16e4) +
          0.6 * Math.exp(-((v - 500) ** 2 + (m + 520) ** 2) / 6e4),
        S = y > 0.35 ? 1 : i() < 0.5 ? 2 : 1;
      for (let M = 0; M < S; M++) {
        let w = S === 1 ? 26 + i() * 24 : 18 + i() * 8,
          E = 24 + i() * 26,
          T = 10 + i() * i() * 46 + y * (30 + i() * i() * 330);
        if (((T = Math.min(T, a(v, m))), T < 5)) continue;
        let _ = Math.hypot(v - 3200, m - 1984);
        (_ < 1100 && (T = Math.min(T, 12 + _ * 0.05 * (0.4 + i() * 0.6))),
          v > 1700 && Math.abs(m) < 420 && (T = Math.min(T, 16 + i() * 34)));
        let R = v + (S === 1 ? (i() - 0.5) * 8 : (M - 0.5) * 34),
          L = m + (i() - 0.5) * 8;
        (o(R, L, w, T, E, 0, i() < 0.02 ? "#c4624c" : null),
          T > 70 &&
            (o(R, L, w * 0.74, T * (1.12 + i() * 0.2), E * 0.74, 0),
            i() < 0.5 && o(R, L, w * 0.42, T * (1.3 + i() * 0.3), E * 0.42, 0)));
      }
    }
  let r = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    l = new THREE.InstancedMesh(r, null, t.length);
  l.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(t.length * 3), 3);
  let c = new Float32Array(t.length * 4),
    u = new THREE.Matrix4(),
    f = new THREE.Quaternion(),
    h = new THREE.Vector3(),
    d = new THREE.Vector3();
  return (
    t.forEach((p, x) => {
      (u.compose(h.set(p[0], 0, p[1]), f.identity(), d.set(p[2], p[3], p[4])),
        l.setMatrixAt(x, u),
        e.set(p[6]),
        l.instanceColor.setXYZ(x, e.r, e.g, e.b),
        c.set([p[2], p[3], p[4], p[7]], x * 4));
    }),
    r.setAttribute("iB", new THREE.InstancedBufferAttribute(c, 4)),
    (l.frustumCulled = !1),
    l
  );
}
function q5() {
  let i = ze(9),
    t = [],
    e = (c, u) => c < 0 || Math.abs(u) > 0.42 * c + 2.2,
    n = (c, u) => (u > 0 ? (0.12 + (0.2 * u) / Math.max(c, 1)) * c * 0.8 + 0.6 : 99);
  for (let c = 0; c < 900 && t.length < 190; c++) {
    let u = -26 + i() * 70,
      f = -34 + i() * 60;
    if (
      Math.hypot(u, f) < 9 ||
      !e(u, f) ||
      (Math.abs(u - 12) < 7 && Math.abs(f + 14) < 6) ||
      (Math.abs(u - 26.5) < 8 && Math.abs(f + 19) < 6.5) ||
      (f < -2 && f > -11 && u > 6 && u < 30) ||
      (u < 7 && f < -5) ||
      (f > 1 && u > -7)
    )
      continue;
    let h = Math.min(3 + i() * 4.5, n(u, f));
    t.push([u, f, h]);
  }
  for (let c = 0; c < 16; c++) {
    let u = 6 + c * 1.75,
      f = 0.42 * u + 3 + (c % 3) * 0.2;
    t.push([u, f, 1.15 + 0.35 * i()]);
  }
  for (let c = 0; c < 150; c++) {
    let u = 5 + i() * 24,
      f = 0.42 * u + 4.5 + i() * 12,
      h = 0.3 + i() * 0.6;
    t.push([u, f, h, -0.3 * h]);
  }
  for (let c = 0; c < 26; c++) {
    let u = 8 + i() * 34,
      f = -(0.42 * u + 9 + i() * 13);
    (Math.abs(u - 12) < 7 && Math.abs(f + 14) < 6) || t.push([u, f, 3 + i() * 3.5]);
  }
  for (let c = 0; c < 2600; c++) {
    let u = -400 + i() * 5e3,
      f = -2600 + i() * 4600;
    if (Math.hypot(u, f) < 60 || (u < 1800 && !e(u, f - Math.sign(f) * 8))) continue;
    let h = Math.abs(((((u / 70) % 1) + 1) % 1) - 0.5),
      d = Math.abs(((((f / 70) % 1) + 1) % 1) - 0.5);
    Math.max(h, d) < 0.4 || t.push([u, f, 7 + i() * 8]);
  }
  let o = new THREE.Matrix4(),
    s = new THREE.Quaternion(),
    a = new THREE.Euler(),
    r = new THREE.Color(),
    l = (c, u) => {
      let f = new za(),
        h = new THREE.IcosahedronGeometry(0.36, u),
        d = h.attributes.position,
        p = h.attributes.normal;
      for (let v = 0; v < d.count; v++) {
        let m = d.getX(v),
          g = d.getY(v),
          b = d.getZ(v),
          y = 1 + 0.09 * Math.sin(m * 17 + g * 9) * Math.sin(b * 15 + g * 7);
        ((m *= y), (g *= y * 1.05), (b *= y), d.setXYZ(v, m, g, b));
        let S = Math.hypot(m, g, b);
        p.setXYZ(
          v,
          m / S + 0.25 * Math.sin(b * 22 + g * 13),
          g / S + 0.2 * Math.sin(m * 19),
          b / S + 0.25 * Math.sin(m * 21 + g * 15),
        );
      }
      (f.add(h, "#ffffff", 0, 0.64, 0),
        f.cyl(0.02, 0.03, 0.4, "#8a6a48", 0, 0.18, 0, 0, 0, 0, u > 1 ? 6 : 3));
      let x = new THREE.InstancedMesh(f.done(), null, c.length);
      return (
        (x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c.length * 3), 3)),
        c.forEach((v, m) => {
          let g = v[2] * (0.75 + i() * 0.4);
          (o.compose(
            new THREE.Vector3(v[0], v[3] || 0, v[1]),
            s.setFromEuler(a.set(0, i() * 6, 0)),
            new THREE.Vector3(g, v[2], g),
          ),
            x.setMatrixAt(m, o),
            r.set(i() < 0.5 ? B5 : i() < 0.6 ? O5 : "#b0b29a").offsetHSL(0, 0, (i() - 0.5) * 0.06),
            x.instanceColor.setXYZ(m, r.r, r.g, r.b));
        }),
        (x.frustumCulled = !1),
        x
      );
    };
  return [
    l(
      t.filter((c) => Math.hypot(c[0], c[1]) < 60),
      2,
    ),
    l(
      t.filter((c) => Math.hypot(c[0], c[1]) >= 60),
      1,
    ),
  ];
}
function W5() {
  let e = [],
    n = [],
    o = (l, c) => {
      let u = Math.sin(l * 127.1 + c * 311.7) * 43758.5453;
      return u - Math.floor(u);
    },
    s = (l, c) => {
      let u = Math.floor(l),
        f = Math.floor(c),
        h = l - u,
        d = c - f;
      return (
        (h = h * h * (3 - 2 * h)),
        (d = d * d * (3 - 2 * d)),
        K(K(o(u, f), o(u + 1, f), h), K(o(u, f + 1), o(u + 1, f + 1), h), d)
      );
    },
    a = (l, c) => {
      let u = 0,
        f = 0.55,
        h = 1,
        d = 1;
      for (let p = 0; p < 6; p++) {
        let x = 1 - Math.abs(s(l * h + p * 7.3, c * h + p * 3.1) * 2 - 1);
        ((x *= x), (u += x * f * d), (d = Math.min(1, x * 1.6)), (f *= 0.5), (h *= 2.07));
      }
      return u;
    };
  for (let l = 0; l <= 46; l++)
    for (let c = 0; c <= 260; c++) {
      let u = (c / 260) * Math.PI * 2,
        f = l / 46,
        h = K(4300, 17e3, Math.pow(f, 1.3)),
        d = 1500 + Math.cos(u) * h,
        p = Math.sin(u) * h,
        x =
          Ct((h - 4700) / 3200) *
          (1 - 0.35 * f) *
          K(0.42, 1, Ct(0.5 - 0.5 * Math.cos(u - 0.55) + 0.35 * s(u * 2 + 3, 1))),
        v = -60 + a(d / 3e3 + 11, p / 3e3 + 4) * 2500 * x * x + x * 120;
      e.push(d, v, p);
    }
  for (let l = 0; l < 46; l++)
    for (let c = 0; c < 260; c++) {
      let u = l * 261 + c,
        f = u + 260 + 1;
      n.push(u, u + 1, f, f, u + 1, f + 1);
    }
  let r = new THREE.BufferGeometry();
  return (
    r.setAttribute("position", new THREE.Float32BufferAttribute(e, 3)),
    r.setIndex(n),
    r.computeVertexNormals(),
    r
  );
}
var Ia = [
    [0, 0.1, 0.62, 4.2, 1.72, 0.86, 0, 36, 0.03],
    [3, 0.1, 0.72, 4, 1.8, 0.86, 0, 36, 0.024],
    [7, -0.25, 1.25, 3.7, 1.8, 0.74, 0, 38, 0.017],
    [10.5, -0.75, 1.75, 3.7, 1.75, 0.66, 0, 40, 0.011],
    [13.5, 0.15, 0.95, 4.2, 1.85, 0.86, 0, 39, 0.008],
    [16.5, -0.55, 0.5, 3.9, 1.85, 0.95, 0, 41, 0.006],
    [19, -0.95, 0.8, 3.7, 1.85, 0.95, 0, 41, 0.004],
    [22, -0.95, 1.62, 3.8, 1.85, 0.78, 0, 42, 0.003],
    [25, 0.25, 0.95, 4.3, 1.85, 0.86, 0, 39, 0.002],
    [27, 1.15, 0.5, 4.2, 2, 0.86, 0, 39, 0.0015],
    [28.2, 2.1, 0.22, 3.1, 1.7, 0.66, 0, 39, 0.001],
    [29, 2.62, 0.075, 1.62, 0.86, 0.47, 0, 41, 8e-4],
  ],
  sR = (i, t) => {
    let e = 0;
    for (; e < Ia.length - 2 && Ia[e + 1][0] < i;) e++;
    let n = Ia[Math.max(0, e - 1)],
      o = Ia[e],
      s = Ia[e + 1],
      a = Ia[Math.min(Ia.length - 1, e + 2)],
      r = Ct((i - o[0]) / (s[0] - o[0])),
      l = s[0] - o[0],
      c = r * r,
      u = c * r;
    for (let f = 1; f < 9; f++) {
      let h = e === 0 ? 0 : ((s[f] - n[f]) / (s[0] - n[0])) * l,
        d = e === Ia.length - 2 ? (s[f] - o[f]) * 0.9 : ((a[f] - o[f]) / (a[0] - o[0])) * l;
      t[f - 1] = (2 * u - 3 * c + 1) * o[f] + (u - 2 * c + r) * h + (-2 * u + 3 * c) * s[f] + (u - c) * d;
    }
    return t;
  },
  aR = [0, 2, 4, 7, 9],
  rR = (i) => -(Math.floor(i / 5) * 12 + ((12 - aR[4 - (i % 5)]) % 12)),
  Na = La(29),
  dh = Math.PI / 180,
  X5 = {
    id: "dominoes",
    title: "Thirty steps",
    enterWith: "flaps",
    hud: { color: (i) => (i.p[1] > 0.52 ? "#2b241c" : "#ffffff"), font: "monoMed", alpha: 0.85 },
    beats: [
      { dur: 4, hold: 3, delay: 1.4, page: "433,494,437" },
      { dur: 14, hold: 4, page: "1,134,903,170" },
      { dur: 5, hold: 1.2, page: "7,778,742,049" },
    ],
    notes: [
      "Here is why people who study this expect it to be sudden. Suppose each AI can build the next one, and the next one is only one and a half times better. That does not sound like much.",
      "A real domino can knock over one that is one and a half times its size. The first is a centimetre tall. Ten steps later it is thirty-eight centimetres. Twenty steps, twenty-two metres. Step thirty is 1.28 kilometres, taller than any building on Earth.",
      "Nothing changed between the steps. Same push, same ratio, thirty times.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.r,
        o = t.target({ samples: 4, depthTexture: !0 }),
        s = t.target({ scale: 0.5, type: THREE.UnsignedByteType }),
        a = t.target({ scale: 0.5, type: THREE.UnsignedByteType }),
        r = t.target({ scale: 0.5 }),
        l = t.target({}),
        c = t.target({ scale: 0.5 }),
        u = t.target({}),
        f = 2048,
        h = new THREE.WebGLRenderTarget(f, f, {
          type: THREE.FloatType,
          format: THREE.RedFormat,
          minFilter: THREE.NearestFilter,
          magFilter: THREE.NearestFilter,
          generateMipmaps: !1,
        });
      ((h.depthTexture = new THREE.DepthTexture(f, f, THREE.UnsignedIntType)),
        (h.depthTexture.compareFunction = THREE.LessEqualCompare),
        (h.depthTexture.minFilter = h.depthTexture.magFilter = THREE.LinearFilter));
      let d = new THREE.Scene(),
        p = new THREE.Group(),
        x = new THREE.PerspectiveCamera(36, 1, 0.035, 1500),
        v = new THREE.OrthographicCamera();
      (d.add(p), x.layers.enableAll(), v.layers.set(1), x.position.set(0, 5, 20), x.updateMatrixWorld());
      let m = {
        uFa: 0,
        uFr: 0,
        uS: 1,
        uFog: 0.01,
        uGob: 0,
        uT: 0,
        uPx: 1,
        uOut: 0,
        uSkyT: 0,
        uL: new THREE.Vector3(),
        uSun: new THREE.Vector3(),
        uSky: new THREE.Vector3(),
        uBounce: new THREE.Vector3(),
        tSh: h.depthTexture,
        tShZ: h.texture,
        uShM: new THREE.Matrix4(),
        uShP: new THREE.Vector4(),
      };
      for (let Q in m) m[Q] = { value: m[Q] };
      let g = (Q, Lt = {}, yt = {}, It = THREE.FrontSide) =>
          new THREE.ShaderMaterial({
            vertexShader: E5,
            fragmentShader: Q,
            glslVersion: THREE.GLSL3,
            uniforms: { ...m, ...yt },
            defines: Lt,
            side: It,
          }),
        b = (Q) => (Q.layers.enable(1), Q),
        y = new THREE.ShaderMaterial({
          vertexShader: z5,
          fragmentShader: L5,
          glslVersion: THREE.GLSL3,
          side: THREE.DoubleSide,
        }),
        S = [],
        M,
        w,
        E,
        T,
        _,
        R,
        L,
        k,
        P,
        C,
        A,
        N = new Float64Array(As),
        G = new THREE.Matrix4(),
        B = new THREE.Quaternion(),
        ot = new THREE.Quaternion(),
        ut = new THREE.Vector3(0, 1, 0),
        lt = new THREE.Vector3(0, 0, 1),
        Z = new THREE.Vector3(),
        H = new THREE.Vector3(),
        Y = new Float64Array(8),
        q = new THREE.Vector3(),
        st = new THREE.Vector3(),
        ct = new THREE.Vector3(),
        V = new THREE.Vector3(),
        ft = (() => {
          let Q = ze(21);
          return Array.from({ length: As }, (Lt, yt) =>
            yt === 0 || yt === 29 ? [0, 0] : [(Q() - 0.5) * 0.05, (Q() - 0.5) * 0.05],
          );
        })(),
        nt = i.overlay(),
        Mt = "#2a221a",
        Et = i.text(
          `Say each AI builds
a successor
1.5 times better.`,
          { x: 118, y: 104, size: 76, font: "display", color: Mt, leading: 1.2 },
        ),
        at = [
          [1, "1 cm", 0],
          [10, "38 cm", 9],
          [20, "22 m", 19],
          [30, "1.3 km", 29],
        ].map(([Q, Lt, yt]) => ({
          k: yt,
          a: i.text(String(Q), { x: 118, y: 96, size: 236, font: "display", color: Mt, leading: 1 }),
          b: i.text(Lt, { x: 128, y: 336, size: 72, font: "display", color: Mt, leading: 1 }),
        })),
        rt = i.text("Thirty steps.", { x: 118, y: 130, size: 98, font: "display", color: Mt }),
        U = new i.SelectBox({ handle: 10, line: 2.8 });
      (nt.add(Et, rt, U), at.forEach((Q) => nt.add(Q.a, Q.b)));
      let j = {
          uL: m.uL,
          uOut: m.uOut,
          uSkyT: m.uSkyT,
          uR: { value: new THREE.Vector3() },
          uU: { value: new THREE.Vector3() },
          uF: { value: new THREE.Vector3() },
          uCl: { value: 0 },
        },
        J = new THREE.BufferGeometry();
      J.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
      );
      let Pt = new THREE.Mesh(
        J,
        new THREE.ShaderMaterial({
          vertexShader: P5,
          fragmentShader: C5,
          glslVersion: THREE.GLSL3,
          uniforms: j,
          depthWrite: !1,
        }),
      );
      ((Pt.frustumCulled = !1), (Pt.renderOrder = 1e3), d.add(Pt));
      let $ = { value: new THREE.Vector2(x.near, x.far) },
        tt = t.pass(I5, { tD: o.depthTexture, uNF: $, uTan: new THREE.Vector2(), uRad: 0.3, uFull: 120 }),
        W = t.pass(N5, { tA: s.texture, tD: o.depthTexture, uNF: $ }),
        D = t.pass(F5, {
          tA: o.texture,
          tD: o.depthTexture,
          tO: a.texture,
          tU: r.texture,
          uNF: $,
          uFoc: 4,
          uAp: 0.02,
          uMaxC: 0.02,
          uAoK: 1,
        }),
        z = t.pass(k5, { tA: l.texture, uMaxC: 0.02 }),
        pt = t.pass(D5, { tA: l.texture, tB: c.texture }),
        ht = t.pass(
          Fe +
            "void main(){ vec2 p=vUv*8.; vec2 w=vec2(8.); float s=0.,a=.5,f=1.; for(int i=0;i<5;i++){ vec2 q=p*f; vec2 m=w*f; vec2 ii=floor(q),ff=fract(q); ff=ff*ff*(3.-2.*ff); float v=mix(mix(hash12(mod(ii,m)+float(i)*19.),hash12(mod(ii+vec2(1,0),m)+float(i)*19.),ff.x),mix(hash12(mod(ii+vec2(0,1),m)+float(i)*19.),hash12(mod(ii+vec2(1,1),m)+float(i)*19.),ff.x),ff.y); s+=a*v; a*=.52; f*=2.; } o=vec4(s); }",
        ),
        gt = 0,
        dt = 0,
        Kt = 0,
        Ot = 0,
        Ut = 0,
        O = 0,
        I = 1,
        et = 0,
        Tt = 1,
        vt = 0,
        zt = { v: 0 },
        Ft = Array.from({ length: 8 }, () => new THREE.Vector3());
      function wt() {
        let Q = document.createElement("canvas"),
          Lt = 384;
        ((Q.width = Lt * 6), (Q.height = Lt * 5));
        let yt = Q.getContext("2d");
        ((yt.fillStyle = "#000"),
          yt.fillRect(0, 0, Q.width, Q.height),
          (yt.fillStyle = "#fff"),
          (yt.textAlign = "center"),
          (yt.textBaseline = "alphabetic"),
          (yt.font = Ln("display", Lt * 0.52)));
        for (let _t = 0; _t < 30; _t++)
          yt.fillText(String(_t + 1), ((_t % 6) + 0.5) * Lt, (Math.floor(_t / 6) + 0.5) * Lt + Lt * 0.19);
        ((P = new THREE.CanvasTexture(Q)),
          (P.flipY = !1),
          (P.anisotropy = 8),
          (P.generateMipmaps = !0),
          (P.minFilter = THREE.LinearMipmapLinearFilter));
        let It = document.createElement("canvas");
        It.width = It.height = 1536;
        let St = It.getContext("2d");
        ((St.fillStyle = "#000"),
          St.fillRect(0, 0, 1536, 1536),
          (St.fillStyle = "#fff"),
          (St.textAlign = "center"),
          (St.font = Ln("display", 1536 * 0.52)),
          St.fillText("30", 768, 768 + 1536 * 0.19),
          (C = new THREE.CanvasTexture(It)),
          (C.anisotropy = 8),
          (C.generateMipmaps = !0),
          (C.minFilter = THREE.LinearMipmapLinearFilter));
      }
      function mt() {
        let Q = ze(31),
          Lt = new THREE.InstancedBufferGeometry();
        (Lt.setAttribute(
          "position",
          new THREE.BufferAttribute(
            new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]),
            3,
          ),
        ),
          Lt.setIndex([0, 1, 2, 0, 2, 3]));
        let yt = [],
          It = [],
          St = (jt, le) => {
            (yt.push(jt, le, 0, 0), It.push(Q(), Q(), Q(), Q()));
          };
        for (let jt = 0; jt < 46; jt++) St(3, 0);
        for (let jt = 1; jt < 30; jt++) for (let le = 0; le < 24; le++) St(0, jt);
        for (let jt = 0; jt < 150; jt++) St(1, 0);
        for (let jt = 0; jt < 150; jt++) St(4, 0);
        for (let jt = 0; jt < 120; jt++) St(5, 0);
        for (let jt = 0; jt < 90; jt++) St(2, 1);
        (Lt.setAttribute("iA", new THREE.InstancedBufferAttribute(new Float32Array(yt), 4)),
          Lt.setAttribute("iB2", new THREE.InstancedBufferAttribute(new Float32Array(It), 4)),
          (Lt.instanceCount = yt.length / 4));
        let _t = new Float32Array(32);
        for (let jt = 0; jt < 32; jt++) _t[jt] = jt < 30 ? La(jt) : 1e6;
        let Yt = new THREE.ShaderMaterial({
          vertexShader: U5,
          fragmentShader: H5,
          glslVersion: THREE.GLSL3,
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          side: THREE.DoubleSide,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
          uniforms: {
            uL: m.uL,
            uOut: m.uOut,
            uSkyT: m.uSkyT,
            uTm: { value: 0 },
            uKc: { value: 0 },
            uAmb: { value: 0 },
            uFocD: { value: 4 },
            uApD: { value: 0 },
            uAsp: { value: new THREE.Vector2(1, 1) },
            uTimes: { value: _t },
            uFall: { value: 0 },
            uCamR: { value: new THREE.Vector3() },
            uCamU: { value: new THREE.Vector3() },
            tD: { value: o.depthTexture },
            tN: { value: null },
            uR2: { value: new THREE.Vector2() },
            uLv: { value: new THREE.Vector3() },
            uSunP: { value: new THREE.Vector3(0.98, 0.7, 0.42) },
            uAmbP: { value: new THREE.Vector3(0.26, 0.235, 0.23) },
            uSoft: { value: 0.08 },
            uNF: $,
          },
        });
        ((R = new THREE.Mesh(Lt, Yt)), (R.frustumCulled = !1), (L = new THREE.Scene()), L.add(R));
      }
      function Dt() {
        let Q = new THREE.InstancedBufferGeometry();
        Q.setAttribute(
          "position",
          new THREE.BufferAttribute(
            new Float32Array([
              0, 0, -0.22, 0, 0, 0.2, 1, 0, -0.02, 0, 0, -0.22, -1, 0, -0.02, 0, 0, 0.2, 0, 0, -0.42, 0.1, 0,
              0, -0.1, 0, 0,
            ]),
            3,
          ),
        );
        let Lt = 70;
        ((Q.instanceCount = Lt),
          (k = new THREE.Mesh(
            Q,
            new THREE.ShaderMaterial({
              glslVersion: THREE.GLSL3,
              side: THREE.DoubleSide,
              uniforms: {
                uT: m.uT,
                uP: { value: new Float32Array(Lt * 4) },
                uD: { value: new Float32Array(Lt * 4) },
              },
              vertexShader: `uniform float uT; uniform vec4 uP[${Lt}],uD[${Lt}]; void main(){ vec4 p=uP[gl_InstanceID], d=uD[gl_InstanceID]; vec3 q=position; float f=sin(uT*(9.+3.*fract(d.w*7.))+d.w*40.)*(.35+.45*step(.35,sin(uT*.7+d.w*30.))); q.y=abs(q.x)*f; q.x*=cos(f*.8); float c=cos(d.x),s=sin(d.x); q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c); gl_Position=p.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p.xyz+q*p.w,1.); }`,
              fragmentShader: "layout(location=0) out vec4 o; void main(){ o=vec4(.10,.085,.08,1.); }",
            }),
          )),
          (k.frustumCulled = !1),
          d.add(k),
          (k.userData = (() => {
            let yt = ze(77);
            return Array.from({ length: Lt }, () => [yt(), yt(), yt(), yt()]);
          })()));
      }
      function it(Q) {
        let Lt = gt,
          yt = I;
        sR(Lt, Y);
        let [It, St, _t, Yt, jt, le, ye] = Y,
          Jt = Q.k(0, -0.5, 4, bt.out3),
          te = 1 - kt(dt / 2.2);
        ((It += te * ((1 - Jt) * -0.35 + 0.05 * Math.sin(Q.t * 0.13))),
          (_t += te * ((1 - Jt) * 0.55 + 0.06 * Math.sin(Q.t * 0.17))),
          (St += te * (0.22 * (1 - Jt) + 0.025 * Math.sin(Q.t * 0.21))));
        let se = kt((dt - Na) / 2);
        ((It += se * 0.05 * Math.sin(Q.t * 0.11)),
          (_t += se * 0.07 * Math.sin(Q.t * 0.083 + 1)),
          (St += se * 0.008 * Math.sin(Q.t * 0.19)));
        let ee = 0;
        if (O > 0) {
          let Re = Q.p[2] * 5,
            Ne = bt.io3(Re / 4.6),
            Ge = 1.375,
            yn = Math.sin(N[29]),
            si = Math.cos(N[29]);
          ((It = K(It, Ge + 0.72, Ne)), (St = K(St, 0.1, Ne)), (_t = K(_t, 0, bt.io3(Re / 4.3))));
          let gi = K(0.4, 0.51, kt((Re - 2.5) / 2.5)),
            no = bt.io3((Re - 1.1) / 3.3);
          ((Yt = K(Yt, Ge + gi * yn, no)),
            (jt = K(jt, gi * si, no)),
            (le = K(le, 0, no)),
            (ye = K(ye, 69, bt.io3((Re - 0.6) / 3.6))),
            (ee = 1));
        }
        ((x.aspect = t.aspect),
          (x.fov = t.aspect < 1.77 ? ye * K(1, 1.16, Ct((1.777 - t.aspect) / 0.44)) : ye),
          x.updateProjectionMatrix(),
          q.set(Yt, jt, le),
          Z.set(It, St, _t).sub(q));
        let me = Q.mouse.x * -0.05 * (1 - ee * 0.5),
          be = Q.mouse.y * -0.03 * (1 - ee * 0.5);
        if (
          (Z.applyAxisAngle(ut, me),
          (Z.y += be * Z.length()),
          Z.add(q),
          (Z.y = Math.max(Z.y, 0.05)),
          x.position.copy(Z),
          x.up.set(0, 1, 0),
          x.lookAt(q),
          O > 0)
        ) {
          let Re = Q.p[2] * 5;
          x.rotateY(0.2 * kt((Re - 0.4) / 1.5) * (1 - kt((Re - 2.7) / 1.4)));
        }
        let Ae = 0,
          ln = 0,
          mn = 0;
        for (let Re = 1; Re < As; Re++) {
          let Ne = dt - La(Re);
          if (Ne < 0 || Ne > 2.4) continue;
          let Ge = 35e-5 * Math.pow(1.155, Re) * Math.exp(-Ne * K(13, 2.6, Re / 29));
          ((Ae += Ge * Si(Ne * 23 + Re * 9)),
            (ln += Ge * Si(Ne * 27 + Re * 5 + 40)),
            (mn += Ge * Si(Ne * 17 + Re * 3 + 80)));
        }
        let un = se * 7e-4 + (O > 0 ? 0.006 * bt.in3(Ct(O * 1.1)) * (1 - 0.8 * kt((Q.p[2] - 0.9) / 0.1)) : 0);
        ((Ae += un * Si(Q.t * 11)),
          (ln += un * Si(Q.t * 13 + 30)),
          (mn += un * 0.7 * Si(Q.t * 9 + 60)),
          x.rotateX(ln),
          x.rotateY(Ae),
          x.rotateZ(mn),
          x.updateMatrixWorld());
      }
      function Rt(Q) {
        (Q.p[1] >= 1 ? (Kt += Q.dt) : (Kt = 0), (dt = Q.at(1) + Kt), (Ut = Math.min(29, A0(dt))));
        {
          let te = 29 - (A0(Math.max(dt, 0)) + 0.25 * kt(dt / 2)),
            se = 1.5,
            ee = (te + Math.sqrt(te * te + se * se)) / 2;
          ((gt = 29 - (te > 8 ? te : K(ee, te, kt((te - 5) / 3)))),
            dt > Na && (gt = K(gt, 29, kt((dt - Na) / 2.6))),
            (gt = Ct(gt, 0, 29)));
        }
        let Lt = Math.max(0, dt - Na),
          yt = dt > Na ? kt(Lt / 0.5) : 0;
        ((zt.v =
          yt *
          (1 +
            0.95 * Math.exp(-Lt * 0.5) * Math.sin(Lt * 3.1) +
            0.34 * Math.sin(Q.t * 0.9) +
            0.22 * Math.sin(Q.t * 1.63 + 1) +
            0.08 * Math.sin(Q.t * 4.1)) *
          dh),
          zt.v < 0 && (zt.v = 0));
        let It = Q.p[2],
          St = 0;
        (It > 0 &&
          (St =
            It < 0.86
              ? 0.88 * Math.pow(It / 0.86, 3.3)
              : 0.88 + 0.12 * (1 - Math.pow(1 - (It - 0.86) / 0.14, 3))),
          (O = St));
        let _t = It >= 1 ? 1 - Math.exp(-Math.max(0, Q.since(2) - 5) / 26) : 0,
          Yt = K(zt.v, 63.5 * dh, St) + _t * 2.2 * dh + (It >= 1 ? Q.exit * 5 * dh : 0);
        (M5(Ut, Yt, N),
          (I = b5(gt)),
          p.scale.setScalar(1 / I),
          (m.uS.value = I),
          (m.uT.value = Q.t),
          (m.uSkyT.value = Q.t + dt * 0.6));
        for (let te = 0; te < As; te++) {
          let se = Math.exp(lh * (te - gt));
          (se > 260 || se < 0.0015
            ? G.makeScale(0, 0, 0)
            : (B.setFromAxisAngle(ut, ft[te][0]),
              ot.setFromAxisAngle(lt, -N[te]),
              G.compose(Z.set(uh * se, 0, ft[te][1] * se * 0.6), B.multiply(ot), H.setScalar(se))),
            _.setMatrixAt(te, G));
        }
        ((_.instanceMatrix.needsUpdate = !0),
          S.forEach((te) => (te.m.visible = I > te.min * 0 + (te.min > 1 ? te.min * 0.04 : 0) && I < te.max)),
          (M.visible = I > 0.35),
          (w[0].visible = I > 0.12 && I < 120),
          (w[1].visible = I > 1),
          (E.visible = I > 1.2));
        let jt = kt((gt - 25) / 4),
          le = K(-0.855, 0.98, kt((gt - 15.5) / 12));
        ((m.uFa.value = kt(O * 1.1)),
          (m.uFr.value = Math.floor(Q.t * 60) % 64),
          m.uL.value.set(-Math.cos(le) * 0.914, K(0.44, 0.4, jt), Math.sin(le) * 0.914).normalize());
        let ye = kt((gt - 9) / 6);
        ((m.uOut.value = ye),
          (m.uGob.value = 0.72 * (1 - kt((gt - 2) / 4))),
          (m.uFog.value = K(
            K(0.01, 0.016, kt(gt / 12)),
            K(0.016, 0.036, kt((gt - 14) / 15)),
            kt((gt - 12) / 4),
          )),
          m.uSun.value.set(5.6, 4, 2.35),
          m.uSky.value.set(K(0.5, 0.34, ye), K(0.5, 0.48, ye), K(0.56, 0.8, ye)),
          m.uBounce.value
            .set(K(0.4, 0.46, jt), K(0.31, 0.42, jt), K(0.24, 0.38, jt))
            .lerp(st.set(1.28, 1.28, 1.3), O),
          it(Q));
        {
          let te = K(4.6, 5.4, jt),
            se = Ct(5 / I, 16, 470),
            ee = se + 12;
          (st.set(1.9 + 0.6 * jt, 0.4, K(0.4, 0.5, jt)),
            (v.left = v.bottom = -te),
            (v.right = v.top = te),
            (v.near = 0.1),
            (v.far = ee),
            v.position.copy(st).addScaledVector(m.uL.value, se),
            v.up.set(0, 1, 0),
            v.lookAt(st),
            v.updateMatrixWorld(),
            v.updateProjectionMatrix(),
            m.uShM.value
              .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
              .multiply(v.projectionMatrix)
              .multiply(G.copy(v.matrixWorld).invert()),
            m.uShP.value.set(0.006, (ee * 0.035) / (2 * te), 1.3 / f, 0.12 / (2 * te)));
        }
        let Jt = R.material.uniforms;
        ((Jt.uTm.value = dt > 0 ? dt : -1e3 + Q.t),
          (Jt.uKc.value = gt),
          (Jt.uAmb.value = kt((dt - Na + 0.2) / 1.6)),
          (Jt.uFall.value = O),
          (Jt.uApD.value = Y[7]),
          (Jt.uSoft.value = 0.1));
        {
          let te = kt((dt - Na + 1.2) / 1.5),
            se = k.material.uniforms.uP.value,
            ee = k.material.uniforms.uD.value,
            me = k.userData,
            be = Q.t * 0.5 + O * 3;
          if (((k.visible = te > 0), te > 0))
            for (let Ae = 0; Ae < me.length; Ae++) {
              let [ln, mn, un, Re] = me[Ae],
                Ne = Ae % 3,
                Ge = 0.25 + 0.2 * Re,
                yn = ln * 6.283 + be * Ge * (Ne === 1 ? -1 : 1) * 1.6,
                si = (0.16 + 0.3 * mn) * (1 + O * 2.6 + (1 - te) * 1.2),
                gi = 2.35 + Ne * 0.35,
                no = 0.3 + 0.12 * Ne,
                as = 0.25 + 0.3 * Ne;
              ((se[Ae * 4] = gi + Math.cos(yn) * si + 0.05 * Math.sin(be * 1.3 + ln * 9)),
                (se[Ae * 4 + 1] = no + (un - 0.5) * 0.26 + 0.03 * Math.sin(be * 2 + mn * 20) + O * 0.3 * un),
                (se[Ae * 4 + 2] = as + Math.sin(yn) * si * 0.8),
                (se[Ae * 4 + 3] = 0.0042 * (0.8 + 0.5 * Re) * te),
                (ee[Ae * 4] = -yn + (Ne === 1 ? Math.PI : 0)),
                (ee[Ae * 4 + 3] = ln));
            }
        }
        (Wt(Q), Vt(Q));
      }
      let xt = (Q, Lt, yt) => (
        V.set(Q, Lt, yt).project(x),
        [e.x0 + (V.x * 0.5 + 0.5) * e.w, e.y0 + (0.5 - V.y * 0.5) * e.h]
      );
      function Wt(Q) {
        Et.show(Q.k(0, 0, 1.9, bt.lin), {
          style: "rise",
          by: "word",
          q: Q.k(1, 0, 0.55, bt.lin),
          stagger: 0.6,
        });
        let Lt = Q.k(0, 1.7, 2.3, bt.lin),
          yt = Q.k(1, 1.75, 2.15, bt.lin);
        if (Lt > 0 && yt < 1) {
          let _t = Math.exp(-lh * gt),
            Yt = N[0],
            jt = 0;
          for (let gi of [-ch, 0])
            for (let no of [0, 1])
              for (let as of [-T0 / 2, T0 / 2]) Ft[jt++].set((uh + gi) * _t, no * _t, as * _t);
          let le = i.rectOf(Ft, x, e),
            ye = Q.k(1, 0.12, 0.42, bt.io3) - Q.k(1, 0.42, 0.6, bt.in2) * 1.6,
            [Jt, te] = xt(uh * _t, 0, 0),
            se = uh * _t + Math.sin(Yt) * _t,
            [ee, me] = xt(se, Math.cos(Yt) * _t, 0),
            be = Math.atan2(ee - Jt, te - me),
            Ae = 16 + 3 * Math.sin(Q.t * 2.1),
            ln = le.w + Ae * 2,
            mn = le.h + Ae * 2,
            un = le.x + le.w / 2 - 14 * ye,
            Re = le.y + le.h / 2,
            Ne = Math.cos(be),
            Ge = Math.sin(be),
            yn = un - Jt,
            si = Re - te;
          (U.set(Jt + yn * Ne - si * Ge - ln / 2, te + yn * Ge + si * Ne - mn / 2, ln, mn, be),
            U.appear(Lt),
            yt > 0 && U.alpha(1 - yt));
        } else U.alpha(0);
        let It = [0.55, La(9) - 0.55, La(19) - 0.5, Na + 0.1],
          St = [2.3, La(9) + 1.35, La(19) + 1.2, 1e9];
        (at.forEach((_t, Yt) => {
          let jt = Ct((dt - It[Yt]) / 0.9);
          if (jt <= 0 || (Yt === 3 && Q.p[2] > 0.13)) {
            _t.a.mesh.visible = _t.b.mesh.visible = !1;
            return;
          }
          let le = 1,
            ye = 1,
            Jt = 0,
            te = 0;
          if (dt > St[Yt]) {
            let ee = Xt(St[Yt]);
            le = Math.exp(-lh * (gt - ee) * 1.15);
            let me = Math.exp(lh * (_t.k - gt)),
              [be, Ae] = xt(1.31 * me, 0.5 * me, 0);
            ((Jt = K(be - 40, 0, le)), (te = K(Ae - 40, 0, le)), (ye = Ct((le - 0.1) / 0.14)));
          }
          let se = Yt === 3 ? Q.k(2, 0, 0.55, bt.lin) : 0;
          for (let [ee, me, be, Ae] of [
            [_t.a, 118, 96, 0],
            [_t.b, 128, 352, 0.22],
          ]) {
            if (
              ((ee.x = me * le + Jt), (ee.y = be * le + te), (ee.scale = le), (ee.alpha = ye), ye <= 0.01)
            ) {
              ee.mesh.visible = !1;
              continue;
            }
            ee.show(Ct((jt - Ae) / (1 - Ae)), { style: "rise", q: se, stagger: 0.3 });
          }
        }),
          rt.show(Q.k(2, 0.62, 1.45, bt.lin), {
            style: "rise",
            q: Q.k(2, 2.75, 3.2, bt.lin),
            stagger: 0.45,
          }));
      }
      let Xt = (Q) => 29 - (29 - (A0(Q) + 0.25 * kt(Q / 2)));
      function Vt(Q) {
        let Lt = i.audio;
        if (
          (Lt.param && Lt.param("tension", Ct(Ut / 29) * 0.7 + O * 0.3),
          Lt.param && Lt.param("speed", Q.beat === 1 && Q.p[1] < 1 ? Ct(Ut / 24) * 0.8 : O * 0.6),
          Lt.param && Lt.param("wind", 0.12 + 0.5 * kt((gt - 14) / 14)),
          Q.dt > 0 && Q.beat >= 1 && Ut > Ot && Ut - Ot < 3)
        ) {
          let yt = Math.floor(Ot),
            It = Math.floor(Ut);
          for (let St = yt + 1; St <= It; St++)
            (i.sfx("domino", {
              pitch: 2.1 * Math.pow(2, (rR(St) / 12) * 0.42),
              gain: 0.35 + (0.55 * St) / 29,
              pan: -0.1,
            }),
              St === 1 && i.sfx("tick", { gain: 0.5 }),
              St >= 15 &&
                St < 25 &&
                i.sfx("thud", { gain: 0.15 + 0.05 * (St - 15), pitch: 1.2 - 0.04 * (St - 15) }),
              St >= 25 && i.sfx("boom", { gain: 0.35 + 0.13 * (St - 25), pitch: 1.2 - 0.08 * (St - 25) }),
              St === 29 && i.sfx("creak", { gain: 0.7, pitch: 0.6 }));
        }
        ((Ot = Ut),
          Q.dt > 0 &&
            Q.beat >= 2 &&
            O > vt &&
            (vt < 0.004 && O >= 0.004 && i.sfx("creak", { gain: 0.8, pitch: 0.45 }),
            vt < 0.02 && O >= 0.02 && i.sfx("riser", { gain: 0.8 }),
            vt < 0.25 && O >= 0.25 && i.sfx("sub", { gain: 0.9 })),
          (vt = O));
      }
      return {
        async init() {
          wt();
          let Q = new _0(ch, 1, T0, 3, 0.01);
          Q.translate(-ch / 2, 0.5, 0);
          let Lt = new Float32Array(As).map((It, St) => St);
          (Q.setAttribute("iNum", new THREE.InstancedBufferAttribute(Lt, 1)),
            (_ = b(
              new THREE.InstancedMesh(Q, g(T5, { DOM: 1 }, { tNum: { value: P }, tBig: { value: C } }), As),
            )),
            (_.frustumCulled = !1),
            d.add(_));
          let yt = g(Uv, { VCOL: 1 }, {}, THREE.DoubleSide);
          ((S = V5().map((It) => {
            let St = b(new THREE.Mesh(It.g, yt));
            return ((St.frustumCulled = !1), p.add(St), { ...It, m: St });
          })),
            (M = b(G5())),
            (M.material = g(_5, { CITY: 1 })),
            p.add(M));
          {
            let It = g(Uv, {}, {}, THREE.FrontSide);
            w = q5().map((St) => (b(St), (St.material = It), p.add(St), St));
          }
          ((E = new THREE.Mesh(W5(), g(R5))),
            (E.frustumCulled = !1),
            p.add(E),
            (T = new THREE.Mesh(new THREE.CircleGeometry(1400, 96).rotateX(-Math.PI / 2), g(A5))),
            (T.frustumCulled = !1),
            (T.renderOrder = 900),
            d.add(T),
            mt(),
            Dt(),
            (A = t.target({ w: 256, h: 256, type: THREE.UnsignedByteType, wrap: THREE.RepeatWrapping })),
            ht.render(A),
            (R.material.uniforms.tN.value = A.texture),
            n.setRenderTarget(h),
            (d.overrideMaterial = y),
            n.render(d, v),
            (d.overrideMaterial = null),
            t.draw(d, x, o),
            t.draw(L, x, r, { color: 0, alpha: 0 }));
          for (let It of [tt, W, D, z, pt])
            It.render(It === pt ? u : It === z ? c : It === D ? l : It === W ? a : s);
        },
        enter(Q) {
          ((Kt = Q.p[1] >= 1 ? 6 : 0), (Ot = 0), (vt = 0));
        },
        update: Rt,
        render(Q, Lt) {
          let yt = [T.visible, E.visible, k.visible];
          ((T.visible = E.visible = k.visible = Pt.visible = !1),
            (d.overrideMaterial = y),
            n.setRenderTarget(h),
            n.setClearColor(16777215, 1),
            n.clear(!0, !0, !1),
            n.render(d, v),
            (d.overrideMaterial = null),
            ([T.visible, E.visible, k.visible] = yt),
            (Pt.visible = !0));
          let It = Math.tan((x.fov * dh) / 2),
            St = It * x.aspect,
            _t = x.matrixWorld.elements;
          (j.uR.value.set(_t[0], _t[1], _t[2]).multiplyScalar(St),
            j.uU.value.set(_t[4], _t[5], _t[6]).multiplyScalar(It),
            j.uF.value.set(-_t[8], -_t[9], -_t[10]),
            (j.uCl.value = m.uOut.value * kt((gt - 11) / 8)),
            t.draw(d, x, o),
            tt.u.uTan.value.set(St, It),
            (tt.u.uRad.value = K(0.34, 0.22, kt((gt - 18) / 8))),
            tt.render(s),
            W.render(a));
          let Yt = R.material.uniforms;
          (Yt.uR2.value.set(r.width, r.height),
            Yt.uLv.value.copy(m.uL.value).transformDirection(x.matrixWorldInverse));
          let jt = st.set(1.31, 0.5, 0).distanceTo(x.position);
          ((Yt.uFocD.value = jt), Yt.uAsp.value.set(0, 0.25 / It), t.draw(L, x, r, { color: 0, alpha: 0 }));
          let le = Y[7],
            ye = D.u;
          ((ye.uFoc.value = jt),
            (ye.uAp.value = le),
            (ye.uMaxC.value = Math.max(5e-4, Math.min(0.03, le * 1.15))),
            D.render(l));
          let Jt = l;
          (le > 0.0016 &&
            ((z.u.uMaxC.value = ye.uMaxC.value),
            (z.u.uTime.value = m.uFr.value),
            z.render(c),
            pt.render(u),
            (Jt = u)),
            t.post(Jt, Q, {
              exposure: K(0.62, 0.95, kt((O - 0.25) / 0.6)),
              bloom: 0.22,
              threshold: 3,
              radius: 0.9,
              tone: "agx",
              contrast: 1.3,
              saturation: 1.18,
              vignette: 0.16,
              grain: 0.022,
              gain: [1.03, 1, 0.965],
              time: Lt.t,
            }),
            nt.render(Q));
        },
      };
    },
  };

export { X5 };
