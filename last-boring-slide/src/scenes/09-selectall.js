import * as THREE from "three";
import { Ct, Fn, K, Mr, Te, Ve, bt, kt, ze } from "../engine/math.js";
import { Bn, Fe } from "../engine/gfx.js";

var xh = Math.PI / 180,
  Ua = (i, t) => [
    Math.cos(i * xh) * Math.cos(t * xh),
    Math.sin(i * xh),
    -Math.cos(i * xh) * Math.sin(t * xh),
  ],
  Ir = [
    [20.2, 50, 0, 14],
    [25.6, 28.2, 0.5, 12],
    [18.6, 27, 0.9, 14],
    [27.4, 71, 0.8, 14],
    [31.5, 55, 1.3, 12],
    [6, 45.2, 2, 14],
    [23.6, 43.4, 1.3, 12],
    [21, 57.2, 1.5, 10],
    [29.6, 61.5, 2.4, 12],
    [30.6, 19, 1.7, 12],
    [39, 84, 2, 14],
    [44.5, 64, 1.7, 14],
    [38.6, 37, 2.4, 12],
    [47.5, 31, 2.6, 12],
    [40.5, -2, 2.3, 12],
    [14, 77, 2.7, 12],
    [25, 5, 1.8, 14],
    [13.5, 106, 3, 14],
    [35, 108, 2.4, 14],
    [58, 57, 3.2, 14],
    [58, 15, 3.4, 12],
    [9, 8, 3, 14],
    [-4, 28, 3.2, 14],
    [-23, 22, 2.6, 14],
    [-20, 46.5, 3.7, 12],
    [-25, 131, 2, 16],
    [-2, 113, 4, 14],
    [52, 104, 4, 16],
    [33, -105, 2, 14],
    [42, -85, 3, 14],
    [-9, -55, 3, 16],
    [-34, -66, 3, 14],
    [60, -105, 5, 16],
    [71, -40, 5.4, 14],
    [22, 60, 4.6, 16],
    [9, 66, 4.8, 16],
    [-10, 76, 5.2, 16],
    [-30, 72, 5.6, 16],
    [-14, 58, 5, 16],
    [12, 90, 4.6, 16],
    [-40, 48, 5.6, 16],
    [34, 22, 4.8, 14],
    [0, 2, 5, 16],
    [-24, 4, 5.6, 16],
    [44, -14, 5.2, 16],
    [20, -24, 5.4, 16],
    [72, 60, 5.2, 16],
    [66, 10, 5.4, 16],
    [60, 112, 5, 16],
    [-58, 40, 6, 16],
    [35, -44, 5.6, 16],
    [15, 135, 5.4, 16],
    [5, 110, 5, 16],
    [-50, 100, 6, 16],
    [-26, 108, 5.6, 16],
    [25, -170, 6, 16],
    [-25, -140, 6, 16],
    [0, -115, 6, 16],
    [80, -30, 6, 16],
    [-80, 40, 6, 16],
    [30, 95, 4, 14],
    [62, 36, 4, 14],
    [50, 78, 4.4, 16],
    [-8, 14, 4.2, 14],
    [12, 30, 3.6, 14],
    [-30, 32, 4.4, 14],
  ],
  L0 = Ir.length,
  cb = (i, t) => {
    for (let e = 0; e < L0; e++) {
      let n = (i - Ir[e][2]) / 0.9,
        o = t[e];
      if (n < 0) {
        o.set(0, 0, 0, 0);
        continue;
      }
      let s = 0,
        a = 0,
        r = 1,
        l = 1,
        c = Math.min(Math.floor(n), Ir[e][3]);
      for (let u = 1; u <= c; u++) {
        let f = u < Math.floor(n) ? 1 : Math.min(1, (n - u) / 0.75),
          h = (u + 1) >> 1;
        if (u & 1) {
          let d = (r - s) * f;
          h & 1 ? (r += d) : (s -= d);
        } else {
          let d = (l - a) * f;
          h & 1 ? (l += d) : (a -= d);
        }
      }
      o.set(s, a, r, l);
    }
  },
  MR = Ir.map((i) => Ua(i[0], i[1])),
  SR =
    Fe +
    `
uniform sampler2D tMap,tCloud; uniform vec3 uC,uSun,uMoon; uniform mat3 uGeo; uniform vec2 uShift; uniform float uTan,uAsp,uPx,uD,uFac,uCity,uMoonI,uSunI,uT,uAir,uQ,uFadeFac; uniform vec4 uS[${L0}],uR[${L0}];
const float Hr=.0026,Hm=.0009,TOP=1.05; const vec3 tR=vec3(.052,.118,.275), tO=vec3(.03,.075,.004); const float tM=.03;
float chap(float X,float h,float mu){ float c=sqrt(X+h); if(mu>=0.) return c/(c*mu+1.)*exp(-h); float st=sqrt(max(1.-mu*mu,0.)); float x0=st*(X+h); return 2.*sqrt(x0)*exp(min(X-x0,40.))-c/(1.-c*mu)*exp(-h); }
float ph(float c,float g){ float g2=g*g; return .119366*(1.-g2)*(1.+c*c)/((2.+g2)*pow(max(1.+g2-2.*g*c,1e-4),1.5)); }
// how many halves until this index joins: returns (doubling, how late within it)
vec2 dbl(float i){ float lo=0.,hi=1.; if(i==0.) return vec2(0.); for(int k=1;k<11;k++){ float len=hi-lo; if((k&1)==1){ if(i>=hi&&i<hi+len) return vec2(float(k),(i-hi)/len); if(i<lo||i>=hi+len){} hi+=len; } else { if(i<lo&&i>=lo-len) return vec2(float(k),(lo-1.-i)/len); lo-=len; } } return vec2(12.,0.); }
float I1(float x,float g){ return floor(x)*(1.-2.*g)+clamp(fract(x)-g,0.,1.-2.*g); }
float barf(float x,float w,float g){ w=max(w,1e-3); return clamp((I1(x+w*.5,g)-I1(x-w*.5,g))/w,0.,1.); }
vec2 uvOf(vec3 n){ return vec2(atan(-n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.14159265+.5); }
void main(){
  vec2 cl=vUv*2.-1.; vec3 rd=normalize(vec3((cl.x-uShift.x)*uTan*uAsp,(cl.y-uShift.y)*uTan,-1.));
  float b=dot(rd,uC); vec3 q=uC-rd*b; float q2=dot(q,q), ql=sqrt(q2); float pixA=uPx;
  vec3 col=vec3(0.); float al=0.; 
  if(b<=0.||q2>TOP*TOP){ o=vec4(0.); return; }
  float hh=1.-q2; bool hit=hh>0.; float tn=hit?b-sqrt(hh):b; vec3 P=rd*tn-uC; vec3 n=normalize(P); vec3 ng=uGeo*n; vec3 dx=dFdx(ng),dy=dFdy(ng);
  float dist=length(uC);
  if(hit){
    vec2 uv=uvOf(ng); float cxz=max(dot(ng.xz,ng.xz),1e-4), cl2=sqrt(max(1.-ng.y*ng.y,1e-4));
    vec2 gx=vec2((ng.z*dx.x-ng.x*dx.z)/cxz*.1591549,dx.y/cl2*.3183099), gy=vec2((ng.z*dy.x-ng.x*dy.z)/cxz*.1591549,dy.y/cl2*.3183099);
    vec3 m=textureGrad(tMap,uv,gx,gy).rgb; float land=smoothstep(.35,.65,m.r); float mu=max(dot(n,-rd),0.);
    float foot=length(vec4(gx,gy)); 
    // ---- cloud: a baked sheet sharpened up close with a little live noise
    vec2 cuv=uv+vec2(uT*.00009,0.); vec2 cm=textureGrad(tCloud,cuv,gx,gy).rg; float fine=smoothstep(.0009,.0002,foot); if(fine>0.){ float f=vnoise(ng*260.)*.5+vnoise(ng*610.)*.32+vnoise(ng*1500.)*.18; cm.r=clamp(cm.r+(f-.5)*.55*fine*smoothstep(.02,.3,cm.r),0.,1.); }
    float cd=cm.r; float cloud=smoothstep(.12,.85,cd);
    vec3 dirs=dx/max(length(dx),1e-9);
    // ---- moonlight
    vec3 M=uMoon; float md=max(dot(n,M),0.); vec2 rl=textureGrad(tCloud,uv,gx,gy).ba; float rg=rl.x,terr=rl.y; vec3 ocean=vec3(.0032,.0062,.0125), ground=mix(vec3(.0085,.0095,.0105),vec3(.026,.0235,.021),smoothstep(.25,.75,terr));
    vec2 cs=textureLod(tCloud,cuv+vec2(.0016,.0011),clamp(log2(foot*4096.),0.,6.)).rg; float relief=clamp((cd-cs.r)*3.2,-.6,.9);
    vec3 surf=mix(ocean,ground*(.30+1.25*rg),land);
    vec3 H=normalize(M-rd); float gl=pow(max(dot(n,H),0.),90.)*(1.-land)*.07; 
    vec3 lit=surf*(md*.95+.03)+vec3(.65,.78,1.)*gl*(1.-cloud);
    vec3 cCol=vec3(.105,.125,.16)*(md*(.55+relief*.95)+.03);
    lit=mix(lit,cCol,cloud*.9)*uMoonI;
    // ---- cities: amber, branching, irregular
    float c0=m.g; float grain=1.; float gf=smoothstep(.00022,.00003,foot); if(gf>0.){ vec2 cu=uv*vec2(20480.,10240.); vec2 id=floor(cu); vec2 h2=hash22(id); float pr=length((fract(cu)-.2-.6*h2)); float sp=smoothstep(.34,.06,pr)*pow(hash12(id+7.3),2.2)*6.5; float web=1.-abs(vnoise(ng*420.)*2.-1.); web=pow(web,6.)*.9+pow(1.-abs(vnoise(ng*980.+3.)*2.-1.),7.)*.8; grain=mix(1.,sp*(.35+web*1.5)+web*.55,gf*.9); }
    float ci=pow(c0,1.6)*grain*4.0*smoothstep(.1,.5,m.r+m.b); ci+=pow(textureLod(tMap,uv,clamp(log2(foot*4096.),0.,9.)+2.5).g,1.3)*.3;
    vec3 cc=mix(vec3(1.,.47,.15),vec3(1.,.74,.43),smoothstep(.1,.9,vnoise(ng*60.)+c0*.6));
    float gov=uCity; vec3 city=cc*ci*gov;
    // ---- the order: white 16:9 lights that copy themselves
    vec3 fac=vec3(0.); float facL=0.;
    { int bi=-1; const float W=.0036; vec2 sc=vec2(W,W*.5625); vec2 qq=vec2(0.); vec3 e,nn; float bd=0.; vec4 S,R; float edge=0.;
      for(int i=0;i<${L0};i++){ R=uR[i]; if(R.z<=R.x) continue; S=uS[i]; float d=dot(ng,S.xyz); if(d<.62) continue; e=normalize(cross(vec3(0,1,0),S.xyz)); nn=cross(S.xyz,e); qq=vec2(dot(ng,e),dot(ng,nn))/d/sc; vec2 cd2=max(R.xy-qq,qq-R.zw); edge=max(cd2.x,cd2.y); float mg=min(2.2,.12*(R.z-R.x)); if(edge<mg){ bi=i; bd=d; break; } }
      if(bi>=0&&edge<0.){ vec2 num=vec2(dot(ng,e),dot(ng,nn)); vec2 fx=(vec2(dot(dx,e),dot(dx,nn))*bd-num*dot(dx,S.xyz))/(bd*bd)/sc, fy=(vec2(dot(dy,e),dot(dy,nn))*bd-num*dot(dy,S.xyz))/(bd*bd)/sc; vec2 fw=sqrt(fx*fx+fy*fy)*1.15;
      vec2 id=floor(qq); vec2 kx=dbl(id.x),ky=dbl(id.y); float bx=kx.x<.5?0.:2.*kx.x-1.+.75*kx.y, by=ky.x<.5?0.:2.*ky.x+.75*ky.y; float birth=max(bx,by)*.9;
      vec3 cn=normalize(S.xyz+e*(id.x+.5)*sc.x+nn*(id.y+.5)*sc.y); vec3 cmv=textureLod(tMap,uvOf(cn),0.).rgb; float sea=1.-smoothstep(.3,.6,cmv.r); birth=max(birth+S.w+sea*(.8+1.2*smoothstep(.3,.02,cmv.b)),sea*(12.2+1.6*smoothstep(.45,.0,cmv.b)*(.6+.4*hash12(floor(id/8.)+float(bi)))));
      float on=smoothstep(birth,birth+.28,uD); float fresh=exp(-max(uD-birth,0.)*1.5)*on;
      float g1=.13; float cov=barf(qq.x,fw.x,g1)*barf(qq.y,fw.y,g1*1.2); vec2 q8=qq/8.; cov*=barf(q8.x,fw.x/8.,.05)*barf(q8.y,fw.y/8.,.07); vec2 q32=qq/32.; cov*=barf(q32.x,fw.x/32.,.03)*barf(q32.y,fw.y/32.,.045);
      cov*=smoothstep(0.,max(fw.x,.01),-edge);
      vec2 b8=floor(qq/8.); float pulse=.75+.4*sin(dot(id,vec2(.045,.08))-uT*1.1+float(bi)*1.7);
      float u8=.45+1.05*pow(hash12(b8+float(bi)*7.1),1.6); u8*=.8+.35*sin(uT*(.5+hash12(b8+3.3))+hash12(b8+9.1)*6.28);
      facL=on*(u8*pulse+1.8*fresh); fac=mix(vec3(.50,.70,1.),vec3(.93,.965,1.),smoothstep(.2,.95,facL))*cov*facL*uFac; } }
    // cloud sits over the lights: dims and spreads them
    float spread=textureLod(tMap,uv,clamp(log2(foot*4096.),0.,9.)+4.).g; vec3 up=cc*spread*.5*gov; 
    vec3 emit=(city+fac)*(1.-.8*cloud)+cloud*(up*.8+vec3(.85,.93,1.)*facL*uFac*.2*(.5+.6*cd));
    // ---- storms: slow soft lightning inside the thickest cloud
    if(cm.g>.02){ vec3 ce=floor(ng*26.); float h=hash13(ce); float per=3.5+h*5.; float ph1=fract(uT/per+hash13(ce+9.)); float ev=step(.45,h)*smoothstep(0.,.05,ph1)*exp(-ph1*9.); vec3 cp=(ce+.5+.5*(hash33(ce+3.)-.5))/26.; float dd=length(ng-normalize(cp)); emit+=vec3(.55,.66,1.)*ev*(exp(-dd*dd*16000.)+.35*exp(-dd*dd*5200.))*cm.g*(.2+cd)*1.1; }
    col=lit+emit; 
    // ---- sunlit side (thin crescent at most)
    float sm=dot(n,uSun); if(sm>-.2){ float se=1./(Hr*.9); float od=chap(1./Hr,0.,sm); vec3 T=exp(-(tR+vec3(tM)+tO)*min(od,60.)); vec3 alb=mix(mix(vec3(.01,.03,.07),vec3(.16,.13,.09),land),vec3(.8),cloud); col+=alb*T*max(sm,0.)*uSunI*.16; }
    al=1.;
  }
  // ---- atmosphere: single scattering where the sun still reaches it
  { float tb=sqrt(max(TOP*TOP-q2,0.)); float t0=max(b-tb,0.), t1=hit?tn:b+tb; float cs=dot(rd,uSun); float maxmu=max(dot(normalize(rd*t0-uC),uSun),dot(normalize(rd*t1-uC),uSun)); vec3 mid=normalize(rd*mix(t0,t1,.5)-uC); maxmu=max(maxmu,dot(mid,uSun));
    vec3 ins=vec3(0.); float odR=0.,odM=0.; float N=mix(9.,15.,uQ); if(maxmu>-.5&&uSunI>0.){ float dt=(t1-t0)/N; float j=hash12(gl_FragCoord.xy); for(float i=0.;i<N;i++){ float t=t0+(i+.5)*dt; vec3 p=rd*t-uC; float r=length(p); float h=max(r-1.,0.); float dr=exp(-h/Hr),dm=exp(-h/Hm); float oR=dr*dt/Hr,oM=dm*dt/Hm; odR+=oR*.5; odM+=oM*.5; float mu=dot(p,uSun)/r; float rm=mu<0.?r*sqrt(max(1.-mu*mu,0.)):2.; float sh=smoothstep(.994,1.004,rm); if(sh>0.){ float cR=min(chap(1./Hr,h/Hr,mu),60.),cM=min(chap(1./Hm,h/Hm,mu),80.); vec3 T=exp(-tR*(cR+odR)-vec3(tM)*(cM+odM)-tO*min(chap(1./(Hr*2.2),h/(Hr*2.2),mu),40.)); ins+=sh*T*(tR*oR*.0596831*(1.+cs*cs)+vec3(tM)*oM*ph(cs,.8)*.9); } odR+=oR*.5; odM+=oM*.5; } }
    col+=ins*uSunI;
    // extinction toward the horizon softens the surface
    float X=1./Hr; float hq=ql-1.; float vod=hit?chap(X,0.,max(dot(n,-rd),0.)):2.*sqrt(1.5708*X)*exp(-max(hq,0.)/Hr)*.55; vec3 ext=exp(-(tR+tM)*min(vod,14.)*.8); if(hit) col=mix(col,col*ext,1.); else al=1.-dot(ext,vec3(.333));
    // a little blue of its own: moonlit air, plus the glow of what is below
    float air=1.-exp(-min(vod,40.)*.09); col+=vec3(.010,.017,.034)*air*uMoonI*.8*uAir; col+=vec3(.6,.72,.95)*air*uFadeFac*.16;
    // airglow: a thin green shell with a rust hem
    { float A=1.0165; float below=ql<A?1./sqrt(A*A-q2+.0011):0.; float edge=exp(-pow((ql-A)/.0016,2.)); float v=.75+.4*vnoise(vec2(atan(q.y,q.x)*4.,uT*.03)); float lim=hit?smoothstep(.965,1.,ql):1.; float sh=(below*.0021*lim+edge*.034)*v; col+=(vec3(.34,.62,.36)*sh+vec3(.42,.20,.09)*exp(-pow((ql-1.0075)/.0035,2.))*.016*lim)*uAir; }
  }
  o=vec4(max(col,0.),al);
}`,
  ER =
    Fe +
    `
uniform vec3 uCy[6];
void main(){ float lo=(vUv.x-.5)*6.2831853, la=(vUv.y-.5)*3.14159265; vec3 n=vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo)); vec3 p=n; float eye=1.,cyc=0.;
 for(int i=0;i<6;i++){ vec3 c=uCy[i]; float d=acos(clamp(dot(n,c),-1.,1.)); float k=exp(-d*d*(i<2?260.:120.)); float a=k*3.2*sign(c.y); p=p*cos(a)+cross(c,p)*sin(a)+c*dot(c,p)*(1.-cos(a)); cyc=max(cyc,exp(-d*d*(i<2?420.:210.))); eye*=1.-.85*exp(-d*d*26000.); }
 vec3 w=vec3(fbm(p*3.1+1.),fbm(p*3.1+7.),fbm(p*3.1+13.))-.5; vec3 r=p*vec3(1.,1.7,1.)+w*.55; 
 float big=fbm(r*2.6+4.); float mid=fbm(r*9.+w*2.); float fin=fbm(r*31.); float cell=1.-abs(vnoise(r*58.)*2.-1.);
 float band=.5+.5*cos(la*6.)*.4+.25*exp(-pow((la-.07)*7.,2.))-.34*exp(-pow((abs(la)-.42)*5.,2.)); 
 float c=big*.62+mid*.34+fin*.2-.555+band*.13; c+=cyc*.2*(.4+mid); c=smoothstep(.0,.36,c+.02); c*=.55+.6*fin; c+=smoothstep(.5,.75,big)*cell*.12; c*=eye;
 float st=smoothstep(.5,.62,big+cyc*.2)*smoothstep(.5,.62,mid+cyc*.1)*smoothstep(.95,.5,abs(la)); float terr=fbm(n*17.); float rg=0.,ra=.5; { vec3 rp=n*34.+terr*1.5; for(int i=0;i<6;i++){ float v=1.-abs(vnoise(rp)*2.-1.); rg+=ra*v*v; rp=rp*2.13+3.7; ra*=.55; } } o=vec4(clamp(c,0.,1.),clamp(st*1.4,0.,1.),rg,terr); }`,
  _R = `precision highp float; in vec2 position; in vec4 iA,iB; uniform mat3 uView; uniform vec3 uC; uniform vec2 uShift; uniform float uTan,uAsp,uT,uOn,uPxH,uWid; out float vA; out float vS; out float vU;
vec3 pos(float u){ vec3 a=normalize(iA.xyz); vec3 k=normalize(cross(a,vec3(sin(iB.y*6.28),cos(iB.y*6.28),.3))); float dr=.07*pow(u,2.8)*(.2+iB.z), h=.12*u*(1.15-.15*u)*(.55+.8*iB.w); return (a*cos(dr)+k*sin(dr))*(1.+h); }
vec2 proj(vec3 v){ return vec2(v.x/(-v.z*uTan*uAsp)+uShift.x,v.y/(-v.z*uTan)+uShift.y); }
void main(){ float per=9.+iB.x*11.; float ph=fract(uT/per+iA.w); float live=step(iB.w*.999,uOn); float head=min(ph*1.5,1.); float s=position.x; float u=head*s; vec3 v=uView*pos(u)+uC, v2=uView*pos(u+.012)+uC; vec2 a=proj(v),b=proj(v2); vec2 d=(b-a)*vec2(uAsp,1.); d=d/max(length(d),1e-6); vec2 nn=vec2(-d.y,d.x)/vec2(uAsp,1.); float w=uWid*(.75+.9*(1.-s)*ph)/uPxH*2.; gl_Position=vec4(a+nn*position.y*w,0.,1.);
 vec3 rd=normalize(v); float bb=dot(rd,uC); vec3 q=uC-rd*bb; float occ=(dot(q,q)<.9995&&length(v)>bb)?0.:1.; vA=live*occ*smoothstep(0.,.03,ph)*smoothstep(1.,.62,ph)*step(.0,-v.z); vS=s; vU=position.y; }`,
  TR =
    "precision highp float; in float vA,vS,vU; out vec4 o; uniform float uGain; void main(){ float e=exp(-vU*vU*2.6); float h=exp(-(1.-vS)*34.); float tail=pow(vS,1.6)*.13+.012; vec3 c=mix(vec3(.62,.74,1.),vec3(1.,.95,.88),h)*(tail+h*2.4)*e*vA*uGain; o=vec4(c,0.); }";
