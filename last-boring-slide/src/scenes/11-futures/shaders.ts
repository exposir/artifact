/**
 * [INPUT]: 依赖 engine/gfx 的 Bn。
 * [OUTPUT]: 提供共享大气函数 B0 与片元收尾函数 GR。
 * [POS]: 11-futures 的 GLSL 公共底座；所有材质与地表 shader 复用。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import { Bn } from "../../engine/gfx";

var B0 = `
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
uniform float uTime,uT,uWorld,uMode,uWind,uCool,uOpen,uSea,uClip; uniform vec3 uSunL,uSunV,uCamP; uniform vec4 uDF,uDN; uniform sampler2D tBF,tBN,tNo; uniform vec2 uScr;
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);} float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 sunC(){ return mix(vec3(3.1,2.35,1.55)*(1.+.22*uOpen),vec3(1.62,1.76,1.90),1.-uWorld)*mix(vec3(1),vec3(.86,.95,1.04),uCool*(1.-.4*uWorld)); }
vec3 skyBase(vec3 d){ float y=max(d.y,0.), m=max(dot(d,uSunV),0.); vec3 c;
 if(uWorld>.5){ c=mix(vec3(.15,.35,.66),vec3(.026,.105,.30),smoothstep(.02,.24,y)); vec3 hz=mix(vec3(.46,.58,.66),vec3(1.0,.70,.40),pow(m,8.)); c=mix(c,hz,exp(-y*17.)*.9); c+=vec3(.92,.76,.46)*pow(m,22.)*.07+vec3(1.,.70,.38)*(pow(m,80.)*.24+pow(m,520.)*.9)*(1.+.3*uOpen); }
 else { c=mix(vec3(.056,.072,.087),vec3(.021,.029,.039),smoothstep(.0,.26,y)); vec3 hz=mix(vec3(.112,.136,.156),vec3(.23,.262,.285),pow(m,10.)); c=mix(c,hz,exp(-y*15.)*.95); c+=vec3(.80,.91,1.)*(pow(m,40.)*.030+pow(m,420.)*.10+pow(m,3000.)*.35); c*=mix(vec3(1),vec3(.80,.92,1.06),uCool); }
 return c; }
vec3 ambient(vec3 n){ float u=n.y*.5+.5; return uWorld>.5? mix(vec3(.13,.13,.10),vec3(.26,.37,.58),u)+vec3(.19,.145,.085)*sat(n.z*.6+.4) : mix(vec3(.040,.050,.063),vec3(.112,.132,.154),u*u); }
vec4 baked(vec2 p){ vec2 n=(p-uDN.xy)*uDN.zw; vec2 f=(p-uDF.xy)*uDF.zw; vec2 e=abs(n-.5); if(max(e.x,e.y)<.492) return textureLod(tBN,n,0.); return textureLod(tBF,f,0.); }
float shadow(vec3 w,float soft){ vec4 b=baked(w.xz); float s=smoothstep(b.r-soft,b.r+soft,w.y+soft*.3); if(uWorld>.5) s*=mix(.36,1.,smoothstep(.28,.52,texture(tNo,w.xz*.0105+vec2(uT*.0022,uT*.0006)+.13).r+.12*uOpen)); return s; }
vec3 air(vec3 c,vec3 w){ vec3 v=w-uCamP; float d=length(v); v/=d; float hh=exp(-max(w.y,0.)*.045); float k=uWorld>.5?.0036:.0042; float t=1.-exp(-max(d-12.,0.)*k*hh*(1.+d*.0040)); vec3 a=skyBase(normalize(vec3(v.x,max(v.y,.0)*.5+.035,v.z))); return mix(c,a*(uWorld>.5?vec3(.86,.93,1.04):vec3(.95,1.,1.)),t); }
float gust(vec2 p){ vec2 q=p*.035+vec2(-.06,.022)*uT; float g=texture(tNo,q).r; return g*g*1.9+.25*texture(tNo,p*.16+vec2(-.2,.05)*uT).g; }
`,
  GR = `
out vec4 o; void fin(vec3 c,vec3 w){ if(uMode>.5){ o=vec4(w.y,0.,0.,1.); return; } if(uClip>.5&&w.y<uSea-.02) discard; o=vec4(min(air(c,w),vec3(60.)),1.); }
void finS(vec3 c){ o=vec4(min(c,vec3(60.)),1.); }
`;

export { B0, GR };
