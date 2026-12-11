var Ve = Math.PI * 2,
  Ct = (i, t = 0, e = 1) => (i < t ? t : i > e ? e : i),
  K = (i, t, e) => i + (t - i) * e,
  Te = (i, t, e) => Ct((e - i) / (t - i));
var kt = (i) => ((i = Ct(i)), i * i * (3 - 2 * i)),
  Fn = (i) => ((i = Ct(i)), i * i * i * (i * (i * 6 - 15) + 10)),
  bt = {
    lin: (i) => Ct(i),
    in2: (i) => ((i = Ct(i)), i * i),
    out2: (i) => ((i = Ct(i)), 1 - (1 - i) * (1 - i)),
    in3: (i) => ((i = Ct(i)), i * i * i),
    out3: (i) => 1 - Math.pow(1 - Ct(i), 3),
    io3: (i) => ((i = Ct(i)), i < 0.5 ? 4 * i * i * i : 1 - Math.pow(-2 * i + 2, 3) / 2),
    in4: (i) => Math.pow(Ct(i), 4),
    out4: (i) => 1 - Math.pow(1 - Ct(i), 4),
    io4: (i) => ((i = Ct(i)), i < 0.5 ? 8 * i ** 4 : 1 - Math.pow(-2 * i + 2, 4) / 2),
    in5: (i) => Math.pow(Ct(i), 5),
    out5: (i) => 1 - Math.pow(1 - Ct(i), 5),
    inExpo: (i) => ((i = Ct(i)), i === 0 ? 0 : Math.pow(2, 10 * i - 10)),
    outExpo: (i) => ((i = Ct(i)), i === 1 ? 1 : 1 - Math.pow(2, -10 * i)),
    ioExpo: (i) => (
      (i = Ct(i)),
      i === 0 ? 0 : i === 1 ? 1 : i < 0.5 ? Math.pow(2, 20 * i - 10) / 2 : (2 - Math.pow(2, -20 * i + 10)) / 2
    ),
    outBack: (i, t = 1.4) => ((i = Ct(i) - 1), 1 + (t + 1) * i * i * i + t * i * i),
    inBack: (i, t = 1.4) => ((i = Ct(i)), (t + 1) * i * i * i - t * i * i),
    spring: (i, t = 1.6, e = 5) => ((i = Ct(i, 0, 10)), 1 - Math.exp(-e * i) * Math.cos(Ve * t * i)),
  };
function ze(i = 1) {
  let t = i >>> 0;
  return () => {
    ((t |= 0), (t = (t + 1831565813) | 0));
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
  };
}
var Ys = (i) => {
    let t = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return t - Math.floor(t);
  },
  Si = (i) => {
    let t = Math.floor(i),
      e = i - t,
      n = e * e * (3 - 2 * e);
    return K(Ys(t), Ys(t + 1), n) * 2 - 1;
  },
  Mr = (i, t) => 1 - Math.exp(-i * t),
  Do = (i) => {
    let t = parseInt(i.replace("#", ""), 16);
    return [((t >> 16) & 255) / 255, ((t >> 8) & 255) / 255, (t & 255) / 255];
  };

export { Ct, Do, Fn, K, Mr, Si, Te, Ve, Ys, bt, kt, ze };
