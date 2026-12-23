// Señales sonoras para el perro. Cada orden tiene su silbo, siempre igual, para que pueda aprenderlo.
// Forma: notas cortas, repetidas y ascendentes activan; notas largas y continuas frenan (McConnell 1990).
// El perro NO nace entendiéndolas: se aprenden porque suenan siempre justo antes de una palabra conocida.
// Nota: [Hz inicial, Hz final, segundos, pausa posterior]
export const SIGNALS = {
  ven: [[1400, 2400, 0.13, 0.07], [1400, 2400, 0.13, 0.07], [1400, 2400, 0.13, 0.07], [1400, 2800, 0.16, 0]],
  jugar: [[1800, 2600, 0.09, 0.06], [2600, 1800, 0.09, 0.06], [1800, 2600, 0.09, 0.06], [2600, 1800, 0.09, 0.06], [1800, 3000, 0.12, 0]],
  paseo: [[1300, 1900, 0.12, 0.08], [1700, 2500, 0.12, 0.08], [2100, 3100, 0.14, 0]],
  comida: [[2200, 2200, 0.08, 0.06], [2200, 2200, 0.08, 0.16], [2200, 2200, 0.08, 0.06], [2200, 2800, 0.12, 0]],
  hola: [[1500, 2300, 0.15, 0.1], [1500, 2300, 0.15, 0]],
  bien: [[2400, 3200, 0.07, 0.05], [2400, 3200, 0.07, 0]],
  sit: [[1900, 1500, 0.45, 0]],
  tumba: [[1900, 1100, 0.8, 0]],
  quieto: [[1600, 1600, 0.9, 0]],
  calma: [[1200, 1000, 0.8, 0.3], [1100, 900, 1, 0]],
  suelta: [[2200, 1400, 0.3, 0.12], [1600, 1600, 0.35, 0]],
  fuera: [[2000, 1200, 0.3, 0.12], [2000, 1200, 0.3, 0]],
  no: [[1300, 1300, 0.35, 0]],
  vuelvo: [[1500, 1200, 0.5, 0.15], [1200, 1500, 0.5, 0]],
  amor: [[1300, 1600, 0.6, 0.15], [1600, 1300, 0.7, 0]],
};
export const length = (id) => (SIGNALS[id] || []).reduce((a, n) => a + n[2] + n[3], 0);

let ctx;
const ac = async () => { ctx ||= new AudioContext(); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 800))]); return ctx; };
const until = (c, t) => new Promise((r) => setTimeout(r, Math.max(0, t - c.currentTime) * 1000 + 60));
function env(c, t, a, d, v) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + d - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(c.destination); return g; }

/** Silbo de una orden. */
export async function whistle(id) {
  const notes = SIGNALS[id]; if (!notes) return;
  const c = await ac(); let t = c.currentTime + 0.05;
  for (const [a, b, d, gap] of notes) {
    const o = c.createOscillator(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d);
    o.connect(env(c, t, 0.015, d, 0.3)); o.start(t); o.stop(t + d + 0.02); t += d + gap;
  }
  await until(c, t);
}
/** Jadeo de juego: imita la «risa» canina. Evidencia limitada: experimental. */
export async function pant() {
  const c = await ac(); let t = c.currentTime + 0.05;
  const b = c.createBuffer(1, c.sampleRate * 0.16, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (let i = 0; i < 6; i++) {
    const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = i % 2 ? 1500 : 2300; f.Q.value = 1.1;
    s.connect(f).connect(env(c, t, 0.03, 0.15, 0.5)); s.start(t); t += 0.21;
  }
  await until(c, t);
}
/** Recorta silencios y nivela una grabación. Devuelve null si no hay voz. */
export function trim(x, sr = 16000) {
  const w = sr / 50, e = []; for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let j = 0; j < w; j++) s += x[i + j] ** 2; e.push(Math.sqrt(s / w)); }
  const top = Math.max(0, ...e); if (top < 0.004) return null;
  const on = e.map((v) => v > top * 0.08), a = Math.max(0, on.indexOf(true) - 3) * w, b = Math.min(e.length, on.lastIndexOf(true) + 6) * w, y = x.slice(a, b);
  let pk = 0; for (const v of y) pk = Math.max(pk, Math.abs(v)); return y.map((v) => (v * 0.85) / pk);
}
/** Reproduce la grabación de la persona tal cual: su voz, sin deformarla. */
export async function playback(x, sr = 16000) {
  const c = await ac(), b = c.createBuffer(1, x.length, sr); b.copyToChannel(x, 0); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start();
  await until(c, c.currentTime + x.length / sr);
}
export const close = () => { ctx?.close(); ctx = null; };
