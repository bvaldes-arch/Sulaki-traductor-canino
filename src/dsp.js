// Análisis acústico de vocalizaciones caninas. Audio mono Float32 a 16 kHz.
export const SR = 16000;
const N = 1024, HOP = 256;
const hann = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const tr = re[j] * c - im[j] * s, ti = re[j] * s + im[j] * c;
        re[j] = re[i] - tr; im[j] = im[i] - ti; re[i] += tr; im[i] += ti;
      }
    }
  }
}

// Tono fundamental por autocorrelación normalizada (vía FFT).
// Devuelve [Hz, armonicidad 0..1]; la armonicidad distingue sonido tonal de ronco.
function pitch(frame) {
  const M = 2 * N, re = new Float64Array(M), im = new Float64Array(M);
  let mean = 0;
  for (let i = 0; i < N; i++) mean += frame[i];
  mean /= N;
  for (let i = 0; i < N; i++) re[i] = frame[i] - mean;
  const sq = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) sq[i + 1] = sq[i] + re[i] * re[i];
  fft(re, im);
  for (let i = 0; i < M; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; }
  fft(re, im);
  const lo = Math.floor(SR / 2400), hi = Math.floor(SR / 70);
  const nac = new Float64Array(hi + 2);
  let best = 0;
  for (let t = lo; t <= hi; t++) {
    nac[t] = re[t] / M / (Math.sqrt(sq[N - t] * (sq[N] - sq[t])) + 1e-12);
    if (t > lo + 1 && nac[t] > best) best = nac[t];
  }
  // El primer pico cercano al máximo evita errores de octava hacia abajo.
  for (let t = lo + 1; t < hi; t++) {
    if (nac[t] > 0.9 * best && nac[t] >= nac[t - 1] && nac[t] >= nac[t + 1]) return [SR / t, Math.min(1, nac[t])];
  }
  return [0, Math.max(0, best)];
}

const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

export function analyze(x) {
  const frames = [];
  for (let s = 0; s + N <= x.length; s += HOP) {
    let e = 0;
    for (let i = 0; i < N; i++) e += x[s + i] * x[s + i];
    frames.push({ s, rms: Math.sqrt(e / N) });
  }
  if (!frames.length) return null;
  const peak = Math.max(...frames.map((f) => f.rms));
  const floor = [...frames].sort((a, b) => a.rms - b.rms)[Math.floor(frames.length * 0.1)].rms;
  const gate = Math.max(0.0008, peak * 0.18, Math.min(floor * 2.2, peak * 0.5));

  // Agrupa cuadros activos en ráfagas (cada ladrido o quejido).
  const bursts = [];
  let cur = null;
  frames.forEach((f, i) => {
    if (f.rms > gate) { if (!cur) { cur = { a: i, b: i }; bursts.push(cur); } cur.b = i; }
    else if (cur && i - cur.b > 3) cur = null;
  });
  const act = frames.filter((f) => f.rms > gate);
  const f0 = [], harm = [], cent = [], flat = [];
  const step = Math.max(1, Math.floor(act.length / 80));
  for (let k = 0; k < act.length; k += step) {
    const fr = x.subarray(act[k].s, act[k].s + N);
    const [p, h] = pitch(fr);
    harm.push(h);
    if (h > 0.45 && p > 0) f0.push(p);
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = fr[i] * hann[i];
    fft(re, im);
    let sum = 0, w = 0, lg = 0, c = 0;
    for (let i = 6; i < N / 2; i++) {
      const pw = re[i] * re[i] + im[i] * im[i] + 1e-12;
      sum += pw; w += pw * i; lg += Math.log(pw); c++;
    }
    cent.push((w / sum) * (SR / N));
    flat.push(Math.exp(lg / c) / (sum / c));
  }
  const fs = [...f0].sort((a, b) => a - b);
  const q = (p) => (fs.length ? fs[Math.floor((fs.length - 1) * p)] : 0);
  const sec = HOP / SR;
  const lens = bursts.map((b) => (b.b - b.a + 1) * sec);
  const gaps = bursts.slice(1).map((b, i) => (b.a - bursts[i].b) * sec);
  return {
    dur: x.length / SR,
    active: act.length * sec,
    f0: q(0.5), f0lo: q(0.1), f0hi: q(0.9),
    harm: median(harm), voiced: f0.length / Math.max(1, harm.length),
    centroid: median(cent), flat: median(flat),
    bursts: bursts.length, burstLen: median(lens), maxBurst: Math.max(0, ...lens),
    gap: gaps.length ? median(gaps) : 0,
    rate: bursts.length / Math.max(0.5, x.length / SR),
    level: peak,
  };
}
export const FEATS = ['dur', 'active', 'f0', 'f0lo', 'f0hi', 'harm', 'voiced', 'centroid', 'flat', 'bursts', 'burstLen', 'maxBurst', 'gap', 'rate'];
