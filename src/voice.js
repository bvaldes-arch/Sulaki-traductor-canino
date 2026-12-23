// Dictado sin conexión (Vosk en español). La voz de la persona nunca sale del equipo.
// Dos pasadas: libre (lo que se dijo) y restringida a órdenes para perros (más robusta con ruido).
import { INTENTS, intentOf, norm } from './human.js';

const PHRASES = INTENTS.flatMap((i) => i.heard);
export const lev = (a, b) => { let d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(d[j] + 1, n[j - 1] + 1, d[j - 1] + (a[i - 1] !== b[j - 1])); d = n; } return d[b.length]; };
const like = (a, b) => { const x = norm(a).replace(/ /g, ''), y = norm(b).replace(/ /g, ''); return x || y ? 1 - lev(x, y) / Math.max(x.length, y.length) : 0; };

/** Decide qué se dijo. La orden restringida solo vale si se parece a lo oído: si no, inventaría órdenes. */
export function decide(free, cmd) {
  const f = free.text.trim(), c = cmd.text.replace(/\[unk\]/g, ' ').replace(/\s+/g, ' ').trim(), i = c && !cmd.text.includes('[unk]') ? intentOf(c) : null;
  if (f && intentOf(f)) return { text: f, sure: true };
  if (i && cmd.conf >= 0.6 && (like(f, c) >= 0.5)) return { text: c, sure: true };
  if (i && cmd.conf >= 0.8) return { text: f || c, sure: false, maybe: c };
  return { text: f, sure: !!f && free.conf > 0.5 };
}

// El modelo (38 MB) viaja dentro del APK. En KIMOS no va en el paquete: se descarga una vez de una versión fija
// del repositorio y se guarda en el equipo. En los dos casos solo se acepta si su huella es exactamente esta.
export const MODEL = { url: 'https://raw.githubusercontent.com/bvaldes-arch/Sulaki-traductor-canino/b6e6def2777e3d8e6b7fbd7efa49d19bebc28cd8/assets/ia/voz-es.bin', sha: 'cdb0231816a9592087b7790a36cc1c121cb08d95cf04c723ed327cb7d5b2b36f' };
const BOX = 'sulaki-dictado';
/** Modelo verificado: incluido, guardado o descargado, en ese orden. */
export async function getModel(local, { get = fetch, box = globalThis.caches, model = MODEL } = {}) {
  const good = async (r) => { // null si falta o no es el esperado (un host puede contestar 200 con otra cosa)
    if (!r?.ok) return null;
    const b = await r.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
    return h === model.sha ? b : null;
  };
  let b = await good(await get(local).catch(() => null)); if (b) return b;
  const store = await box?.open(BOX).catch(() => null);
  b = await good(await store?.match(model.url).catch(() => null)); if (b) return b;
  b = await good(await get(model.url, { credentials: 'omit', referrerPolicy: 'no-referrer' })); if (!b) throw new Error('Modelo de dictado no disponible o alterado');
  await store?.put(model.url, new Response(b.slice(0))).catch(() => {}); // sin espacio: se volverá a descargar
  return b;
}

export class Voice {
  constructor(asset) { this.asset = asset; this.n = 0; this.wait = null; }
  load() { return (this.ready ||= this.open().catch((e) => { this.ready = null; this.close(); throw e; })); }
  async open() {
    const abs = (p) => new URL(this.asset(p), location.href).href;
    try { this.w = new Worker(abs('ia/voz-worker.js')); }
    catch { // El asset puede venir de otro origen: entonces se carga como blob.
      const r = await fetch(abs('ia/voz-worker.js')); if (!r.ok) throw new Error(`voz-worker ${r.status}`);
      const u = URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' })); this.w = new Worker(u); URL.revokeObjectURL(u);
    }
    this.w.onmessage = (e) => { if (e.data) this.wait?.ok(e.data); }; this.w.onerror = (e) => this.wait?.fail(new Error(e.message || 'voz-worker'));
    this.w.postMessage({ action: 'set', key: 'logLevel', value: -2 });
    const w = this.w, u = URL.createObjectURL(new Blob([await getModel(abs('ia/voz-es.bin'))]));
    if (this.w !== w || !w) { URL.revokeObjectURL(u); throw new Error('cerrado'); }
    let r; try { r = await this.ask({ action: 'load', modelUrl: u }, (m) => m.event === 'load' || m.event === 'error', 180e3); } finally { URL.revokeObjectURL(u); }
    if (!r.result) throw new Error(r.error || 'No se pudo cargar el modelo de voz');
  }
  /** Envía un mensaje y espera la respuesta que cumpla `until`; el motor contesta en orden. */
  ask(msg, until, ms = 30e3) {
    return new Promise((ok, fail) => {
      const end = (f) => (v) => { clearTimeout(t); this.wait = null; f(v); }, t = setTimeout(() => end(fail)(new Error('El motor de voz no respondió')), ms);
      this.wait = { ok: (m) => { if (m.event === 'error' && !until(m)) end(fail)(new Error(m.error)); else if (until(m)) end(ok)(m); }, fail: end(fail) };
      this.w.postMessage(msg);
    });
  }
  async pass(audio, grammar) {
    const id = `r${++this.n}`, words = [], add = (m) => { for (const x of m.result?.result || []) words.push(x); };
    this.w.postMessage({ action: 'create', recognizerId: id, sampleRate: 16000, grammar }); this.w.postMessage({ action: 'set', recognizerId: id, key: 'words', value: true });
    for (let i = 0; i < audio.length; i += 8000) add(await this.ask({ action: 'audioChunk', recognizerId: id, sampleRate: 16000, data: audio.slice(i, i + 8000) }, (m) => m.recognizerId === id && m.event !== 'error'));
    add(await this.ask({ action: 'remove', recognizerId: id }, (m) => m.recognizerId === id && m.event !== 'error'));
    return { text: words.map((x) => x.word).join(' '), conf: words.length ? Math.min(...words.map((x) => x.conf)) : 0 };
  }
  /** Audio mono a 16 kHz → { text, sure, maybe }. */
  transcribe(audio, own = []) {
    const run = async () => {
      await this.load(); this.used = true;
      const x = new Float32Array(audio.length + 12800); for (let i = 0; i < audio.length; i++) x[i + 4800] = audio[i] * 32767; // escala de Kaldi, con silencio a los lados
      return decide(await this.pass(x), await this.pass(x, JSON.stringify([...new Set([...PHRASES, ...own.map((o) => o.toLowerCase())]), '[unk]'])));
    };
    return (this.chain = (this.chain || Promise.resolve()).catch(() => {}).then(run));
  }
  close() { this.w?.terminate(); this.w = null; this.ready = null; this.wait?.fail(new Error('cerrado')); }
}