function ub(i) {
  let { gfx: t } = i,
    e = null,
    n = {
      tMap: null,
      tCloud: null,
      uC: new THREE.Vector3(0, 0, -3),
      uSun: new THREE.Vector3(0, 0, -1),
      uMoon: new THREE.Vector3(-0.5, 0.5, 0.7).normalize(),
      uGeo: new THREE.Matrix3(),
      uShift: new THREE.Vector2(),
      uTan: 0.3,
      uAsp: 1.78,
      uPx: 0,
      uD: 0,
      uFac: 2,
      uCity: 1,
      uMoonI: 1,
      uSunI: 20,
      uT: 0,
      uAir: 1,
      uQ: 1,
      uFadeFac: 0,
      uR: { value: Ir.map(() => new THREE.Vector4()) },
      uS: { value: Ir.map((c, u) => new THREE.Vector4(...MR[u], c[2])) },
    },
    o = null,
    s = null,
    a = {
      uView: { value: new THREE.Matrix3() },
      uC: { value: n.uC },
      uShift: { value: n.uShift },
      uTan: { value: 0.3 },
      uAsp: { value: 1.78 },
      uT: { value: 0 },
      uOn: { value: 0 },
      uPxH: { value: 1080 },
      uWid: { value: 1.6 },
      uGain: { value: 1 },
    },
    r = new THREE.Camera(),
    l = new THREE.Scene();
  return {
    u: n,
    tu: a,
    async init() {
      ((e = await new THREE.TextureLoader().loadAsync(i.asset("selectall-earth.jpg"))),
        (e.colorSpace = THREE.NoColorSpace),
        (e.wrapS = THREE.RepeatWrapping),
        (e.generateMipmaps = !0),
        (e.minFilter = THREE.LinearMipmapLinearFilter),
        (e.anisotropy = 8),
        (e.needsUpdate = !0),
        t.r.initTexture(e));
      let c = t.target({
        w: 4096,
        h: 2048,
        type: THREE.UnsignedByteType,
        mips: !0,
        wrap: THREE.RepeatWrapping,
      });
      c.texture.anisotropy = 4;
      let u = [Ua(14, 63), Ua(17, 89), Ua(-16, 58), Ua(19, 128), Ua(40, -30), Ua(51, 24)].map(
          (y) => new THREE.Vector3(...y),
        ),
        f = t.pass(ER, { uCy: { value: u } });
      (f.render(c),
        f.dispose(),
        (o = t.pass(SR, n, { transparent: !0, blending: THREE.CustomBlending })),
        Object.assign(o.material, {
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        }),
        (o.u.tMap.value = e),
        (o.u.tCloud.value = c.texture),
        (this.pass = o));
      let h = 40,
        d = 44,
        p = ze(11),
        x = new THREE.InstancedBufferGeometry(),
        v = [],
        m = [];
      for (let y = 0; y <= d; y++) v.push(y / d, -1, y / d, 1);
      for (let y = 0; y < d; y++) m.push(y * 2, y * 2 + 1, y * 2 + 2, y * 2 + 1, y * 2 + 3, y * 2 + 2);
      let g = [],
        b = [];
      for (let y = 0; y < h; y++) {
        let S = Math.floor(p() * 26),
          M = Ir[S],
          w = Ua(M[0] + (p() - 0.5) * 7, M[1] + (p() - 0.5) * 9);
        (g.push(...w, p()), b.push(p(), p(), p(), p()));
      }
      (x.setAttribute("position", new THREE.BufferAttribute(new Float32Array(v), 2)),
        x.setIndex(m),
        x.setAttribute("iA", new THREE.InstancedBufferAttribute(new Float32Array(g), 4)),
        x.setAttribute("iB", new THREE.InstancedBufferAttribute(new Float32Array(b), 4)),
        (x.instanceCount = h),
        (x.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)),
        (s = new THREE.Mesh(
          x,
          new THREE.RawShaderMaterial({
            vertexShader: _R,
            fragmentShader: TR,
            glslVersion: THREE.GLSL3,
            uniforms: a,
            transparent: !0,
            depthTest: !1,
            depthWrite: !1,
            side: THREE.DoubleSide,
            blending: THREE.CustomBlending,
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneFactor,
          }),
        )),
        (s.frustumCulled = !1),
        l.add(s));
    },
    render(c, u) {
      let f = o.u;
      for (let h in n)
        h !== "uS" &&
          h !== "uR" &&
          h !== "tMap" &&
          h !== "tCloud" &&
          !(n[h] && n[h].isVector3) &&
          typeof n[h] == "number" &&
          (f[h].value = n[h]);
      (o.render(c),
        u &&
          ((a.uTan.value = n.uTan),
          (a.uAsp.value = n.uAsp),
          (a.uT.value = n.uT),
          (a.uPxH.value = c.height),
          t.r.render(l, r)));
    },
  };
}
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
var Cs = [1.62, 1.86, 2.16],
  z0 = 368,
  Co = z0 / 16,
  yh = 34,
  gh = [
    [0.3, 0],
    [-0.42, 1.9],
    [0.16, 3.6],
  ],
  hb = [0.03, -0.022, 0.017],
  CR = [0.3, 0.32, 0.3],
  PR = (i) =>
    Math.max(
      1,
      Math.round((Ve * Math.cos(((i + 0.5) / Co) * Math.PI - Math.PI / 2)) / (((Math.PI / Co) * 16) / 9)),
    );
