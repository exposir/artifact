/**
 * [INPUT]: 依赖 three、engine/fonts、engine/math 的 ze 与 i18n 的月份/星期表。
 * [OUTPUT]: 提供 j5 日期表、Z5 日历图集与 J5 纸张细节纹理构建器。
 * [POS]: 07-calendar 的贴图资产层。中文模式以中文月份与单字星期重排图集文字。
 * [PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
 */
import * as THREE from "three";
import { ze } from "../../engine/math";
import { Ln } from "../../engine/fonts";
import { isZh } from "../../i18n";
import { ZH_MONTHS, ZH_WEEKDAYS } from "../../i18n/zh-text";

function j5() {
  let i = new Uint8Array(1512),
    t = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
    e = 4;
  for (let n = 0; n < 12; n++)
    for (let o = 1; o <= t[n]; o++, e++) {
      let s = Math.floor(e / 14),
        a = e % 14,
        r = (a * 27 + s) * 4;
      ((i[r] = o), (i[r + 1] = n), (i[r + 2] = a % 7), (i[r + 3] = 255));
    }
  return i;
}
var $5 = [0, 2, 4, 6, 8, 11, 13, 15, 17, 19, 22, 24];
var uR = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  Mc = 2048,
  Sc = 1344;
function Z5(i) {
  let t = document.createElement("canvas");
  ((t.width = Mc), (t.height = Sc));
  let e = t.getContext("2d");
  ((e.fillStyle = "#000"), e.fillRect(0, 0, Mc, Sc), (e.fillStyle = "#fff"), (e.textBaseline = "alphabetic"));
  let n = { family: "Geist", weight: 500 },
    o = { family: "Geist", weight: 500 },
    months = isZh() ? ZH_MONTHS : uR,
    weekdays = isZh() ? ZH_WEEKDAYS : ["M", "T", "W", "F", "S"];
  e.font = Ln(n, 160);
  for (let v = 0; v < 32; v++) e.fillText(String(v), (v % 8) * 256 + 24, Math.floor(v / 8) * 160 + 128);
  e.font = Ln(o, 108);
  let s = [];
  (months.forEach((v, m) => {
    let g = (m % 3) * 682,
      b = 640 + Math.floor(m / 3) * 128;
    (e.fillText(v, g + 20, b + 96), s.push(e.measureText(v).width + 40));
  }),
    (e.font = Ln({ family: "Geist", weight: 500 }, 160)),
    (e.textAlign = "center"),
    weekdays.forEach((v, m) => e.fillText(v, m * 192 + 96, 1302)),
    (e.textAlign = "left"),
    (e.font = Ln("display", 150)),
    e.fillText("2027", 980, 1302));
  let a = e.measureText("2027").width + 40,
    r = new THREE.CanvasTexture(t);
  ((r.generateMipmaps = !1),
    (r.minFilter = r.magFilter = THREE.NearestFilter),
    (r.flipY = !1),
    (r.colorSpace = THREE.NoColorSpace));
  let l = i.target({ w: Mc, h: Sc, filter: THREE.NearestFilter }),
    c = i.target({ w: Mc, h: Sc, filter: THREE.NearestFilter }),
    u = i.target({ w: Mc, h: Sc, mips: !0 });
  u.texture.anisotropy = 4;
  let f = i.pass(
    "uniform sampler2D tA; void main(){ float v=texelFetch(tA,ivec2(gl_FragCoord.xy),0).r; o=v>.5?vec4(0,0,90,90):vec4(90,90,0,0); }",
    { tA: r },
  );
  f.render(l);
  let h = i.pass(
      `uniform sampler2D tA; uniform int uS; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 b=vec4(90); float d0=1e5,d1=1e5; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 q=p+ivec2(x,y)*uS; if(q.x<0||q.y<0||q.x>=${Mc}||q.y>=${Sc})continue; vec4 n=texelFetch(tA,q,0)+vec4(vec2(x,y)*float(uS),vec2(x,y)*float(uS)); float a=dot(n.xy,n.xy),c=dot(n.zw,n.zw); if(a<d0){d0=a;b.xy=n.xy;} if(c<d1){d1=c;b.zw=n.zw;} } o=b; }`,
      { tA: null, uS: 1 },
    ),
    d = l,
    p = c;
  for (let v of [16, 8, 4, 2, 1, 1])
    ((h.u.tA.value = d.texture), (h.u.uS.value = v), h.render(p), ([d, p] = [p, d]));
  let x = i.pass(
    "uniform sampler2D tA,tB; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 n=texelFetch(tA,p,0); float v=texelFetch(tB,p,0).r; float di=length(n.zw),dO=length(n.xy); float sd=di>0.?di-.5:-(dO-.5); if(abs(sd)<.9) sd=(v-.5)*1.1; o=vec4(clamp(sd,-16.,16.)); }",
    { tA: d.texture, tB: r },
  );
  return (
    x.render(u),
    i.r.setRenderTarget(null),
    f.dispose(),
    h.dispose(),
    x.dispose(),
    i.free(l),
    i.free(c),
    r.dispose(),
    { tex: u.texture, mw: s, yw: a }
  );
}
function J5(i, t = 1024) {
  let e = document.createElement("canvas");
  e.width = e.height = t;
  let n = e.getContext("2d");
  ((n.fillStyle = "#808080"), n.fillRect(0, 0, t, t));
  let o = ze(27);
  n.lineCap = "round";
  for (let l = 0; l < 5200; l++) {
    let c = o() * t,
      u = o() * t,
      f = o() * 6.283,
      h = 8 + o() * o() * 60,
      d = (o() - 0.5) * 1.6,
      p = 0.5 + o() * 1.3,
      x = o() > 0.5 ? 255 : 0;
    ((n.strokeStyle = `rgba(${x},${x},${x},${0.05 + o() * 0.13})`), (n.lineWidth = p));
    let v = Math.cos(f) * h,
      m = Math.sin(f) * h,
      g = Math.cos(f + d) * h * 0.5,
      b = Math.sin(f + d) * h * 0.5;
    for (let y = -1; y <= 1; y++)
      for (let S = -1; S <= 1; S++) {
        let M = c + y * t,
          w = u + S * t;
        M < -80 ||
          w < -80 ||
          M > t + 80 ||
          w > t + 80 ||
          (n.beginPath(), n.moveTo(M, w), n.quadraticCurveTo(M + g, w + b, M + v, w + m), n.stroke());
      }
  }
  let s = new THREE.CanvasTexture(e);
  ((s.wrapS = s.wrapT = THREE.RepeatWrapping), (s.colorSpace = THREE.NoColorSpace));
  let a = i.target({ w: t, h: t, mips: !0, wrap: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  a.texture.anisotropy = 4;
  let r = i.pass(
    `uniform sampler2D tA; float hh(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);} float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(mod(i,n)),hh(mod(i+vec2(1,0),n)),f.x),mix(hh(mod(i+vec2(0,1),n)),hh(mod(i+vec2(1,1),n)),f.x),f.y);}
  float H(vec2 u){ return texture(tA,u).r*.75+.16*vn(u*256.,256.)+.09*vn(u*512.+7.,512.); } void main(){ vec2 e=vec2(1./${t}.,0.); float h=H(vUv); float dx=H(vUv+e)-H(vUv-e),dy=H(vUv+e.yx)-H(vUv-e.yx); float bl=.5*vn(vUv*8.,8.)+.3*vn(vUv*16.+3.,16.)+.2*vn(vUv*32.+9.,32.); o=vec4(h,.5+dx*1.6,.5+dy*1.6,bl); }`,
    { tA: s },
  );
  return (r.render(a), i.r.setRenderTarget(null), r.dispose(), s.dispose(), a.texture);
}

export { j5, Z5, J5 };
