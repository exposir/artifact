/**
 * [INPUT]: 依赖 engine/gfx 的 Fe GLSL 片段。
 * [OUTPUT]: 提供卫星轨道表、选择倍率 cb、几何朝向 MR 与地球主 shader SR。
 * [POS]: 09-selectall 的静态数据与地球着色器底座。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Fe } from "../../engine/gfx";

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
}`;

export { xh, Ua, Ir, L0, cb, MR, SR };
