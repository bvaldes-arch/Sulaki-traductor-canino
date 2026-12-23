// Documento de la instancia: un perro por documento. Fusión por entidad (APP-SPEC §5.1).
import { STATES, SOUNDS } from './engine.js';
import { INTENTS } from './human.js';
import { BREEDS, MORPH, NEUTRAL } from './razas.js';
export const MAX_SAMPLES = 120;
export const empty = () => ({ schema: 1, dog: { name: '', age: 'adulto', breed: '', ...NEUTRAL, cues: {}, updatedAt: 0 }, samples: [], clearedAt: 0 });

export const pack = (v) => { const m = Math.max(1e-6, ...v), b = new Uint8Array(v.length); v.forEach((x, i) => { b[i] = Math.max(0, Math.round((x / m) * 255)); }); return btoa(String.fromCharCode(...b)); };
export const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const text = (v, n) => String(v ?? '').trim().slice(0, n);
export function cleanDog(d = {}, base = empty().dog) {
  const cues = {};
  const src = d.cues && typeof d.cues === 'object' ? d.cues : base.cues;
  for (const i of INTENTS) { const c = text(src[i.id], 30); if (c) cues[i.id] = c; }
  const breed = d.breed === undefined ? base.breed : Object.hasOwn(BREEDS, d.breed) ? d.breed : '';
  // Una raza nueva trae su cuerpo típico; lo que la persona corrige a mano manda.
  const from = breed && breed !== base.breed ? BREEDS[breed] : base, body = {};
  for (const k in MORPH) body[k] = typeof d[k] === 'string' && Object.hasOwn(MORPH[k], d[k]) ? d[k] : from[k];
  return { ...body, breed, name: d.name === undefined ? base.name : text(d.name, 24), age: ['adulto', 'cachorro'].includes(d.age) ? d.age : base.age, cues, updatedAt: Number(d.updatedAt) || 0 };
}
/** Valida lo que llega del servidor o de una versión restaurada. */
export function clean(raw) {
  const m = empty();
  if (!raw || typeof raw !== 'object') return m;
  m.dog = cleanDog(raw.dog || {}); m.clearedAt = Number(raw.clearedAt) || 0;
  if (Array.isArray(raw.samples)) {
    m.samples = raw.samples.filter((s) => s && typeof s.id === 'string' && s.id.length < 40 && Object.hasOwn(STATES, s.state) && (s.type === null || Object.hasOwn(SOUNDS, s.type)) && Number(s.t) > m.clearedAt)
      .map((s) => ({ id: s.id, state: s.state, type: s.type, t: Number(s.t), emb: typeof s.emb === 'string' && s.emb.length < 2000 ? s.emb : null, ...(Object.hasOwn(STATES, s.pred) ? { pred: s.pred } : {}) }));
  }
  return m;
}
/** Une dos copias: gana el perfil más reciente; los sonidos confirmados se suman salvo los borrados. */
export function merge(a, b) {
  const clearedAt = Math.max(a.clearedAt, b.clearedAt), by = new Map();
  for (const s of [...a.samples, ...b.samples]) if (s.t > clearedAt) by.set(s.id, s);
  return { schema: 1, dog: b.dog.updatedAt > a.dog.updatedAt ? b.dog : a.dog, clearedAt, samples: [...by.values()].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1)).slice(-MAX_SAMPLES) };
}
/** Acierto real con este perro: lecturas confirmadas con «Acertó» sobre las últimas 30 con respuesta. */
export function accuracy(samples) {
  const l = samples.filter((s) => s.pred).slice(-30), hits = l.filter((s) => s.pred === s.state).length;
  return { n: l.length, hits, rate: l.length ? hits / l.length : 0, cap: l.length >= 8 && hits / l.length < 0.5 ? 'baja' : null };
}
export const sign = (m) => JSON.stringify([m.dog, m.clearedAt, m.samples.map((s) => s.id)]);
