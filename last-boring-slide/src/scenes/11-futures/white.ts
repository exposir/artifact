/**
 * [INPUT]: 无模块依赖。
 * [OUTPUT]: 提供 Ps 白色建筑材质片段。
 * [POS]: 11-futures 的建筑材质片段；village 与场景共同复用。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */

var Ps = `
vec3 white(vec3 N,vec3 W,float sh,float ao,vec3 alb){ vec3 V=normalize(uCamP-W); float nl=sat(dot(N,uSunL)); vec3 c=alb*(sunC()*nl*.62*sh+ambient(N)*ao); float fr=pow(1.-sat(dot(N,V)),5.); vec3 r=reflect(-V,N); r.y=abs(r.y); vec3 sk=skyBase(r); c=mix(c,sk,fr*.55*mix(.5,1.,ao)); c+=sunC()*pow(sat(dot(r,uSunV)),140.)*.14*mix(.3,1.,sh); return c; }`;

export { Ps };
