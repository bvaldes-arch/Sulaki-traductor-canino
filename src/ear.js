// Oído y vista en tiempo real. Oído: micrófono → YAMNet → segmentación → análisis de cada vocalización.
// El mismo micrófono sirve para grabar el mensaje de la persona sin dejar de escuchar al perro.
import { points, around } from './body.js';
import { analyze, SR } from './dsp.js';
import { dogScore, speechScore, soundType } from './engine.js';

// El motor y los modelos viajan en assets/ia y se piden al host con shell.assetUrl.
let ort = null, asset = null;
export const useAssets = (fn) => { asset = fn; };
async function runtime() {
  if (!ort) {
    const o = await import(asset('ia/ort.wasm.bundle.min.mjs'));
    o.env.wasm.numThreads = 1;
    o.env.wasm.wasmPaths = { wasm: new URL(asset('ia/ort-wasm-simd-threaded.wasm'), location.href).href };
    ort = o;
  }
  return ort;
}
async function load(n) {
  const o = await runtime();
  const r = await fetch(asset(`ia/${n}.bin`));
  if (!r.ok) throw new Error(`No se pudo descargar ia/${n}.bin (${r.status})`);
  return o.InferenceSession.create(new Uint8Array(await r.arrayBuffer()), { executionProviders: ['wasm'] });
}
const W = 15600;
export const MAX_REC = 12; // segundos por mensaje

export class Ear {
  constructor({ onLevel, onEvent, onLive }) { Object.assign(this, { onLevel, onEvent, onLive }); this.ring = new Float32Array(SR * 9); this.total = 0; this.muted = 0; this.reset(); }
  reset() { this.ev = null; this.next = this.total + W / 2; }
  async load() { return (this.net ||= load('oido').catch((e) => { this.net = null; throw e; })); }
  async open() {
    if (this.stream) return true;
    const token = (this.token = {});
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    if (this.token !== token) { stream.getTracks().forEach((t) => t.stop()); return false; }
    this.stream = stream;
    this.ctx = new AudioContext({ sampleRate: SR });
    await this.ctx.audioWorklet.addModule(asset('ia/mic-worklet.js'));
    if (this.token !== token) return false;
    const n = new AudioWorkletNode(this.ctx, 'tap', { numberOfOutputs: 0 });
    n.port.onmessage = (e) => this.push(e.data);
    this.ctx.createMediaStreamSource(this.stream).connect(n);
    await this.ctx.resume();
    return true;
  }
  async start() { await this.load(); if (await this.open()) { this.reset(); this.on = true; } }
  stop() { this.on = false; this.reset(); if (!this.rec) this.close(); }
  close() { this.token = null; this.on = false; this.rec = null; this.stream?.getTracks().forEach((t) => t.stop()); this.ctx?.close(); this.stream = this.ctx = null; this.reset(); }
  /** Graba a la persona. Mientras tanto no se interpreta al perro. */
  async recStart(onFull) { if (await this.open()) { this.rec = []; this.full = onFull; this.ev = null; } }
  recStop() {
    const r = this.rec || []; this.rec = null; if (!this.on) this.close(); else this.mute(false);
    const o = new Float32Array(r.reduce((a, c) => a + c.length, 0)); let i = 0; for (const c of r) { o.set(c, i); i += c.length; } return o;
  }
  mute(v) { if (v) { this.muted = Infinity; this.ev = null; } else this.muted = this.total + SR * 0.4; }
  last(from, to) { const o = new Float32Array(to - from), L = this.ring.length; for (let i = 0; i < o.length; i++) o[i] = from + i < 0 ? 0 : this.ring[(from + i) % L]; return o; }
  push(c) {
    const L = this.ring.length; let e = 0;
    for (let i = 0; i < c.length; i++) { this.ring[(this.total + i) % L] = c[i]; e += c[i] * c[i]; }
    this.total += c.length; this.onLevel?.(Math.sqrt(e / c.length));
    if (this.rec) { this.rec.push(c); if (this.rec.length * c.length >= SR * MAX_REC) { const f = this.full; this.full = null; f?.(); } return; }
    if (!this.on) return;
    if (this.total >= this.next && !this.busy && this.total > this.muted) { this.next = this.total + W / 2; this.busy = true; this.tick().catch((x) => console.error(x)).finally(() => { this.busy = false; }); }
  }
  async infer(x) {
    let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v));
    if (pk < 0.004) return null;
    const g = Math.min(4, 0.5 / pk), y = x.map((v) => v * g);
    const r = await (await this.load()).run({ wave: new ort.Tensor('float32', y, [1, W]) });
    return { s: r.scores.data, e: r.embedding.data };
  }
  async tick() {
    const end = this.total, r = await this.infer(this.last(end - W, end));
    if (this.muted > end || !this.on || this.rec) return;
    const d = r ? dogScore(r.s) : 0;
    const hit = r && d > 0.3 && d > speechScore(r.s) * 0.8;
    this.onLive?.(d);
    if (hit) {
      this.ev ||= { from: Math.max(0, end - W), s: [], e: [] };
      this.ev.s.push(r.s); this.ev.e.push(r.e); this.ev.to = end; this.ev.miss = 0;
    } else if (this.ev) this.ev.miss = (this.ev.miss || 0) + 1;
    if (this.ev && (this.ev.miss >= 1 || end - this.ev.from > SR * 6)) { const v = this.ev; this.ev = null; this.finish(v); }
  }
  finish(v) {
    const f = analyze(this.last(v.from, v.to)); if (!f) return;
    const avg = (L) => Float32Array.from(L[0], (_, i) => L.reduce((a, r) => a + r[i], 0) / L.length);
    const s = Float32Array.from(v.s[0], (_, i) => Math.max(...v.s.map((r) => r[i])));
    this.onEvent({ type: soundType(s, f), feats: f, emb: avg(v.e), score: dogScore(s) });
  }
}

