/**
 * [INPUT]: 依赖 three、engine/math 的 Ve/ze、engine/gfx 的 Fe 与 10-aim/prelude 的 N0。
 * [OUTPUT]: 提供月球、地球、星空、行星珠链与 Eb 天体构建器。
 * [POS]: 10-aim 的天体层；生成月球表面、地球大气和星尘。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Ve, ze } from "../../engine/math";
import { Fe } from "../../engine/gfx";
import { N0 } from "./prelude";

var Ha = THREE.Vector3;
function Eb(i) {
  let t = i.r,
    e = i.target({ w: 2048, h: 2048, type: THREE.HalfFloatType }),
    n = i.target({ w: 2048, h: 2048, type: THREE.HalfFloatType, mips: !0 }),
    o =
      "vec3 disc2dir(vec2 uv){ vec2 q=(uv*2.-1.)*1.18; float r2=min(dot(q,q),1.999); float z=1.-r2; float k=sqrt(max(2.-r2,0.)); return vec3(z,q.y*k,q.x*k); }",
    s = i.pass(
      Fe +
        o +
        `
   vec2 crat(vec3 p,float f,float dens,float seed){ vec3 q=p*f; vec3 b=floor(q-.5); float h=0.,al=0.; for(int k=0;k<8;k++){ vec3 c=b+vec3(k&1,(k>>1)&1,(k>>2)&1); vec3 rn=hash33(c+seed); if(rn.z*1.37-floor(rn.z*1.37)>dens) continue; vec3 ct=c+.5+(rn-.5)*.55; ct=normalize(ct)*f; float R=.16+.26*rn.x*rn.x; float d=length(q-ct)/R; if(d>2.6) continue; float fresh=rn.y; float bowl=d<1.?(-.75+1.05*d*d*d):0.; bowl=max(bowl,-.45); float rim=.36*exp(-(d-1.)*(d-1.)*(d<1.?30.:6.)); float pk=(R>.3?1.:0.)*.28*exp(-d*d*36.); float w=R/f; h+=(bowl*smoothstep(1.06,.94,d)+rim+pk)*w*(.16+.62*fresh*fresh); al+=(fresh>.86?1.:0.)*(.55*exp(-d*1.4)+.2*smoothstep(1.,.6,d))*(.5+.5*R); } return vec2(h,al); }
   void main(){ vec3 p=disc2dir(vUv); float mare=0.; { vec3 w=p+.16*vec3(fbm(p*2.3+1.),fbm(p*2.3+5.),fbm(p*2.3+9.))-.08; float a=0.; a=max(a,1.-smoothstep(.30,.42,length(w-normalize(vec3(.75,.50,-.42))))); a=max(a,1.-smoothstep(.20,.30,length(w-normalize(vec3(.80,.42,.22))))); a=max(a,1.-smoothstep(.20,.31,length(w-normalize(vec3(.86,.14,.42))))); a=max(a,1.-smoothstep(.12,.19,length(w-normalize(vec3(.66,.24,.72))))); a=max(a,1.-smoothstep(.26,.44,length(w-normalize(vec3(.72,.05,-.62))))); a=max(a,1.-smoothstep(.12,.25,length(w-normalize(vec3(.88,-.26,-.28))))); a=max(a,1.-smoothstep(.13,.22,length(w-normalize(vec3(.78,-.12,.60))))); mare=a; }
    float h=0.,al=0.; float rough=mix(1.,.16,mare); vec2 c; c=crat(p,3.6,.5*rough,3.); h+=c.x*.45; al+=c.y*.5; c=crat(p,7.5,.55*rough+.02,11.); h+=c.x*.62; al+=c.y*.8; c=crat(p,15.,.55*rough+.04,19.); h+=c.x*.8; al+=c.y*.8; c=crat(p,31.,.5*rough+.05,23.); h+=c.x*.95; al+=c.y*.5; c=crat(p,63.,.5*rough+.07,31.); h+=c.x; al+=c.y*.3; c=crat(p,128.,.5*rough+.1,41.); h+=c.x; c=crat(p,250.,.5,53.); h+=c.x*.9; h+=(fbm(p*9.)-.5)*.022*rough+(fbm(p*40.)-.5)*.004;
    float n=fbm(p*6.+3.); float n2=fbm(p*34.); float alb=mix(.60+.16*(n-.5)+.12*(n2-.5),.27+.10*(n-.5)+.06*(n2-.5),mare); alb+=al*.16*(1.-mare*.5); 
    // one big rayed crater in the south
    vec3 ty=normalize(vec3(.70,-.69,-.10)); float td=acos(clamp(dot(p,ty),-1.,1.)); vec3 tx=normalize(cross(ty,vec3(0,1,0))),tz=cross(tx,ty); float an=atan(dot(p,tz),dot(p,tx)); float ray=pow(vnoise(vec2(an*5.,td*1.2)),2.2)+.7*pow(vnoise(vec2(an*13.+3.,td*2.)),3.); alb+=ray*.36*exp(-td*1.55)*smoothstep(.04,.10,td); float d=td/.052; h+=(d<1.?(-.8+1.1*d*d*d):0.)*.03*smoothstep(1.1,.9,d)+.018*exp(-(d-1.)*(d-1.)*9.)+.012*exp(-d*d*40.); alb+=.18*smoothstep(1.3,.8,d);
    o=vec4(h,alb,mare,1.); }`,
    ),
    a = i.pass(
      o +
        "uniform sampler2D tA; void main(){ vec2 px=vec2(1./2048.); vec3 p=disc2dir(vUv); float hx=texture(tA,vUv+vec2(px.x,0)).r,hX=texture(tA,vUv-vec2(px.x,0)).r,hy=texture(tA,vUv+vec2(0,px.y)).r,hY=texture(tA,vUv-vec2(0,px.y)).r; vec3 a=disc2dir(vUv+vec2(px.x,0))*(1.+hx)-disc2dir(vUv-vec2(px.x,0))*(1.+hX); vec3 b=disc2dir(vUv+vec2(0,px.y))*(1.+hy)-disc2dir(vUv-vec2(0,px.y))*(1.+hY); vec3 n=normalize(cross(a,b)); if(dot(n,p)<0.) n=-n; float h0=texture(tA,vUv).r; float occ=0.; for(int i=0;i<8;i++){ float an=float(i)*.785; vec2 d=vec2(cos(an),sin(an)); occ+=max(0.,texture(tA,vUv+d*px*5.).r-h0)+max(0.,texture(tA,vUv+d*px*14.).r-h0)*.6; } n-=p*dot(n,p)*0.; vec4 t=texture(tA,vUv); o=vec4(n,t.g*(1.-clamp(occ*3.,0.,.22))); }",
      { tA: null },
    ),
    r = i.target({ w: 2048, h: 1024, type: THREE.HalfFloatType, mips: !0, wrap: THREE.RepeatWrapping }),
    l = i.pass(
      Fe +
        `float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<7;i++){ s+=a*vnoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.52; } return s; }
   void main(){ float lo=(vUv.x-.5)*6.28318,la=(vUv.y-.5)*3.14159; vec3 p=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)); float land=fb(p*1.9+vec3(4.3,1.2,7.7)); float w1=fb(p*2.6+9.),w2=fb(p*2.6+21.); vec3 q=p*3.1+vec3(w1,w2*.6,w1-w2)*1.9; float cl=fb(q); float fine=fb(p*16.+vec3(w1*3.,w2*3.,0.)); float band=.10*cos(la*6.)+.05*cos(la*12.); float wsp=fb(vec3(p.x*9.,p.y*9.,p.z*9.)+vec3(w2,w1,w2-w1)*5.); float c=smoothstep(.44,.72,cl+band*.6+(fine-.5)*.2+(wsp-.5)*.55); float cu=smoothstep(.55,.72,fb(p*26.+w1*4.))*smoothstep(.40,.52,cl); c=max(c,cu*.7); o=vec4(smoothstep(.548,.56,land),c,fine,land); }`,
    ),
    c = () => ({ uR: new Ha(), uU: new Ha(), uF: new Ha(), uTan: new THREE.Vector2() }),
    u = (nt, Mt) => {
      let Et = Mt.matrixWorld.elements,
        at = Mt.projectionMatrix.elements;
      (nt.u.uR.value.set(Et[0], Et[1], Et[2]),
        nt.u.uU.value.set(Et[4], Et[5], Et[6]),
        nt.u.uF.value.set(-Et[8], -Et[9], -Et[10]),
        nt.u.uTan.value.set(1 / at[0], 1 / at[5]));
    },
    f = i.pass(
      Fe +
        `uniform vec3 uR,uU,uF; uniform vec2 uTan; uniform float uA; float f4(vec3 p){ return vnoise(p)*.5+vnoise(p*2.1+3.)*.27+vnoise(p*4.5+7.)*.15+vnoise(p*9.4+1.)*.08; }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); vec3 ax=normalize(vec3(-.10,.80,-.60)); float b=dot(d,ax); vec3 w=d*2.4; float n1=f4(w+vec3(5.)); vec3 wq=d*4.2+vec3(n1*2.2,f4(d*3.+2.)*1.6,0.); float n2=f4(wq); float n3=f4(wq*2.7+4.); float bb=b+(n1-.5)*.10; float band=exp(-bb*bb/.045); float core=exp(-bb*bb/.0075); float lane=smoothstep(.40,.66,n2*.7+n3*.3)*exp(-pow((b+(n2-.5)*.16)/.10,2.)); vec3 c=vec3(.0016,.0017,.0020); c+=vec3(.0150,.0148,.0150)*band*(.65+.35*n3); c+=vec3(.046,.041,.0355)*core*(.6+.5*n3); c*=1.-.6*lane; o=vec4(c*uA,1.); }`,
      { ...c(), uA: 1 },
    ),
    h = ze(5),
    d = 11e3,
    p = new Float32Array(d * 3),
    x = new Float32Array(d * 4);
  for (let nt = 0; nt < d; nt++) {
    let Mt = h() * 2 - 1,
      Et = h() * Ve,
      at = Math.sqrt(1 - Mt * Mt);
    {
      let j = at * Math.cos(Et),
        J = Mt,
        Pt = at * Math.sin(Et);
      if (nt > 5200) {
        let D = Math.hypot(-0.1, 0.8, -0.6),
          z = (j * -0.1 + J * 0.8 + Pt * -0.6) / D,
          pt = z * (1 - (0.1 + 0.25 * h()));
        ((j -= (-0.1 / D) * pt), (J -= (0.8 / D) * pt), (Pt -= (-0.6 / D) * pt));
        let ht = Math.hypot(j, J, Pt);
        ((j /= ht), (J /= ht), (Pt /= ht));
      }
      p.set([j, J, Pt], nt * 3);
    }
    let rt = Math.pow(h(), 7) * (nt > 5200 ? 0.35 : 1),
      U = h();
    x.set([rt, U, h(), 0.35 + 0.65 * h()], nt * 4);
  }
  let v = new THREE.BufferGeometry();
  (v.setAttribute("position", new THREE.BufferAttribute(p, 3)),
    v.setAttribute("aS", new THREE.BufferAttribute(x, 4)));
  let m = { uTime: { value: 0 }, uA: { value: 1 }, uPx: { value: 1 } },
    g = {
      transparent: !0,
      depthWrite: !1,
      depthTest: !1,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      glslVersion: THREE.GLSL3,
    },
    b = new THREE.Points(
      v,
      new THREE.RawShaderMaterial({
        ...g,
        uniforms: m,
        vertexShader:
          "precision highp float; in vec3 position; in vec4 aS; uniform mat4 viewMatrix,projectionMatrix; uniform float uTime,uA,uPx; out vec3 vC; void main(){ vec4 v=vec4(mat3(viewMatrix)*position*1000.,1.); gl_Position=projectionMatrix*v; gl_Position.z=gl_Position.w*.9; float s=(1.35+aS.x*2.6)*uPx; gl_PointSize=s+1.2; vec3 col=mix(vec3(1.,.80,.60),vec3(.80,.88,1.),aS.y); vC=col*(.085+.95*aS.x)*aS.w*(1.1+.25*sin(uTime*(1.+aS.z*2.)+aS.z*90.))*uA*3.1; }",
        fragmentShader:
          "precision highp float; in vec3 vC; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; o=vec4(vC*exp(-r*r*3.2)*smoothstep(1.,.8,r),0.); }",
      }),
    );
  b.frustumCulled = !1;
  let y = 520,
    S = new Float32Array(y * 4),
    M = new THREE.InstancedBufferGeometry();
  for (let nt = 0; nt < y; nt++) S.set([h(), h(), h(), h()], nt * 4);
  (M.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)),
    M.setIndex([0, 1, 2, 0, 2, 3]),
    M.setAttribute("aR", new THREE.InstancedBufferAttribute(S, 4)),
    (M.instanceCount = y));
  let w = {
      uTr: { value: 0 },
      uLen: { value: 0 },
      uA: { value: 0 },
      uRes: { value: new THREE.Vector2() },
      uCol: { value: new Ha(1, 0.93, 0.84) },
    },
    E = new THREE.Mesh(
      M,
      new THREE.RawShaderMaterial({
        ...g,
        side: THREE.DoubleSide,
        uniforms: w,
        vertexShader:
          "precision highp float; in vec3 position; in vec4 aR; uniform mat4 viewMatrix,projectionMatrix; uniform float uTr,uLen,uA; uniform vec2 uRes; out vec2 vU; out vec3 vC; void main(){ float L=44.; float x=mod(aR.x*L-uTr,L)-L*.35; float an=aR.y*6.28318; float ra=1.6+13.*sqrt(aR.z); vec3 p=vec3(x,cos(an)*ra,sin(an)*ra); vec3 q=p+vec3(uLen*(1.+aR.w),0.,0.); vec4 a=projectionMatrix*vec4(mat3(viewMatrix)*p,1.),b=projectionMatrix*vec4(mat3(viewMatrix)*q,1.); float ok=step(.1,a.w)*step(.1,b.w); vec2 s=a.xy/a.w*uRes,t=b.xy/b.w*uRes; vec2 d=t-s; float l=length(d); d=l>1e-3?d/l:vec2(1,0); vec2 n=vec2(-d.y,d.x); float w=(1.1+.7*aR.w*step(.8,aR.w)); vec2 c=mix(s-d*w,t+d*w,position.x)+n*position.y*w; vU=vec2(position.x,position.y); gl_Position=ok>.5?vec4(c/uRes,0.,1.):vec4(2.,2.,2.,1.); float fd=smoothstep(L*.63,L*.3,x)*smoothstep(-L*.35,-L*.2,x)*smoothstep(0.,2.,a.w); vC=mix(vec3(1.,.84,.66),vec3(.86,.91,.97),aR.w)*uA*.62*fd*(.2+.8*aR.w*aR.w)/(1.+l*.012); }",
        fragmentShader:
          "precision highp float; in vec2 vU; in vec3 vC; out vec4 o; void main(){ float a=exp(-vU.y*vU.y*2.4)*smoothstep(0.,.1,vU.x)*smoothstep(1.,.6,vU.x); o=vec4(vC*a,0.); }",
      }),
    );
  E.frustumCulled = !1;
  let T = new THREE.Scene();
  T.add(b, E);
  let _ = i.pass(
    Fe +
      `uniform vec3 uR,uU,uF,uSun,uO; uniform vec2 uTan; uniform float uC,uA,uPxA,uSpin; uniform sampler2D tE;
   vec4 em(vec3 p){ float lo=atan(p.z,p.x),la=asin(clamp(p.y,-1.,1.)); return textureLod(tE,vec2(lo/6.28318+.5,la/3.14159+.5),0.); }
   float fine(vec3 p){ return vnoise(p*180.)*.5+vnoise(p*430.)*.3+vnoise(p*1100.)*.2; }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); float b=dot(uO,d); float disc=b*b-uC; float mu=dot(d,uSun); vec3 c=vec3(0.); float al=0.;
    float tca=-b; vec3 pc=uO+d*tca; float rm=length(pc); float H=.0072; 
    if(disc>0.&&-b-sqrt(disc)>0.){ float t=-b-sqrt(disc); vec3 p=normalize(uO+d*t); vec3 pr=vec3(p.x*cos(uSpin)-p.y*sin(uSpin),p.x*sin(uSpin)+p.y*cos(uSpin),p.z); pr=vec3(pr.y,pr.z,pr.x); vec4 m=em(pr); float px=t*uPxA; float det=smoothstep(.006,.0006,px); float fn=0.; if(det>0.) fn=(fine(pr)-.5)*det; float nl=dot(p,uSun); float day=smoothstep(-.10,.22,nl); float land=smoothstep(.4,.6,m.r+fn*.8); vec3 alb=mix(vec3(.010,.017,.030),mix(vec3(.10,.085,.055),vec3(.055,.06,.035),m.b),land); vec3 V=-d; vec3 hv=normalize(V+uSun); float nv=max(dot(p,V),0.); vec3 warm=mix(vec3(1.,.55,.30),vec3(1.,.94,.86),smoothstep(-.02,.24,nl)); vec3 sunl=warm*3.0*smoothstep(-.04,.30,nl)*(.05+max(nl,0.)); c=alb*sunl*1.3; float gl=pow(max(dot(p,hv),0.),70.)*(1.-land); c+=warm*gl*.9*day;
      float cl=clamp(m.g+fn*1.1*smoothstep(.05,.6,m.g+.1),0.,1.); vec4 m2=vec4(0.); float cs=em(normalize(pr+vec3(0.,0.,0.)+vec3(.004,.002,.004))).g; vec3 cc=vec3(.86,.85,.83)*(sunl*.62*(1.-.35*clamp(cs-cl+.2,0.,1.))+warm*.05*day); c=mix(c,cc,cl*.93);
      float path=1./max(nv,.06); float air=1.-exp(-.105*path); vec3 ac=mix(vec3(.50,.57,.68),vec3(.95,.60,.36),exp(-max(nl,0.)*9.))*.42; c=mix(c,ac*day*smoothstep(-.12,.5,nl),air*.5); al=1.; c+=vec3(.006,.007,.009); }
    // thin bright air at the limb
    { vec3 pn=normalize(pc); float alt=max(rm-1.,0.); float hit=disc>0.&&-b-sqrt(disc)>0.?1.:0.; float dens=exp(-alt/H); float nl=dot(pn,uSun); float lit=smoothstep(-.22,.18,nl); vec3 ac=mix(vec3(1.,.55,.28),vec3(.66,.74,.84),smoothstep(-.05,.30,nl)); float fw=.5+1.6*pow(max(mu,0.),5.); float a=dens*lit*fw; float w=smoothstep(-.06,.10,tca); if(hit<.5){ c+=ac*(a*.62+exp(-alt/(H*2.4))*lit*.05)*w; al=max(al,clamp(dens*1.2,0.,1.)*w); } }
    o=vec4(c,al)*uA; }`,
    { ...c(), uSun: N0, uO: new Ha(), uC: 0, uA: 1, uPxA: 0.001, uSpin: 0, tE: null },
    { blending: THREE.CustomBlending, transparent: !0 },
  );
  ((_.material.blendSrc = THREE.OneFactor), (_.material.blendDst = THREE.OneMinusSrcAlphaFactor));
  let R = new THREE.Scene(),
    L =
      "precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uS; out vec3 vN,vP; void main(){ vN=position; vP=uS.xyz+position*uS.w; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*vP,1.); }",
    k = new THREE.SphereGeometry(1, 160, 100),
    P = new THREE.SphereGeometry(1, 96, 64),
    C = {
      uS: { value: new THREE.Vector4() },
      uSun: { value: new Ha(-0.2, 0.3, 1).normalize() },
      tN: { value: null },
      uTouch: { value: 0 },
      uTime: { value: 0 },
      uE: { value: 1 },
      uLib: { value: 0 },
    },
    A = new THREE.Mesh(
      k,
      new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: C,
        vertexShader: L,
        fragmentShader: `precision highp float; in vec3 vN,vP; out vec4 o; uniform vec4 uS; uniform vec3 uSun; uniform sampler2D tN; uniform float uTouch,uTime,uE,uLib;
   void main(){ vec3 p=normalize(vN); vec3 f=vec3(-p.x,p.y,-p.z); float cl=cos(uLib),sl=sin(uLib); f.xz=mat2(cl,-sl,sl,cl)*f.xz; float x=max(f.x,-.28); vec2 q=f.zy/sqrt(1.+x); vec2 uv=q/1.18*.5+.5; vec4 t=texture(tN,uv); vec3 nn=t.xyz; nn.xz=mat2(cl,sl,-sl,cl)*nn.xz; vec3 n=normalize(vec3(-nn.x,nn.y,-nn.z)); vec3 V=normalize(-vP); float ng=dot(p,uSun); float relief=mix(1.15,1.0,smoothstep(.05,.7,ng)); n=normalize(mix(p,n,relief)); float nl=max(dot(n,uSun),0.)*smoothstep(-.10,.16,ng); float nv=max(dot(n,V),.08); float ls=nl/(nl+nv*.8+.08)*.62+nl*.62; float al=t.a; al=al*al*1.25+.03; vec3 alb=al*vec3(1.,.955,.895); vec3 c=alb*ls*vec3(1.,.94,.85)*1.75*(.4+.6*smoothstep(-.1,.7,ng))*uE; c+=(alb*.4+.13)*vec3(.62,.64,.68)*.13*(.35+.65*max(0.,dot(p,V)))*max(0.,.5-.5*p.x)*uE; float td=length(vP-(uS.xyz-vec3(uS.w,0.,0.)))/uS.w; c+=vec3(.86,.9,1.)*uTouch*(exp(-td*td*1400.)*5.+exp(-td*14.)*.42*(.8+.2*sin(uTime*2.6))+.35*smoothstep(.012,.0,abs(td-fract(uTime*.35)*.5))*(1.-fract(uTime*.35))); o=vec4(c,1.); }`,
      }),
    );
  ((A.frustumCulled = !1),
    R.add(A),
    (A.material.transparent = !0),
    (A.material.blending = THREE.CustomBlending),
    (A.material.blendSrc = THREE.OneFactor),
    (A.material.blendDst = THREE.ZeroFactor));
  let N = (nt) => {
      let Mt = {
          uS: { value: new THREE.Vector4() },
          uSun: { value: N0 },
          uTime: { value: 0 },
          uE: { value: 1 },
        },
        Et = new THREE.Mesh(
          P,
          new THREE.RawShaderMaterial({
            glslVersion: THREE.GLSL3,
            uniforms: Mt,
            vertexShader: L,
            fragmentShader: `precision highp float; in vec3 vN,vP; out vec4 o; uniform vec3 uSun; uniform float uTime,uE; ${Fe}
     void main(){ vec3 p=normalize(vN); vec3 V=normalize(-vP); float nl=dot(p,uSun); float nv=max(dot(p,V),0.); vec3 a; float rim=.0;
      ${nt === 0 ? "float n=fbm(p*2.2+3.),n2=fbm(p*7.); a=mix(vec3(.46,.25,.14),vec3(.20,.12,.085),smoothstep(.42,.62,n+n2*.15)); a=mix(a,vec3(.85,.80,.74),smoothstep(.88,.93,abs(p.y)+n2*.08)); rim=.25;" : nt === 1 ? "float la=p.y*9.+.45*(vnoise(vec3(p.xz*3.5,p.y*9.))-.5)+.25*vnoise(vec3(p.xz*9.,p.y*30.+2.)); float b=vnoise(vec2(la,1.5))*.6+vnoise(vec2(la*2.7,4.))*.4; float tb=fbm(vec3(p.x*6.,p.y*26.,p.z*6.)); a=mix(vec3(.80,.70,.56),vec3(.45,.28,.17),smoothstep(.35,.7,b+(tb-.5)*.35)); float sp=length((p-normalize(vec3(-.75,-.33,.55)))*vec3(1.,2.,1.)); a=mix(a,vec3(.55,.25,.14),smoothstep(.24,.15,sp)); rim=.3;" : nt === 2 ? "float b=vnoise(vec2(p.y*11.,2.))*.6+vnoise(vec2(p.y*27.,5.))*.4; a=mix(vec3(.82,.70,.50),vec3(.62,.50,.33),b); vec3 rn=normalize(vec3(.18,.92,.34)); float ts=-dot(p,rn)/dot(uSun,rn); vec3 rp=p+uSun*ts; float rr=length(rp); if(ts>0.&&rr>1.35&&rr<2.25) nl*=.35; rim=.3;" : "float b=fbm(vec3(p.x*2.,p.y*9.,p.z*2.)); a=mix(vec3(.46,.55,.64),vec3(.32,.40,.50),b); rim=.45;"}
      float l=smoothstep(-.05,.9,nl); l*=l*.55+.45; a=mix(vec3(dot(a,vec3(.3,.55,.15))),a,.62); a=pow(a,vec3(1.5)); vec3 c=a*l*vec3(1.,.93,.84)*1.8*uE; c+=vec3(1.,.8,.6)*rim*pow(1.-nv,3.)*smoothstep(-.1,.5,nl)*.9*uE; c+=a*.012; o=vec4(c,1.); }`,
          }),
        );
      return ((Et.frustumCulled = !1), R.add(Et), { m: Et, u: Mt });
    },
    G = [0, 1, 2, 3].map(N),
    B = G[2].u,
    ot = new THREE.RingGeometry(1.3, 2.3, 160, 1);
  {
    let nt = new THREE.Quaternion().setFromUnitVectors(new Ha(0, 0, 1), new Ha(0.18, 0.92, 0.34).normalize());
    ot.applyQuaternion(nt);
  }
  let ut = new THREE.Mesh(
    ot,
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: B,
      side: THREE.DoubleSide,
      transparent: !0,
      vertexShader: L,
      fragmentShader: `precision highp float; in vec3 vN,vP; out vec4 o; uniform vec3 uSun; uniform float uE; ${Fe} void main(){ float r=length(vN); float b=vnoise(vec2(r*26.,1.))*.5+vnoise(vec2(r*70.,3.))*.3+vnoise(vec2(r*9.,5.))*.35; float gap=smoothstep(.02,.05,abs(r-1.96)); float a=smoothstep(1.3,1.36,r)*smoothstep(2.3,2.24,r)*gap*(.35+.6*b); float t=-dot(vN,uSun); float sh=1.; if(t>0.||true){ float bb=dot(vN,uSun); float cc=dot(vN,vN)-1.; float ds=bb*bb-cc; if(ds>0.&&bb<0.) sh=mix(.06,1.,smoothstep(.06,0.,ds)); } o=vec4(vec3(.74,.62,.45)*.95*sh*uE*(.5+.6*b),1.)*a; o.a=a; }`,
    }),
  );
  ((ut.material.blending = THREE.CustomBlending),
    (ut.material.blendSrc = THREE.OneFactor),
    (ut.material.blendDst = THREE.OneMinusSrcAlphaFactor),
    (ut.frustumCulled = !1),
    R.add(ut));
  let lt = 8,
    Z = new Float32Array(lt * 3),
    H = new Float32Array(lt * 4),
    Y = new THREE.InstancedBufferGeometry();
  (Y.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
    Y.setIndex([0, 1, 2, 0, 2, 3]));
  let q = new THREE.InstancedBufferAttribute(Z, 3),
    st = new THREE.InstancedBufferAttribute(H, 4);
  (q.setUsage(THREE.DynamicDrawUsage),
    st.setUsage(THREE.DynamicDrawUsage),
    Y.setAttribute("aP", q),
    Y.setAttribute("aS", st));
  let ct = { uRes: { value: new THREE.Vector2() }, uTime: { value: 0 } },
    V = new THREE.Mesh(
      Y,
      new THREE.RawShaderMaterial({
        ...g,
        depthTest: !0,
        side: THREE.DoubleSide,
        uniforms: ct,
        vertexShader:
          "precision highp float; in vec3 position,aP; in vec4 aS; uniform mat4 viewMatrix,projectionMatrix; uniform vec2 uRes; out vec2 vU; out vec4 vC; void main(){ vec4 c=projectionMatrix*vec4(mat3(viewMatrix)*aP,1.); c.xy+=position.xy*aS.w*22./uRes*c.w; vU=position.xy*22.; vC=vec4(aS.rgb,1.); gl_Position=c; if(c.w<.02) gl_Position=vec4(2.,2.,2.,1.); }",
        fragmentShader:
          "precision highp float; in vec2 vU; in vec4 vC; out vec4 o; void main(){ float r=length(vU); float w=smoothstep(22.,8.,r); vec3 c=vC.rgb*(exp(-r*r*.9)*1.+.10*exp(-r*.75)+.012/(1.+r*r*.05))*w; o=vec4(c,0.); }",
      }),
    );
  ((V.frustumCulled = !1), (V.renderOrder = 30));
  let ft = new THREE.Scene();
  return (
    ft.add(V),
    {
      bodies: R,
      moon: A,
      moonU: C,
      beads: G,
      ring: ut,
      sky: f,
      earth: _,
      kU: w,
      sU: m,
      init() {
        (s.render(e),
          (a.u.tA.value = e.texture),
          a.render(n),
          (n.texture.anisotropy = 8),
          (C.tN.value = n.texture),
          l.render(r),
          (_.u.tE.value = r.texture));
      },
      drawSky(
        nt,
        Mt,
        Et,
        { a: at = 1, stars: rt = 1, trav: U = 0, len: j = 0, streak: J = 0, clear: Pt = !0 } = {},
      ) {
        (Pt && (u(f, nt), (f.u.uA.value = at), (f.u.uTime.value = Et), f.render(Mt, !0)),
          (m.uTime.value = Et),
          (m.uA.value = rt),
          (m.uPx.value = i.H / 1080),
          (w.uTr.value = U),
          (w.uLen.value = j),
          (w.uA.value = J),
          w.uRes.value.set(i.W * 0.5, i.H * 0.5),
          (E.visible = J > 0.002),
          (b.visible = rt > 0.002),
          i.draw(T, nt, Mt, { clear: !1 }));
      },
      drawEarth(nt, Mt, Et, at, rt, U) {
        (u(_, nt),
          _.u.uO.value.copy(Et),
          (_.u.uC.value = at),
          (_.u.uA.value = rt),
          (_.u.uSpin.value = U),
          (_.u.uPxA.value = 2 / nt.projectionMatrix.elements[5] / i.H),
          _.render(Mt));
      },
      glow(nt, Mt, Et, at, rt, U, j, J) {
        ((Z[nt * 3] = Mt),
          (Z[nt * 3 + 1] = Et),
          (Z[nt * 3 + 2] = at),
          (H[nt * 4] = rt),
          (H[nt * 4 + 1] = U),
          (H[nt * 4 + 2] = j),
          (H[nt * 4 + 3] = J));
      },
      drawGlow(nt, Mt, Et, at) {
        ((Y.instanceCount = Et),
          (q.needsUpdate = st.needsUpdate = !0),
          ct.uRes.value.set(i.W * 0.5, i.H * 0.5),
          (ct.uTime.value = at),
          i.draw(ft, nt, Mt, { clear: !1 }));
      },
    }
  );
}

export { Ha, Eb };
