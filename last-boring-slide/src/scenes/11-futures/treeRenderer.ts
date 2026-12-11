/**
 * [INPUT]: 依赖 three、engine/math 的 ze 与同目录 materials/environmentCommon/terrainNoise。
 * [OUTPUT]: 提供 c2 单树、叶片实例与风摆渲染器。
 * [POS]: 11-futures 的树木材质层；消费 kb 几何并生成双世界树实例。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { ze } from "../../engine/math";
import { cn, Gn, pn } from "./materials";
import { O0, WORLD_POSITION } from "./environmentCommon";
import { xi } from "./terrainNoise";

export function c2(i, t, e, n, o) {
  let s = "gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);",
    a = { uO: new THREE.Vector3(xi.x, n, xi.z) },
    r = cn(
      e.wood,
      pn(
        i,
        `in vec3 normal; in vec4 aG; uniform vec3 uO; out vec3 vW,vN,vL; void main(){ vec3 p=position; float g=gust(uO.xz+p.xz*.6); float sw=(g*.07+.02*sin(uT*1.3+p.y))*uWind*p.y*p.y*.18; p+=vec3(-.95,0.,.3)*sw; vW=uO+p; vN=normal; vL=position; ${s} }`,
        `in vec3 vW,vN,vL; void main(){ vec3 N=normalize(vN); float a=atan(N.x,N.z); float n=texture(tNo,vec2(a*.6,vL.y*.35)).g*.6+texture(tNo,vec2(a*1.9+vL.x,vL.y*1.1)).g*.4; vec3 alb=mix(vec3(.055,.042,.032),vec3(.20,.16,.125),n); ${o ? "alb=vec3(.62,.645,.68)*(.5+.65*n);" : "alb=mix(alb,vec3(.10,.14,.045),smoothstep(.5,.8,n)*sat(N.y+.3)*.6);"} float sh=mix(.35,1.,shadow(vW+N*.05,.4)); fin(alb*(sunC()*sat(dot(N,uSunL)*.8+.2)*sh+ambient(N)*${o ? "1.25" : ".8"}),vW); }`,
      ),
      2,
    ),
    l = o ? [e.last] : e.leaves,
    c = l.length,
    u = new Float32Array(c * 4),
    f = new Float32Array(c * 4),
    h = ze(9),
    d = 0,
    p = 0,
    x = 0;
  for (let y of e.leaves) ((d += y[0]), (p += y[1]), (x += y[2]));
  let v = e.leaves.length;
  ((d /= v), (p /= v), (x /= v));
  let m = 0;
  for (let y of e.leaves) m = Math.max(m, Math.hypot(y[0] - d, (y[1] - p) * 1.2, y[2] - x));
  l.forEach((y, S) => {
    (u.set([y[0], y[1], y[2], Math.hypot(y[0] - d, (y[1] - p) * 1.2, y[2] - x) / m], S * 4),
      f.set([h(), h(), h(), h()], S * 4));
  });
  let g = new THREE.BufferGeometry();
  (g.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-0.5, 0, 0, -0.12, 0.42, 0.1, -0.12, -0.42, 0.1, 0.5, 0, 0]),
      3,
    ),
  ),
    g.setIndex([0, 2, 1, 1, 2, 3]));
  let b = cn(
    Gn(g, c, { iP: [u, 4], iA: [f, 4] }),
    pn(
      i,
      `in vec4 iP,iA; uniform vec3 uO,uC; out vec3 vW,vN; out vec4 vA; void main(){ vec3 b=iP.xyz; float g=gust(uO.xz+b.xz*.6); float sw=(g*.07+.02*sin(uT*1.3+b.y))*uWind*b.y*b.y*.18; vec3 p=b+vec3(-.95,0.,.3)*sw; float f=uWind*(.4+.9*g); p+=vec3(sin(uT*2.1+iA.x*30.),sin(uT*2.7+iA.y*30.),sin(uT*1.9+iA.z*30.))*.012*f; float a=iA.x*6.283+.5*f*sin(uT*5.+iA.w*40.),e=(iA.y-.5)*2.2+.4*f*sin(uT*6.3+iA.x*50.); vec3 x=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e)); vec3 y=normalize(cross(x,vec3(iA.z-.5,1.,iA.w-.5))); vec3 nn=cross(x,y); float s=.062*(.7+.6*iA.z); ${o ? "s=.22;" : ""} vW=uO+p+(x*position.x+y*position.y*.8+nn*position.z)*s; vN=normalize(mix(nn*sign(dot(nn,normalize(b-uC))+.001),normalize(b-uC),.62)); vA=vec4(iA.xz,iP.w,b.y); ${s} }`,
      O0 +
        `in vec3 vW,vN; in vec4 vA; void main(){ vec3 N=normalize(vN); vec3 alb=mix(vec3(.045,.085,.022),vec3(.135,.165,.048),vA.x); alb=mix(alb,vec3(.09,.125,.070),step(.62,vA.y)*.6); alb=mix(alb,vec3(.24,.20,.07),smoothstep(.88,1.,vA.y)*.5); ${o ? "alb=vec3(1.5,1.55,1.6);" : ""} float in_=smoothstep(.25,.95,vA.z); float sh=mix(.30,1.,smoothstep(-.35,.55,dot(normalize(N),uSunL)))*mix(.35,1.,in_); fin(foliage(alb,N,vW,sh,mix(.35,1.,in_)),vW); }`,
      { side: THREE.DoubleSide, uniforms: { uC: new THREE.Vector3(d, p - 0.3, x) } },
    ),
    3,
  );
  return (
    (r.material.uniforms.uO = b.material.uniforms.uO = { value: a.uO }),
    t.add(r, b),
    { wood: r, lv: b, n: c }
  );
}