function db() {
  let i = ze(5),
    t = new Float32Array(yh * Co * 3 * 4),
    e = [];
  for (let o = 0; o < Co; o++) e.push(PR(o));
  for (let o = 0; o < 3; o++)
    for (let s = 0; s < Co; s++)
      for (let a = 0; a < yh; a++) {
        let r = ((o * Co + s) * yh + a) * 4,
          l = i() < CR[o],
          c = Math.abs((s + 0.5) / Co - 0.5) * 2,
          u = a / e[s],
          f = (0.45 * c + 0.55 * (0.5 + 0.5 * Math.sin(u * Ve + o * 2))) * 0.8 + i() * 0.2;
        ((t[r] = l ? 9 : 0.42 + 0.16 * o + f * 0.26), (t[r + 1] = e[s]), (t[r + 2] = i()), (t[r + 3] = 1));
      }
  let n = new THREE.DataTexture(t, yh, Co * 3, THREE.RGBAFormat, THREE.FloatType);
  return (
    (n.minFilter = n.magFilter = THREE.NearestFilter),
    (n.needsUpdate = !0),
    { tex: n, data: t, cols: e }
  );
}
var Kv = `
uniform sampler2D tTab; uniform mat3 uSh[3]; uniform float uA; uniform vec4 uSlit;
float slit(vec3 d){ return smoothstep(uSlit.w*1.25,uSlit.w*.75,abs(dot(d,uSlit.xyz))); }
float gate(vec3 d,int s,float soft){ vec3 q=uSh[s]*d; float la=asin(clamp(q.y,-1.,1.))/3.14159265+.5, lo=atan(q.z,q.x)/6.2831853+.5; float y=la*${Co}.; int r=int(clamp(floor(y),0.,${Co - 1}.)); vec4 t=texelFetch(tTab,ivec2(0,s*${Co}+r),0); float x=lo*t.g; int c=int(min(floor(x),t.g-1.)); t=texelFetch(tTab,ivec2(c,s*${Co}+r),0); float open=smoothstep(uA-.05,uA+.05,t.r); vec2 f=vec2(fract(x),fract(y)); vec2 e=smoothstep(vec2(0.),vec2(soft),f)*smoothstep(vec2(1.),vec2(1.-soft),f); float k=e.x*e.y; return mix(.0,1.,open)*mix(k,1.,smoothstep(.75,.25,uA)); }
`,
  LR = `precision highp float; precision highp int; precision highp sampler2D; in vec4 aH,aI; uniform mat4 uV,uP; uniform mat3 uShI[3]; uniform vec3 uCam; uniform vec2 uRes; uniform float uT,uPass,uSheet,uSunR2,uGlint,uPxS; uniform vec2 uSunS; uniform vec4 uCalm; ${Kv}
flat out vec3 vC; flat out vec4 vM; flat out vec3 vHalf; out float vAl;
vec3 dirOf(float la,float lo){ return vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)); }
void main(){ int s=int(aI.x+.5); float la0=aH.x, lo0=aH.y, tA=aH.z, rnd=aH.w; float lag=aI.y, lat=aI.z, pl=aI.w; float R=s==0?${Cs[0]}:s==1?${Cs[1]}:${Cs[2]};
 float flight=.46; float u=clamp((uA-(tA-flight)-lag*.075)/flight,0.,1.); if(u<=0.){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; } float w=1.-u; float far=w*w*(.4+.6*w);
 float Rp=9.+5.*fract(pl*3.7); float r=R*pow(Rp/R,far)+.5*far*(1.-far)*lat*.05; float lp=pl*6.2831853+.9*float(s); float tw0=2.7*(1.-far); float h=smoothstep(.42,1.,u); h=h*h*(1.6-.6*h); float dl=mod(lo0-lp-2.7,6.2831853)+.6*step(mod(lo0-lp-2.7,6.2831853),.6)*0.; float lo=lp+tw0+dl*h; float hl=smoothstep(.5,1.,u); float la=la0*hl+lat*.0046*(1.-hl)+.02*(1.-hl)*sin(tw0*3.+pl*9.);
 vec3 q=dirOf(la,lo)*r; vec3 p=uShI[s]*q; vec3 n=uShI[s]*dirOf(la,lo); vec3 ee=uShI[s]*vec3(-sin(lo),0.,cos(lo)); vec3 nn=cross(ee,n);
 // sheets roll slowly as they fly, and settle square to the Sun
 float tw=w*(1.25*sin(uT*.42+tw0*2.6+pl*5.+lat*.05)+.5*sin(rnd*6.28+uT*.6)+1.2*far); float ct=cos(tw),st=sin(tw); vec3 nz=normalize(n*ct+ee*st), ex=normalize(ee*ct-n*st); float sl=dot(n,uSlit.xyz); float lv=smoothstep(uSlit.w*1.9+.0001,uSlit.w*.7,abs(sl))*step(.0005,uSlit.w); vec3 ax=normalize(cross(uSlit.xyz,n)); float la2=lv*1.45*sign(sl+1e-5); float c2=cos(la2),s2=sin(la2); nz=nz*c2+cross(ax,nz)*s2+ax*dot(ax,nz)*(1.-c2); ex=ex*c2+cross(ax,ex)*s2+ax*dot(ax,ex)*(1.-c2); nn=nn*c2+cross(ax,nn)*s2+ax*dot(ax,nn)*(1.-c2); 
 float hs=uSheet*R*(1.+.25*w*step(.5,rnd)); ex*=hs*1.7778*.5; vec3 ey=-nn*hs*.5; 
 vec3 vd=uCam-p; float D=length(vd); vd/=D; float side=dot(p,normalize(uCam)); bool near=side>0.; if((uPass<.5)==near){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; }
 vec4 vp=uV*vec4(p,1.); if(vp.z>-.15){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; return; } gl_Position=uP*vp; float k=uPxS/(-vp.z); vec3 vx=mat3(uV)*ex, vy=mat3(uV)*ey; vec2 a=(vx.xy-vp.xy/vp.z*vx.z)*k, b=(vy.xy-vp.xy/vp.z*vy.z)*k; 
 float L=length(abs(a)+abs(b)); float la_=max(length(a),.001), lb_=max(length(b),.001); float grow=1.; float al=1.; float mn=min(la_,lb_); 
 // inverse basis, in pixels
 float det=a.x*b.y-a.y*b.x; float mdet=.16; if(abs(det)<mdet*max(la_,1.)){ al*=abs(det)/(mdet*max(la_,1.)); vec2 pp=normalize(vec2(-a.y,a.x))*mdet*max(la_,1.)/max(la_,.6); b+=pp*(dot(b,pp)<0.?-1.:1.); det=a.x*b.y-a.y*b.x; }
 gl_PointSize=min(ceil(2.*max(abs(a.x)+abs(b.x),abs(a.y)+abs(b.y))+1.6),500.); vM=vec4(b.y,-b.x,-a.y,a.x)/det; vHalf=vec3(gl_PointSize*.5,la_,abs(det)/la_);
 // light: the face toward the Sun blazes, the other is dark and gives off its heat
 float facing=dot(nz,vd); vec3 sd=normalize(p); float shade=1.; float rr=dot(p,p); if(s>0) shade*=mix(1.,gate(sd,0,.25),step(${Cs[0]}+.02,r)); if(s>1) shade*=mix(1.,gate(sd,1,.25),step(${Cs[1]}+.02,r)); shade=max(max(shade,.015),slit(sd));
 float inc=abs(dot(nz,sd)); float I=(4.6+4.*u*step(.999,u)*0.)/pow(rr,.8)*shade*inc*(.72+.4*rnd); bool lit=facing*dot(nz,sd)<0.; vec3 warm=mix(vec3(1.,.86,.66),vec3(1.,.95,.88),clamp(rr*.02,0.,1.)); 
 float heat=(s==0?.9:s==1?.34:.13)*(.6+.4*rnd)*(.25+.75*u); vec3 outc=(vec3(.17,.019,.0035)*heat+warm*I*.008)*(.2+.8*abs(facing)); vec3 c=lit?warm*I*(.45+.55*abs(facing)):outc; 
 vec3 hv=reflect(-sd,nz); float gl=pow(max(dot(normalize(hv),vd),0.),40.)*w; c+=warm*gl*5.*uGlint*shade; 
 { vec2 nd=gl_Position.xy/gl_Position.w; vec2 cd=(nd-uCalm.xy)/uCalm.zw; float cal=exp(-dot(cd*cd,cd*cd)); c*=1.-.86*cal; }
 vC=c; vAl=al*(1.-.93*smoothstep(.5,.95,lv))*smoothstep(0.,.08,u)*smoothstep(.15,.9,-vp.z);
 if(!near){ vec2 sc=gl_Position.xy/gl_Position.w*uRes*.5-uSunS; vAl*=smoothstep(uSunR2-1.,uSunR2+1.,length(sc)); } }`,
  zR =
    "precision highp float; flat in vec3 vC; flat in vec4 vM; flat in vec3 vHalf; in float vAl; out vec4 o; void main(){ vec2 d=(gl_PointCoord*2.-1.)*vHalf.x; d.y=-d.y; vec2 q=vec2(vM.x*d.x+vM.y*d.y,vM.z*d.x+vM.w*d.y); vec2 cov=clamp((1.-abs(q))*vHalf.yz+.5,0.,1.); float a=cov.x*cov.y*vAl; if(a<.004) discard; o=vec4(vC*a,a); }";