// Vista: postura y puntos del cuerpo en cada cuadro. Orden de clases del modelo: tumbado, sentado, de pie, indefinida.
const CLS = ['lying', 'sitting', 'standing', null], S = 224;
export class Eye {
  async load() { return (this.net ||= load('postura').catch((e) => { this.net = null; throw e; })); }
  /** Un cuadro cada vez: la cámara y una foto pueden pedirlo a la vez. */
  look(src, box) { const r = (this.q || Promise.resolve()).then(() => this.see(src, box)); this.q = r.catch(() => {}); return r; }
  /** Raza: segunda mirada, recortada alrededor del perro. Null si no se ve un perro. */
  async breed(src, w, h, first = null) {
    const r = first || (await this.look(src)); if (r.dog <= 0.3) return null;
    const b = around(r.kp, w, h), c = b && (await this.look(src, b)); return Array.from(c && c.dog > 0.3 ? c.breed : r.breed);
  }
  async see(src, box) {
    const c = (this.c ||= Object.assign(document.createElement('canvas'), { width: S, height: S }));
    const g = (this.g ||= c.getContext('2d', { willReadFrequently: true })); if (box) g.drawImage(src, ...box, 0, 0, S, S); else g.drawImage(src, 0, 0, S, S);
    const d = g.getImageData(0, 0, S, S).data, x = (this.x ||= new Float32Array(3 * S * S)), P = S * S;
    const mu = [0.485, 0.456, 0.406], sd = [0.229, 0.224, 0.225];
    for (let i = 0; i < P; i++) for (let k = 0; k < 3; k++) x[k * P + i] = (d[i * 4 + k] / 255 - mu[k]) / sd[k];
    const r = await (await this.load()).run({ pixel_values: new ort.Tensor('float32', x, [1, 3, S, S]) });
    const p = [...r.posture.data], b = p.indexOf(Math.max(...p)), dog = r.dog.data[0];
    return { dog, posture: dog > 0.3 && p[b] > 0.7 ? CLS[b] : null, p: p[b], kp: points(r.heat.data), breed: r.breed.data };
  }
}
