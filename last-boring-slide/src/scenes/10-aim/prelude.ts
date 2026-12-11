/**
 * [INPUT]: 依赖 three 与 engine/gfx 的 Bn。
 * [OUTPUT]: 提供房间边界 FR、光照方向 N0、噪声片段、室内 shader 与顶点/主 shader。
 * [POS]: 10-aim 的共享着色器底座；室内构建器从这里取得材质源。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { Bn } from "../../engine/gfx";

var FR = { x0: -6, x1: 14, y0: -1.45, y1: 2.05, z0: -2.1, z1: 2.4 },
  N0 = new THREE.Vector3(-0.46, 0.36, 1).normalize(),
  $v =
    Bn +
    `
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float fb2(vec2 p){return vn2(p)*.5+vn2(p*2.03+7.1)*.25+vn2(p*4.1+3.7)*.125+vn2(p*8.3+1.9)*.0625;}
`,
  Zv = `
uniform float uTime; uniform vec3 uSun; uniform float uGlow;
const float ZW=2.4; const vec3 SUNC=vec3(1.,.74,.45)*11.; const vec3 SKYC=vec3(.86,.88,.92)*.62; const vec3 SHOJ=vec3(1.,.86,.66);
float arch(vec2 q,float b){ float cx=mod(q.x+.35,2.3)-1.15; float w=.64; float Yc=.92; float d=q.y>Yc?length(vec2(cx,q.y-Yc))-w:abs(cx)-w; return smoothstep(b,-b,d)*smoothstep(-.62-b,-.62+b,q.y); }
float bars(vec2 q,float b){ float cx=mod(q.x+.35,2.3)-1.15; float a=smoothstep(.012-b,.012+b,abs(cx)); float by=mod(q.y+.62,.515)-.2575; by=.2575-abs(by); a*=smoothstep(.01-b,.01+b,by); return mix(1.,a,clamp(.03/b,0.,1.)); }
float gobo(vec2 q){ vec2 w=vec2(sin(uTime*.5+q.y*.7),cos(uTime*.43+q.x*.5))*.07; float n=vn2(q*1.35+w+3.)*.62+vn2(q*3.4+w*2.)*.38; return mix(.22,1.,smoothstep(.36,.6,n)); }
float win(vec3 p){ float t=(ZW-p.z)/uSun.z; if(t<0.) return 0.; vec2 q=p.xy+uSun.xy*t; float b=.006+.008*t; return arch(q,b)*bars(q,b)*gobo(q)*step(-6.2,q.x)*step(q.x,14.); }
float ao(vec3 p){ float a=1.; a*=.45+.55*smoothstep(0.,.9,p.y+1.45); a*=.5+.5*smoothstep(0.,.8,2.05-p.y); a*=.5+.5*smoothstep(0.,.7,p.z+2.1); a*=.6+.4*smoothstep(0.,.5,ZW-p.z); return a; }
vec3 amb(vec3 p,vec3 n){ float dz=ZW-p.z; float row=.75+.25*cos((p.x+.35-1.15)*2.732)*exp(-dz*.55); vec3 c=SKYC*(.12+.88*max(0.,.5+.5*n.z)*row/(1.+dz*.42));
 float dx=max(14.-p.x,0.); c+=SHOJ*max(0.,.45+.55*n.x)*1.25/(1.+dx*dx*.16); c+=vec3(1.,.66,.4)*(max(0.,.4-.6*n.z)*.16*exp(-max(p.z+2.1,0.)*.5)+max(0.,.35-.65*n.y)*.14); return c*smoothstep(-9.,3.,p.x); }
vec3 light(vec3 p,vec3 n){ return amb(p,n)*ao(p)+SUNC*max(dot(n,uSun),0.)*win(p+n*.004); }
vec3 sheetCol(vec2 yz,float fw){ float r=length(yz); vec3 c=vec3(.93,.92,.89); float k=0.; for(int i=1;i<=5;i++) k=max(k,smoothstep(fw*1.1+.0016,.0016,abs(r-float(i)*.08))); c=mix(c,vec3(.10,.105,.115),k*.86); c=mix(c,vec3(.62,.40,.14),smoothstep(fw+.026,.026,r)); return c; }
vec3 skyOut(vec3 d){ float h=clamp(d.y*2.2+.1,0.,1.); vec3 c=mix(vec3(1.25,.98,.7),vec3(.62,.68,.76),h); return c*mix(3.2,5.2,smoothstep(-.3,.9,d.x)); }
// cheap radiance of the room along a ray, for the floor's reflection
vec3 roomRay(vec3 o,vec3 d,float rough){ float tx=d.x>0.?(14.-o.x)/d.x:(-6.-o.x)/d.x; float tz=d.z>0.?(2.4-o.z)/d.z:(-2.1-o.z)/d.z; float ty=(2.05-o.y)/max(d.y,1e-3); float t=min(tx,min(tz,ty)); vec3 p=o+d*t; vec3 c,sc=vec3(0.); float sm=0.;
 float ts=(10.-o.x)/d.x; if(d.x>0.&&ts>0.&&ts<t){ vec3 s=o+d*ts; float b=.02+rough*ts; sm=smoothstep(b,-b,abs(s.z)-.8)*smoothstep(b,-b,abs(s.y)-.45); if(sm>.0) sc=vec3(.9,.88,.84)*(amb(s,vec3(-1,0,0))+SUNC*.4*uSun.x*-1.*win(s)+.12); }
 if(t==tz&&d.z>0.){ float a=arch(p.xy,.03+rough*t*.5); c=mix(vec3(.10,.09,.08),skyOut(d),a); }
 else if(t==tx&&d.x>0.){ float b=.02+rough*t*.4; float gz=abs(mod(p.z+.06,.92)-.46); float gy=abs(mod(p.y+.375,1.15)-.575); float l=smoothstep(.46-.02-b,.46-.02+b,gz); l=max(l,smoothstep(.575-.02-b,.575-.02+b,gy)); c=SHOJ*uGlow*(.55+.3*smoothstep(-1.,1.,p.y)+.9*exp(-dot(p.zy-vec2(.35,.25),p.zy-vec2(.35,.25))*.55))*(1.-l*.6/(1.+b*8.)); if(p.y<-.95) c*=.15; }
 else if(t==tz){ c=vec3(.42,.39,.34)*(amb(p,vec3(0,0,1))*ao(p)+SUNC*uSun.z*win(p)); }
 else { c=vec3(.06,.05,.045); }
 return mix(c,sc,sm); }
`,
  bb =
    "precision highp float; in vec3 position,normal; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform mat3 normalMatrix; out vec3 vP,vN,vO; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vO=position; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }",
  kR =
    "precision highp float; precision highp int; in vec3 vP,vN,vO; out vec4 o; uniform vec3 uCam;" + $v + Zv;

export { FR, N0, $v, Zv, bb, kR };
