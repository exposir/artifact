/**
 * [INPUT]: 依赖 three 与 engine/gfx 的 Bn。
 * [OUTPUT]: 提供晨空、地形高度场和 Sb 远景构建器。
 * [POS]: 10-aim 的远景层；生成可投影的地形与天空。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Bn } from "../../engine/gfx";

var DR = new THREE.Vector3(0.66, 0.15, 0.7).normalize(),
  Mb = `
vec3 skyDawn(vec3 d,vec3 sun,float alt){ float mu=max(dot(d,sun),0.); float az=max(dot(normalize(d.xz+1e-4),normalize(sun.xz)),0.); float h=max(d.y+alt*.02,0.); float hz=exp(-h*8.); float hz2=exp(-h*2.8);
 vec3 zen=mix(vec3(.040,.052,.078),vec3(.008,.010,.015),alt); vec3 c=mix(zen,vec3(.215,.212,.225),hz2*.8*(1.-alt*.8)); c=mix(c,mix(vec3(.245,.262,.292),vec3(.90,.68,.47),pow(az,3.2)),hz*.85*(1.-alt*.7)); c+=vec3(1.,.66,.36)*(pow(mu,8.)*.24+pow(mu,60.)*.9)*(1.-alt*.6)+vec3(1.,.62,.30)*(pow(mu,420.)*1.6+pow(mu,3000.)*3.+smoothstep(.99988,.99993,mu)*12.)*(1.-alt*.6); return c; }`,
  Jv =
    Bn +
    `
vec3 noised(vec2 p){ vec2 i=floor(p),f=fract(p); vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.); float a=hash12(i),b=hash12(i+vec2(1,0)),c=hash12(i+vec2(0,1)),d=hash12(i+vec2(1,1)); return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx)); }
const mat2 M2=mat2(.8,-.6,.6,.8);
// height in metres, gradient in yz
vec3 terr(vec2 p,float lod){ float r=length(p); float cap=clamp(r/7000.,.0006,1.); float s=0.; vec2 d=vec2(0.); vec2 g=vec2(0.); float a=1250.; float f=1./7600.; vec2 q=p*f+vec2(3.1,7.7); mat2 m=mat2(1.,0.,0.,1.); vec2 dd=vec2(0.);
 for(int i=0;i<12;i++){ float wl=1./f; float fade=smoothstep(lod*1.5,lod*4.,wl); if(fade<=0.) break; float own=min(a,cap*1500.*.62); own=min(a,max(a*.0,cap*1500.*pow(.5,max(0.,float(i)-log2(1./cap)*.9)))); vec3 n=noised(q); dd+=m*n.yz; if(i<7){ float sg=n.x>.5?-1.:1.; float v=1.-abs(2.*n.x-1.); float v2=v*v*(1.6-.6*v); vec3 rd=vec3(v2,(3.2*v-1.8*v*v)*sg*2.*n.yz); float rk=i<5?.85:.5; n=mix(n,vec3(rd.x*.95+.02,rd.yz*.6),rk); } vec2 nd=m*n.yz; float k=1./(1.+dot(dd,dd)*.4); s+=own*(n.x-.46)*k*fade; g+=own*nd*f*k*fade; a*=.47; f*=2.02; q=M2*q*2.02; m=m*transpose(M2); }
 float base=-2.2-.135*r*1./(1.+r/7200.); float bg=-.135/((1.+r/7200.)*(1.+r/7200.)); float side=smoothstep(.10,.6,abs(p.y)/(abs(p.x)+30.)); float sm=mix(.86,2.6,side); s*=sm; g*=sm; return vec3(base+s,g+(r>1.?p/r*bg:vec2(0.))); }
`,
  UR = `float terrLo(vec2 p,float lod){ return terr(p,lod).x; }
 float sunShadow(vec2 w,float h0,float dist){ vec2 L=normalize(uSun.xz); float tn=uSun.y/length(uSun.xz); float m=-1.; float st=dist*.035+6.; float t=st*.6; for(int i=0;i<4;i++){ float hh=terrLo(w+L*t,max(dist*.05,t*.22)+6.)-(h0+t*tn); m=max(m,hh/(t*.10+2.)); t*=2.2; } return 1.-smoothstep(-.35,.45,m); }`;
function Sb(i) {
  let n = [],
    o = [];
  for (let h = 0; h <= 250; h++) for (let d = 0; d <= 300; d++) n.push(h / 250, d / 300, 0);
  for (let h = 0; h < 250; h++)
    for (let d = 0; d < 300; d++) {
      let p = h * 301 + d;
      o.push(p, p + 1, p + 300 + 1, p + 1, p + 300 + 2, p + 300 + 1);
    }
  let s = new THREE.BufferGeometry();
  (s.setAttribute("position", new THREE.Float32BufferAttribute(n, 3)), s.setIndex(o));
  let a = {
      uTime: { value: 0 },
      uSun: { value: DR },
      uPos: { value: new THREE.Vector3() },
      uYaw: { value: 0 },
      uR0: { value: 1 },
      uFade: { value: 1 },
      uAlt: { value: 0 },
      uPxA: { value: 0.001 },
    },
    r = `uniform vec3 uPos,uSun; uniform float uTime,uAlt,uPxA;
   vec3 fog(vec3 c,vec3 rel,float dist){ vec3 d=rel/dist; float h0=uPos.y; float H=105.; float base=-600.; float a=(h0-base)/H; float b=(h0+rel.y-base)/H; float od; float dy=rel.y; float e0=exp(-clamp(a,-8.,30.)),e1=exp(-clamp(b,-8.,30.)); float avg=abs(dy)>1.?H*(e1-e0)/(-dy):e0; od=avg*dist*.00027; float haze=dist/50000.*max(.5,exp(-max(h0,0.)/9000.)); float f=1.-exp(-od); float f2=1.-exp(-haze); float mu=max(dot(d,uSun),0.); vec3 mist=mix(vec3(.185,.20,.225),vec3(1.02,.81,.59),pow(mu,3.4)*.95); vec3 hz=skyDawn(normalize(vec3(d.x,max(d.y,.015),d.z)),uSun,uAlt); c=mix(c,hz,f2); return mix(c,mist,clamp(f,0.,.94)); }`,
    l = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: a,
      vertexShader: `precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 uPos; uniform float uYaw,uR0; out vec3 vRel; ${Jv}
    void main(){ float r=uR0*(exp(position.x*log(340000./uR0))); float an=uYaw+(position.y-.5)*3.3; vec2 off=vec2(cos(an),-sin(an))*r; vec2 w=uPos.xz+off; float lod=r*3.3/300.; vec3 h=terr(w,lod); float y=h.x-dot(w,w)/(2.*6371000.); vRel=vec3(off.x,y-uPos.y,off.y); gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*vRel,1.); }`,
      fragmentShader: `precision highp float; in vec3 vRel; out vec4 o; ${Jv}${Mb}${r}${UR}
    void main(){ float dist=length(vRel); vec2 w=uPos.xz+vRel.xz; float px=dist*uPxA; vec3 h=terr(w,px*.9); vec3 n=normalize(vec3(-h.y,1.,-h.z)); float slope=1.-n.y; float nl=max(dot(n,uSun),0.); float f1=noised(w/900.).x,f2=noised(w/130.+3.).x; float f3=mix(.5,hash12(floor(w/9.)),smoothstep(6.,1.,px));
     float bs=-2.2-.135*length(w)/(1.+length(w)/7200.); float up=(h.x-bs)/(120.+.05*length(w)); vec3 rock=vec3(.150,.148,.150),grass=vec3(.072,.076,.072),forest=vec3(.028,.032,.032),snow=vec3(.80,.80,.80); float f4=noised(w/34.+9.).x; vec3 a=mix(grass*(.75+.5*f4),rock*(.7+.6*f2),smoothstep(.06,.30,slope+f2*.1)); float fo=smoothstep(.40,.72,f1*.55+f2*.3+f4*.2)*smoothstep(.26,.08,slope); a=mix(a,forest*(.7+.6*f3),fo*.9); a=mix(a,snow,smoothstep(.05,1.05,up*.55+f2*.5+f4*.14-.12+h.x/2600.)*smoothstep(.5,.22,slope)*.85);
      float occ=mix(.18,1.,smoothstep(-.9,1.1,up)); float shd=mix(.35,1.,smoothstep(-.6,.3,up))*sunShadow(w,h.x,dist); nl*=mix(.02,1.,shd); float amb=(.5+.5*n.y)*occ; vec3 c=a*(vec3(.33,.39,.49)*amb*.50+vec3(1.,.81,.62)*nl*9.5+vec3(1.,.78,.54)*1.6*pow(1.-max(dot(n,-vRel/dist),0.),4.)*pow(max(dot(vRel/dist,uSun),0.),2.)*shd+vec3(.30,.32,.36)*max(0.,-dot(n,uSun)*.5+.5)*.06);
     // still water in the low ground
     o=vec4(fog(c,vRel,dist),1.); }`,
    }),
    c = new THREE.Mesh(s, l);
  c.frustumCulled = !1;
  let u = new THREE.Scene();
  u.add(c);
  let f = i.pass(
    Mb +
      Jv +
      `uniform vec3 uR,uU,uF,uSun; uniform vec2 uTan; uniform float uAlt; float fb(vec2 p){ return noised(p).x*.5+noised(p*2.1+3.).x*.25+noised(p*4.3+7.).x*.125+noised(p*8.7).x*.0625; }
   void main(){ vec2 n=vUv*2.-1.; vec3 d=normalize(uF+uR*n.x*uTan.x+uU*n.y*uTan.y); vec3 c=skyDawn(d,uSun,uAlt); if(d.y>.01){ vec2 q=d.xz/(d.y+.09); q=vec2(q.x*.35,q.y*1.1)*.7; float cl=fb(q+vec2(uTime*.01,0.)); float m=smoothstep(.46,.8,cl)*smoothstep(.0,.12,d.y)*(1.-uAlt); float mu=max(dot(d,uSun),0.); c=mix(c,mix(vec3(.22,.225,.24),vec3(1.1,.76,.48),pow(mu,2.5)),m*.26*smoothstep(.9996,.997,mu)); } o=vec4(c,1.); }`,
    {
      uR: new THREE.Vector3(),
      uU: new THREE.Vector3(),
      uF: new THREE.Vector3(),
      uSun: a.uSun,
      uTan: new THREE.Vector2(),
      uAlt: a.uAlt,
    },
  );
  return {
    U: a,
    scene: u,
    draw(h, d, p, x, v, m, g) {
      ((a.uTime.value = p),
        a.uPos.value.copy(x),
        (a.uYaw.value = v),
        (a.uAlt.value = m),
        (a.uR0.value = Math.max(0.25, g * 0.25)));
      let b = h.matrixWorld.elements;
      (f.u.uR.value.set(b[0], b[1], b[2]),
        f.u.uU.value.set(b[4], b[5], b[6]),
        f.u.uF.value.set(-b[8], -b[9], -b[10]),
        f.u.uTan.value.set(1 / h.projectionMatrix.elements[0], 1 / h.projectionMatrix.elements[5]),
        (f.u.uTime.value = p),
        (a.uPxA.value = 2 / h.projectionMatrix.elements[5] / i.H),
        f.render(d, !0));
      let y = h.near,
        S = h.far;
      ((h.near = Math.max(0.05, g * 0.05)),
        (h.far = 6e5),
        h.updateProjectionMatrix(),
        i.draw(u, h, d, { clear: !1 }),
        (h.near = y),
        (h.far = S),
        h.updateProjectionMatrix());
    },
  };
}

export { DR, Mb, Jv, UR, Sb };