function pb(i, t) {
  let { gfx: e } = i,
    n = [],
    o = [],
    s = [0],
    a = ze(21),
    r = [0.07, 0.41, 0.72];
  for (let g = 0; g < 3; g++) {
    for (let b = 0; b < z0; b++) {
      let y = Math.floor(b / 16),
        S = t.cols[y] * 16,
        M = ((b + 0.5) / z0) * Math.PI - Math.PI / 2;
      for (let w = 0; w < S; w++) {
        let E = Math.floor(w / 16),
          T = ((g * Co + y) * yh + E) * 4,
          _ = t.data[T];
        if (_ > 2) continue;
        let R = t.data[T + 2];
        (n.push(M, ((w + 0.5) / S) * Ve - Math.PI, _, a()),
          o.push(
            g,
            (w % 16) / 16 + (Math.abs((b % 16) - 7.5) / 8) * 0.25,
            (b % 16) - 7.5 + (Math.floor(((R * 13) % 1) * 3) - 1) * 19,
            r[Math.floor(R * 2.999)],
          ));
      }
    }
    s.push(n.length / 4);
  }
  let l = n.length / 4,
    c = new THREE.BufferGeometry();
  (c.setAttribute("aH", new THREE.BufferAttribute(new Float32Array(n), 4)),
    c.setAttribute("aI", new THREE.BufferAttribute(new Float32Array(o), 4)),
    c.setAttribute("position", c.getAttribute("aH")),
    (c.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)));
  let u = {
      tTab: { value: t.tex },
      uSh: { value: [new THREE.Matrix3(), new THREE.Matrix3(), new THREE.Matrix3()] },
      uShI: { value: [new THREE.Matrix3(), new THREE.Matrix3(), new THREE.Matrix3()] },
      uA: { value: 0 },
      uV: { value: new THREE.Matrix4() },
      uP: { value: new THREE.Matrix4() },
      uCam: { value: new THREE.Vector3() },
      uRes: { value: new THREE.Vector2() },
      uT: { value: 0 },
      uPass: { value: 0 },
      uSheet: { value: (Math.PI / z0) * 0.97 },
      uSunS: { value: new THREE.Vector2() },
      uSunR2: { value: 1 },
      uGlint: { value: 1 },
      uPxS: { value: 1 },
      uSlit: { value: new THREE.Vector4(0, 1, 0, 0) },
      uCalm: { value: new THREE.Vector4(-9, 0, 1, 1) },
    },
    f = new THREE.RawShaderMaterial({
      vertexShader: LR,
      fragmentShader: zR,
      glslVersion: THREE.GLSL3,
      uniforms: u,
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    }),
    h = new THREE.Points(c, f);
  h.frustumCulled = !1;
  let d = new THREE.Scene();
  d.add(h);
  let p = new THREE.Camera(),
    x = new THREE.Euler(),
    v = new THREE.Matrix4(),
    m = new THREE.Matrix4();
  return {
    U: u,
    N: l,
    starts: s,
    spin(g) {
      for (let b = 0; b < 3; b++)
        (x.set(gh[b][0] + 0.05 * Math.sin(g * 0.05 + b * 2), gh[b][1] + g * hb[b], 0, "YXZ"),
          x.set(0, 0, 0),
          v.makeRotationFromEuler(
            x.set(gh[b][0] + 0.06 * Math.sin(g * 0.06 + b * 2), gh[b][1], 0.5 * gh[b][0], "YXZ"),
          ),
          m.makeRotationY(g * hb[b]),
          v.multiply(m),
          u.uShI.value[b].setFromMatrix4(v),
          u.uSh.value[b].copy(u.uShI.value[b]).transpose());
    },
    draw(g, b) {
      ((u.uPass.value = b), u.uRes.value.set(g.width, g.height), e.r.setRenderTarget(g));
      let y = b < 0.5 ? [2, 1, 0] : [0, 1, 2];
      for (let S of y) (c.setDrawRange(s[S], s[S + 1] - s[S]), e.r.render(d, p));
    },
  };
}
var mb = `
vec2 octE(vec3 d){ d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 p=d.y>=0.?d.xz:(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.); return p*.5+.5; }
vec3 octD(vec2 u){ u=u*2.-1.; vec3 d=vec3(u.x,1.-abs(u.x)-abs(u.y),u.y); if(d.y<0.) d.xz=(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.); return normalize(d); }`,
  vb = "fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))";
