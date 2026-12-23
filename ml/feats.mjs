// Ejecuta el mismo dsp.js de la app sobre una carpeta de WAV 16 kHz mono PCM16.
import fs from 'node:fs'; import path from 'node:path';
import { analyze, FEATS } from '../src/dsp.js';
export function wav(f) {
  const b = fs.readFileSync(f); let p = 12;
  while (p < b.length) { const id = b.toString('latin1', p, p + 4), n = b.readUInt32LE(p + 4);
    if (id === 'data') { const m = Math.min(n, b.length - p - 8) >> 1, o = new Float32Array(m); for (let i = 0; i < m; i++) o[i] = b.readInt16LE(p + 8 + 2 * i) / 32768; return o; }
    p += 8 + n + (n & 1); } }
if (process.argv[2]) {
  const [, , dir, k = 0, K = 1] = process.argv;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.wav') && !f.startsWith('._')).sort().filter((_, i) => i % K == k);
  for (const f of files) { let a = wav(path.join(dir, f)).subarray(0, 16000 * 6);
    let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); if (m > 1e-4) a = a.map((v) => v / m * 0.5);
    if (a.length < 1200) { const z = new Float32Array(1200); z.set(a); a = z; }
    const r = analyze(a); console.log([f.slice(0, -4), ...FEATS.map((n) => +r[n].toFixed(5))].join(',')); }
}