function xb({ gfx: i }, t, e) {
  let n = i.target({ scale: 0.5 }),
    o = i.target({ scale: 0.5 }),
    s = i.target({ scale: 0.25 }),
    a = i.target({ scale: 0.25 }),
    r = i.target({ w: 384, h: 384, type: THREE.UnsignedByteType, mips: !0 }),
    l = { tTab: t.U.tTab, uSh: t.U.uSh, uA: t.U.uA, uSlit: t.U.uSlit },
    c = i.pass(
      Kv +
        mb +
        "void main(){ vec3 d=octD(vUv); o=vec4(gate(d,0,.10)*gate(d,1,.10)*gate(d,2,.10),gate(d,0,.12),gate(d,0,.12)*gate(d,1,.12),1.); }",
      l,
    ),
    u = i.pass(
      mb +
        `
uniform sampler2D tMap,tN; uniform vec4 uSlit; uniform vec3 uCam; uniform mat3 uCamM; uniform vec2 uShift; uniform float uTan,uAsp,uQ,uI,uT,uA;
void main(){ vec2 cl=vUv*2.-1.; vec3 rd=normalize(uCamM*vec3((cl.x-uShift.x)*uTan*uAsp,(cl.y-uShift.y)*uTan,-1.)); vec3 ro=uCam; const float RV=8.5; float b=-dot(ro,rd); vec3 q=ro+rd*b; float q2=dot(q,q); if(q2>RV*RV||uI<=0.){ o=vec4(0.); return; }
 float h=sqrt(RV*RV-q2); float t0=max(b-h,0.),t1=b+h; float Ro=${(Cs[2] + 0.04).toFixed(3)}; float closed=smoothstep(.45,.95,uA); float D=sqrt(q2)+1e-3; float th0=atan(t0-b,D), th1=atan(t1-b,D); float tS=-1.; if(q2<Ro*Ro) tS=b-sqrt(Ro*Ro-q2);
 int N=int(mix(14.,28.,uQ)); float j=${vb}; float L=0.; float sw=step(.0005,uSlit.w);
 for(int i=0;i<N;i++){ float th=mix(th0,th1,(float(i)+j)/float(N)); float t=b+D*tan(th); vec3 p=ro+rd*t; float r=length(p); if(r<1.02) break; float inside=1.-smoothstep(Ro-.05,Ro+.05,r); float behind=tS>0.&&t>tS?closed*.97:0.; vec3 d=p/r; vec3 m=textureLod(tMap,octE(d),clamp(log2(r*.42),0.,2.)).rgb; float T=r>${Cs[2].toFixed(2)}?m.r:r>${Cs[1].toFixed(2)}?m.b:r>${Cs[0].toFixed(2)}?m.g:1.; T*=mix(1.,.10,inside); T=max(T,smoothstep(uSlit.w*1.3,uSlit.w*.6,abs(dot(d,uSlit.xyz)))*.5*sw*mix(1.,.8,inside));
  vec2 k=vec2(uT*.0016,uT*.0011); float dust=.12+2.9*textureLod(tN,p.xz*.10+k+p.y*.04,0.).r*textureLod(tN,p.yx*.21-k,0.).g; float ph=.6+.9*pow(max(dot(rd,d)*.5+.5,0.),3.); L+=T*dust*ph*(1.-behind)*smoothstep(RV,RV*.45,r); }
 o=vec4(vec3(1.,.87,.71)*L*(th1-th0)/(D*float(N))*uI,1.); }`,
      {
        tMap: r.texture,
        tN: e,
        uSlit: t.U.uSlit,
        uA: t.U.uA,
        uCam: t.U.uCam,
        uCamM: new THREE.Matrix3(),
        uShift: new THREE.Vector2(),
        uTan: 0.3,
        uAsp: 1.78,
        uQ: 1,
        uI: 0,
        uT: 0,
      },
    ),
    f = i.pass(
      "uniform sampler2D tA; uniform vec2 uD; void main(){ vec3 c=texture(tA,vUv).rgb*.29; c+=(texture(tA,vUv+uD*1.4).rgb+texture(tA,vUv-uD*1.4).rgb)*.235; c+=(texture(tA,vUv+uD*3.3).rgb+texture(tA,vUv-uD*3.3).rgb)*.12; o=vec4(c,1.); }",
      { tA: null, uD: new THREE.Vector2() },
    ),
    h = i.pass(
      `uniform sampler2D tA; uniform vec2 uS; uniform float uLen,uPre,uK; void main(){ vec2 d=(uS-vUv)*uLen; float j=uPre>.5?${vb}:.5; vec3 s=vec3(0.); float w=0.; for(int i=0;i<14;i++){ float f=(float(i)+j)/14.; vec3 c=texture(tA,vUv+d*f).rgb; if(uPre>.5){ c=mix(c,vec3(1.,.88,.74)*dot(c,vec3(.4,.4,.2)),.65); c=max(c-.5,0.); c/=1.+.25*max(c.r,max(c.g,c.b)); } float k=1.-.75*f; s+=c*k; w+=k; } o=vec4(s/w*uK,1.); }`,
      { tA: null, uS: new THREE.Vector2(), uLen: 0.5, uPre: 1, uK: 1 },
    ),
    d = i.pass(
      "uniform sampler2D tA,tB; uniform float uVa,uRa; void main(){ o=vec4(texture(tA,vUv).rgb*uVa+texture(tB,vUv).rgb*uRa,0.); }",
      { tA: null, tB: null, uVa: 1, uRa: 1 },
      { transparent: !0, blending: THREE.CustomBlending },
    );
  return (
    Object.assign(d.material, {
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
    }),
    {
      vol: u,
      render(p, x) {
        (c.render(r),
          u.render(n),
          (f.u.tA.value = n.texture),
          f.u.uD.value.set(1 / n.width, 0),
          f.render(o),
          (f.u.tA.value = o.texture),
          f.u.uD.value.set(0, 1 / n.height),
          f.render(n),
          (h.u.tA.value = p.texture),
          h.u.uS.value.set(x.sx, x.sy),
          (h.u.uLen.value = 0.62),
          (h.u.uPre.value = 1),
          (h.u.uK.value = 1),
          h.render(s),
          (h.u.tA.value = s.texture),
          (h.u.uLen.value = 0.055),
          (h.u.uPre.value = 0),
          h.render(a),
          (d.u.tA.value = n.texture),
          (d.u.tB.value = a.texture),
          (d.u.uVa.value = x.vols),
          (d.u.uRa.value = x.rays),
          d.render(p));
      },
    }
  );
}
var _c = 0.268,
  jv = Math.PI / 180,
  I0 = 540 / _c,
  gb = (i, t) => (Math.exp(t * i) - 1) / (Math.exp(t) - 1),
  yb = {
    id: "selectall",
    title: "Select all",
    enterWith: "daybreak",
    hud: { color: "#ffffff", font: "monoMed" },
    beats: [
      { dur: 6, delay: 3.1, hold: 3, page: "3.5 \xD7 10^52" },
      { dur: 7, hold: 2.5, page: "10^80" },
      { dur: 12, hold: 6, page: "\u221E" },
    ],
    notes: [
      "Up to now it has only been editing screens. Then it gets hands: robots, factories, factories that build factories. Farming economies doubled about every thousand years. Ours doubles about every twenty.",
      "Once machines build the machines, the doubling time falls to a year, then to a month. That is not a new law of physics. It is what any copying process does when nothing holds it back. This part is my speculation, not a published forecast.",
      "And there is a great deal of room. Everything our civilisation uses is about one part in twenty trillion of what the Sun puts out. So: select all.",
    ],
    create(i) {
      let { gfx: t, view: e } = i,
        n = t.target({}),
        o = ub(i),
        s = fb(i),
        a = db(),
        r = pb(i, a),
        l = xb(i, r, s.u.tN.value),
        c = i.overlay(),
        u = i.text("Then it gets hands.", { x: 118, y: 150, size: 100, valign: "middle" }),
        f = i.text(
          `Farming economies doubled every thousand years.
Ours, every twenty.`,
          { x: 118, y: 150, size: 58, valign: "middle", leading: 1.45 },
        ),
        h = i.text("Then every year.", { x: 110, y: 486, size: 76, valign: "middle" }),
        d = i.text("Then every month.", { x: 110, y: 592, size: 76, valign: "middle" }),
        p = i.text("illustration", {
          x: 114,
          y: 676,
          size: 28,
          font: "text",
          color: "#b9b2a4",
          valign: "middle",
        }),
        x = i.text(
          `We use one part
in twenty trillion
of the Sun.`,
          { x: 110, y: 540, size: 74, valign: "middle", leading: 1.3 },
        ),
        v = i.text("Select all.", { x: 108, y: 668, size: 112, valign: "middle" }),
        m = new i.SelectBox({ handle: 10, line: 2.6 });
      c.add(u, f, h, d, p, x, v, m);
      let g = new THREE.Vector3(),
        b = new THREE.Vector3(),
        y = new THREE.Vector3(),
        S = new THREE.Vector3(),
        M = new THREE.Vector3(),
        w = new THREE.Vector3(),
        E = new THREE.Vector3(),
        T = new THREE.Vector3(),
        _ = new THREE.Matrix3(),
        R = new THREE.Matrix3(),
        L = new THREE.Camera(),
        k = Array.from({ length: 48 }, () => new THREE.Vector3()),
        P = new THREE.Object3D(),
        C = new THREE.Matrix4(),
        A = {
          D: 0,
          RE: 370,
          RS: 0,
          ex: 1395,
          ey: 540,
          sx: 1395,
          sy: 540,
          showEarth: !0,
          showSun: !1,
          A: 0,
          tanE: _c,
          Ds: 8,
          exposure: 1,
        },
        N = {},
        G = (H, Y, q, st, ct, V) => {
          let ft = N[Y];
          ((N[Y] = q), ft !== void 0 && ft < st && q >= st && H.dt > 0 && H.dir >= 0 && i.sfx(ct, V));
        },
        B = o.u,
        ot = s.u,
        ut = r.U,
        lt = l.vol.u;
      function Z(H, Y, q, st, ct = 0.1, V = 2e3) {
        let ft = (Y * e.h) / 1080,
          nt = t.aspect,
          Mt = H.projectionMatrix;
        return (
          Mt.set(
            1 / (ft * nt),
            0,
            -q,
            0,
            0,
            1 / ft,
            -st,
            0,
            0,
            0,
            -(V + ct) / (V - ct),
            (-2 * V * ct) / (V - ct),
            0,
            0,
            -1,
            0,
          ),
          H.projectionMatrixInverse.copy(Mt).invert(),
          ft
        );
      }
      return {
        async init() {
          (s.init(),
            await o.init(),
            s.render(n),
            r.draw(n, 0),
            r.draw(n, 1),
            l.render(n, { sx: 0.5, sy: 0.5, rays: 0, vols: 0 }),
            o.render(n, !0));
        },
        enter() {
          for (let H in N) delete N[H];
          A.h1 = A.h2 = void 0;
        },
        update(H) {
          let Y = H.t,
            q = H.mouse.x,
            st = H.mouse.y;
          {
            let Re = 1 - Math.exp(-Math.max(0, H.since(1) - 7) / 12),
              Ne = 1 - Math.exp(-H.since(2) / 40),
              Ge = H.dt > 0 ? Mr(2.5, H.dt) : 1;
            ((A.h1 = A.h1 === void 0 ? Re : A.h1 + (Re - A.h1) * Ge),
              (A.h2 = A.h2 === void 0 ? Ne : A.h2 + (Ne - A.h2) * Ge));
          }
          let ct = H.at(0),
            V = H.at(1),
            ft = H.at(2),
            nt =
              3.2 * kt(Te(0.1, 1.9, ct)) +
              5.8 * gb(Te(1.2, 6, ct), 0.8) +
              3.2 * (1 - Math.exp(-Math.max(0, H.since(0) - 8.4) / 32)) * (1 - H.p[1]),
            Mt =
              K(nt, 17.6, gb(Te(0.2, 6.8, V), 1)) + 1.4 * A.h1 * H.p[1] * (1 - H.p[2]) + 5 * Te(0, 2.4, ft);
          A.D = Mt;
          let Et = H.k(1, 0, 3, bt.io3),
            at = H.k(2, 0, 4.1, (Re) => Fn(Re)),
            rt = bt.out3(Ct(Y / 14)),
            U = K(1.5, 1.565, rt) + 0.01 * Math.sin(Y * 0.13),
            j = K(0.4, _c, Et),
            J = Math.asin(1 / U),
            Pt = Math.atan(K(0.16, 0.2, rt) * 0.4) + st * 0.012,
            $ = J - Pt,
            tt = -0.13 + 0.015 * Math.sin(Y * 0.09);
          g.set(Math.sin($) * Math.sin(tt) + q * 0.02, -Math.sin($) * Math.cos(tt), -Math.cos($)).normalize();
          let D = Math.exp(K(Math.log(U), Math.log(5.53), Et));
          (b.set(q * 0, 0, -1), g.lerp(b, kt(Et)).normalize());
          let z = I0 / Math.sqrt(D * D - 1),
            pt = -1.4 * Fn(Te(0, 1.75, ft)) - 0.3 * kt(Te(1.35, 2.75, ft)) - 2.95 * Fn(Te(2.3, 4.2, ft)),
            ht = ft > 0 ? Math.sqrt(1 + (I0 / (z * Math.exp(pt))) ** 2) : D,
            gt = Fn(Te(2.1, 4.2, ft));
          B.uC.copy(g).multiplyScalar(ht);
          let dt = bt.io3(Te(4.6, 9.5, ft)),
            Kt =
              Math.exp(K(K(Math.log(81), Math.log(330), Fn(Te(2.2, 4.5, ft))), Math.log(222), dt)) *
              (1 + 0.045 * A.h2);
          A.RS = Kt;
          let Ot = K(1385, 1352, gt),
            Ut = 540;
          ((A.sx = Ot + q * 6), (A.sy = Ut + st * 4));
          let O = K(1385 + 4 * kt(Te(0.5, 1.6, ft)), Ot - Kt * 0.47, gt),
            I = K(540 + 5 * kt(Te(0.5, 1.6, ft)), Ut + Kt * 0.33, gt),
            et = j,
            [Tt, vt] = e.toClip(O + q * 14 * Et, I + st * 8 * Et),
            zt = Tt * kt(Et),
            Ft = vt * kt(Et),
            wt = Z(L, et, zt, Ft);
          ((A.RE = I0 / Math.sqrt(ht * ht - 1)),
            (A.ex = O),
            (A.ey = I),
            B.uShift.set(zt, Ft),
            (B.uTan = wt),
            (B.uAsp = t.aspect),
            (B.uPx = (2 * wt) / t.H),
            (B.uT = Y),
            (B.uQ = H.q),
            (o.tu.uC.value = B.uC),
            (o.tu.uShift.value = B.uShift));
          let Dt = -0.3 * H.k(1, 3.7, 5.6, bt.io3) * (1 - H.k(2, 0.2, 2.2)),
            it = 34 * (1 - Math.exp(-Y / 110)),
            Rt = K(4, 17, Et) * jv,
            xt = (K(47, 52, Et) - it) * jv;
          (M.copy(B.uC).multiplyScalar(-1 / ht),
            S.set(0, 1, 0).addScaledVector(M, -M.y).normalize(),
            y.crossVectors(S, M).normalize());
          let Wt = Math.cos(Dt),
            Xt = Math.sin(Dt),
            Vt = y.x * Wt - S.x * Xt,
            Q = y.y * Wt - S.y * Xt,
            Lt = y.z * Wt - S.z * Xt,
            yt = S.x * Wt + y.x * Xt,
            It = S.y * Wt + y.y * Xt,
            St = S.z * Wt + y.z * Xt;
          (T.set(Math.cos(Rt) * Math.cos(xt), Math.sin(Rt), -Math.cos(Rt) * Math.sin(xt)),
            w.set(-Math.sin(xt), 0, -Math.cos(xt)),
            E.set(-Math.sin(Rt) * Math.cos(xt), Math.cos(Rt), Math.sin(Rt) * Math.sin(xt)),
            _.set(w.x, E.x, T.x, w.y, E.y, T.y, w.z, E.z, T.z),
            R.set(Vt, Q, Lt, yt, It, St, M.x, M.y, M.z),
            B.uGeo.copy(_).multiply(R),
            o.tu.uView.value.copy(B.uGeo).transpose());
          let _t = K(K(143.5, 163, Et), 180, H.k(2, 0, 1.6, bt.io3)) * jv,
            Yt = K(1.02, 0.62, Et);
          (B.uSun
            .copy(M)
            .multiplyScalar(Math.cos(_t))
            .addScaledVector(y, Math.sin(_t) * Math.cos(Yt))
            .addScaledVector(S, Math.sin(_t) * Math.sin(Yt))
            .normalize(),
            B.uMoon
              .copy(M)
              .multiplyScalar(0.55)
              .addScaledVector(y, -0.72)
              .addScaledVector(S, 0.42)
              .normalize());
          let jt = Te(8, 19, Mt);
          ((B.uD = Mt),
            cb(Mt, B.uR.value),
            (B.uFac = K(2.5, 3, kt(jt)) * K(1, 0.006, kt(Te(0.7, 2, ft)))),
            (B.uCity = (1 - 0.55 * kt(Te(9, 18, Mt))) * (1 - kt(Te(1, 2.2, ft)))),
            (B.uFadeFac = kt(Te(10, 22, Mt)) * 0.8 * (1 - kt(Te(1, 2.2, ft)))),
            (B.uMoonI = K(2.1, 1.7, Et) * (1 - kt(Te(0.8, 2.2, ft)))),
            (B.uSunI = K(K(38, 24, Et), 9, at)),
            (B.uAir = K(1, 0.5, Et) * (1 - at)),
            (o.tu.uOn.value = kt(Te(2.6, 14, Mt)) * 0.8),
            (o.tu.uWid.value = K(2, 1.15, Et)),
            (o.tu.uGain.value = K(1.15, 0.8, Et) * (1 - at)),
            (A.showEarth = A.RE > 0.6),
            (A.k1 = Et),
            (A.k2 = at),
            (A.showSun = ft > 0));
          let le = Math.sqrt(1 + (I0 / Kt) ** 2);
          A.Ds = le;
          let [ye, Jt] = e.toClip(A.sx, A.sy);
          ((A.cx = ye), (A.cy = Jt));
          let te = t.aspect;
          (ot.uSc.value.set(ye * te, Jt),
            (ot.uSr.value = A.showSun ? (Kt / e.h) * 2 : 0),
            (ot.uAsp.value = te),
            (ot.uTan.value = (K(0.4, _c, Et) * e.h) / 1080),
            (ot.uT.value = Y),
            (ot.uYaw.value = 0.25),
            ot.uStarShift.value.set(Y * 9e-4 + q * 0.006, st * 0.004 + K(0, 0.05, Et)));
          let se = Te(4.7, 12, ft);
          A.A = se;
          let ee = kt(Te(1.3, 2.7, ft));
          ((ot.uStar.value = K(1, 0.12, ee) + 0.25 * kt(Te(0.75, 1, se))),
            (ot.uGain.value = K(5.5, 1.15, kt(Te(1.9, 3.3, ft))) * K(1, 2.6, kt(Te(0.45, 0.95, se)))),
            (ot.uCor.value = K(0.55, 0.9, ee) * K(1, 0.12, kt(Te(0.5, 0.95, se)))));
          let me = 0.5 + 0.1 * Math.sin(Y * 0.031) + 0.16 * A.h2 + q * 0.05,
            be = K(0.04, 0.3, bt.io3(Te(5, 11, ft))) + st * 0.03 + 0.02 * Math.sin(Y * 0.05);
          (P.position.set(
            Math.sin(me) * Math.cos(be) * le,
            Math.sin(be) * le,
            Math.cos(me) * Math.cos(be) * le,
          ),
            P.up.set(Math.sin(-0.12), Math.cos(-0.12), 0),
            C.lookAt(P.position, y.set(0, 0, 0), P.up),
            C.setPosition(P.position),
            ut.uV.value.copy(C).invert());
          let Ae = (_c * e.h) / 1080;
          (Z({ projectionMatrix: ut.uP.value, projectionMatrixInverse: IR }, _c, ye, Jt, 0.05, 200),
            ut.uCam.value.copy(P.position),
            (ut.uA.value = se),
            (ut.uT.value = Y),
            (ut.uPxS.value = (t.H * 0.5) / Ae),
            ut.uSunS.value.set(ye * t.W * 0.5, Jt * t.H * 0.5),
            (ut.uSunR2.value = Kt * e.ppu * (t.H / (e.h * e.ppu))));
          {
            let [Re, Ne] = e.toClip(470, 668);
            (ut.uCalm.value.set(Re, Ne, (600 / e.w) * 2, (220 / e.h) * 2),
              H.p[2] <= 0 && (ut.uCalm.value.x = -9));
          }
          ((ot.uWhite.value = kt(Te(0.5, 0.95, se)) * 0.8), r.spin(Y + 40));
          {
            let Re = me - q * 0.05,
              Ne = be - st * 0.03,
              Ge = Math.cos(Ne);
            (M.set(Math.sin(Re) * Ge, Math.sin(Ne), Math.cos(Re) * Ge),
              y.crossVectors(P.up, M).normalize(),
              S.crossVectors(M, y));
            let yn = 0.1 + 0.035 * Math.sin(Y * 0.083),
              si = 0.016 * Math.sin(Y * 0.17 + 1),
              gi = kt(Te(0.78, 1, se));
            (S.multiplyScalar(Math.cos(yn))
              .addScaledVector(y, Math.sin(yn))
              .addScaledVector(M, si)
              .normalize(),
              ut.uSlit.value.set(S.x, S.y, S.z, gi * (0.0205 + 0.005 * Math.sin(Y * 0.23))));
          }
          (lt.uCamM.value.setFromMatrix4(C),
            lt.uShift.value.set(ye, Jt),
            (lt.uTan.value = Ae),
            (lt.uAsp.value = te),
            (lt.uQ.value = H.q),
            (lt.uT.value = Y),
            (lt.uI.value = K(0, 1, kt(Te(0.05, 0.5, se))) * K(0.035, 1, kt(Te(0.58, 1, se)))));
          let ln = H.k(0, 3.5, 4.2, bt.lin);
          (u.show(H.k(0, 0.1, 1.3, bt.lin), { style: "rise", by: "word", q: Math.max(ln, 0) }),
            f.show(H.k(0, 4, 5.6, bt.lin), {
              style: "rise",
              by: "line",
              q: H.k(1, 0, 0.6, bt.lin),
              stagger: 0.45,
            }));
          let mn = H.k(2, 0, 0.7, bt.lin);
          (h.show(H.k(1, 1.3, 2.3, bt.lin), { by: "word", q: mn }),
            d.show(H.k(1, 4.4, 5.4, bt.lin), { by: "word", q: mn }),
            p.show(H.k(1, 5.2, 6.2, bt.lin), { style: "fade", q: mn }),
            x.show(H.k(2, 2.3, 3.5, bt.lin), { by: "line", q: H.k(2, 5, 5.6, bt.lin) }),
            v.show(H.k(2, 5.9, 6.8, bt.lin), { by: "word" }));
          let un = H.k(1, 2.5, 3.1, bt.lin);
          if (un > 0) {
            let Re = Math.acos(1 / ht);
            for (let Ht = 0; Ht < 48; Ht++) {
              let Bt = (Ht / 48) * Math.PI * 2,
                ue = 1 / ht,
                Me = Math.sin(Re);
              (k[Ht].copy(B.uC).addScaledVector(M, ue).addScaledVector(NR, 0),
                (k[Ht].x += Math.cos(Bt) * Me),
                (k[Ht].y += Math.sin(Bt) * Me));
            }
            let Ne = i.rectOf(k, L, e),
              Ge = 20 * K(1, 0.55, at);
            ((Ne.x -= Ge), (Ne.y -= Ge), (Ne.w += Ge * 2), (Ne.h += Ge * 2));
            let yn = H.k(2, 4.8, 5.9, bt.io4),
              si = H.k(2, 6.2, 8.8, bt.io3),
              gi = Kt * K(1.16, 1.86, si),
              no = K(Ne.x, A.sx - gi, yn),
              as = K(Ne.y, A.sy - gi, yn),
              Ls = K(Ne.w, gi * 2, yn),
              X = K(Ne.h, gi * 2, yn);
            (m.set(no, as, Ls, X, Dt), m.appear(un));
            let At = H.k(1, 3.4, 3.7) * (1 - H.k(1, 5.6, 6)),
              qt = un >= 1 ? 1 : null;
            (un >= 1 &&
              ((qt = K(1, 0.62, at)),
              (qt = K(qt, 2.3, yn) + 0.28 * At),
              m.size(qt),
              (m.mat.uniforms.uLine.value = K(2.6, 3.4, yn))),
              m.alpha(Math.min(1, un * 3) * (1 - H.k(2, 8.2, 9.6))));
          } else m.alpha(0);
          for (let Re = 1; Re <= 7; Re++)
            G(H, "d" + Re, Mt, Re, "shimmer", {
              gain: 0.14 + 0.03 * Re,
              pitch: 0.7 + Re * 0.09,
              pan: ((Re * 37) % 10) / 10 - 0.5,
            });
          for (let Re = 9; Re <= 18; Re += 1.5)
            G(H, "e" + Re, Mt, Re, "shimmer", { gain: 0.3, pitch: 1.2 + (Re - 9) * 0.06 });
          (G(H, "r0", ct, 2.4, "rise", { gain: 0.4 }),
            G(H, "b1", V, 2.5, "select", {}),
            G(H, "r1", V, 3.7, "rise", { gain: 0.7, pitch: 1.1 }),
            G(H, "p2", ft, 0.15, "sub", { gain: 0.9 }),
            G(H, "m2", ft, 1.75, "boom", { gain: 0.5 }),
            G(H, "s2", ft, 6, "select", { pitch: 0.7 }),
            G(H, "h2", ft, 6.8, "shimmer", { gain: 0.5, pitch: 0.8 }),
            G(H, "r2", ft, 7.2, "rise", { gain: 0.6, pitch: 0.7 }),
            G(H, "c2", ft, 11.2, "boom", { gain: 0.45, pitch: 0.7 }),
            H.dt > 0 && i.audio.param("tension", Ct(0.15 + 0.25 * H.p[0] + 0.3 * H.p[1] + 0.3 * H.p[2])));
        },
        render(H, Y) {
          (s.render(n),
            A.showSun && A.A > 0 && r.draw(n, 0),
            A.showSun && A.A > 0 && r.draw(n, 1),
            A.showSun &&
              A.A > 0.02 &&
              l.render(n, {
                sx: A.cx * 0.5 + 0.5,
                sy: A.cy * 0.5 + 0.5,
                rays: K(0.15, 0.85, kt(Te(0.3, 0.9, A.A))),
                vols: 1,
              }),
            A.showEarth && o.render(n, A.k2 < 0.5 && A.D > 1.5));
          let q = A.A;
          (t.post(n, H, {
            exposure: 1,
            bloom: K(K(0.75, 0.2, kt(Te(1.6, 2.6, Y.at(2)))), 0.8, kt(Te(0.35, 0.85, q))),
            threshold: K(0.7, 1.15, kt(Te(0.8, 2.4, Y.at(2)))),
            radius: 0.85,
            tone: "aces",
            contrast: 1.07,
            saturation: 1.08,
            vignette: 0.22,
            grain: 0.03,
            halation: 0.5,
            time: Y.t,
          }),
            c.render(H));
        },
      };
    },
  },
  IR = new THREE.Matrix4(),
  NR = new THREE.Vector3();

export { yb };
