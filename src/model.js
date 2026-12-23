// Documento de la instancia: varios perros, cada uno con su perfil y lo aprendido. Fusión por entidad (APP-SPEC §5.1).
import { STATES, SOUNDS } from './engine.js';
import { INTENTS } from './human.js';
import { BREEDS, MORPH, NEUTRAL } from './razas.js';
export const MAX_DOGS = 12, MAX_SAMPLES = 120, MAX_TOTAL = 360; // por perro y en todo el documento
const FIRST = 'perro-1';
export const blank = (id) => ({ id, name: '', sex: '', age: 'adulto', breed: '', near: '', ...NEUTRAL, cues: {}, updatedAt: 0, clearedAt: 0, gone: false });
export const empty = () => ({ schema: 2, dogs: [blank(FIRST)], samples: [] });
/** Perros inscritos; siempre hay al menos uno. */
export const live = (m) => { const l = m.dogs.filter((d) => !d.gone); return l.length ? l : [blank(FIRST)]; };

export const pack = (v) => { const m = Math.max(1e-6, ...v), b = new Uint8Array(v.length); v.forEach((x, i) => { b[i] = Math.max(0, Math.round((x / m) * 255)); }); return btoa(String.fromCharCode(...b)); };
export const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

const text = (v, n) => String(v ?? '').trim().slice(0, n);
/** Perfil válido. El identificador, el borrado y la baja nunca vienen de fuera: salen de `base`. */
export function cleanDog(d = {}, base = blank(FIRST)) {
  const cues = {};
  const src = d.cues && typeof d.cues === 'object' ? d.cues : base.cues;
  for (const i of INTENTS) { const c = text(src[i.id], 30); if (c) cues[i.id] = c; }
  const known = (v, old) => (v === undefined ? old : Object.hasOwn(BREEDS, v) ? v : ''), breed = known(d.breed, base.breed);
  // Una raza nueva trae su cuerpo típico; lo que la persona corrige a mano manda.
  const from = breed && breed !== base.breed ? BREEDS[breed] : base, body = {};
  for (const k in MORPH) body[k] = typeof d[k] === 'string' && Object.hasOwn(MORPH[k], d[k]) ? d[k] : from[k];
  return { id: base.id, ...body, breed, near: breed === 'mestizo' ? known(d.near, base.near) : '', name: d.name === undefined ? base.name : text(d.name, 24), sex: ['', 'macho', 'hembra'].includes(d.sex) ? d.sex : base.sex,
    age: ['adulto', 'cachorro'].includes(d.age) ? d.age : base.age, cues, updatedAt: Number(d.updatedAt) || 0, clearedAt: base.clearedAt, gone: base.gone };
}
/** Valida lo que llega del servidor o de una versión restaurada. Los documentos 1.0 tenían un solo perro. */
export function clean(raw) {
  const m = empty();
  if (!raw || typeof raw !== 'object') return m;
  const src = Array.isArray(raw.dogs) ? raw.dogs : raw.dog && typeof raw.dog === 'object' ? [{ ...raw.dog, id: FIRST, clearedAt: raw.clearedAt }] : [], by = new Map();
  for (const d of src) if (d && typeof d.id === 'string' && /^[\w-]{1,39}$/.test(d.id) && !by.has(d.id)) by.set(d.id, cleanDog(d, { ...blank(d.id), clearedAt: Number(d.clearedAt) || 0, gone: d.gone === true }));
  if (by.size) m.dogs = [...by.values()];
  if (Array.isArray(raw.samples)) {
    m.samples = raw.samples.filter((s) => s && typeof s.id === 'string' && s.id.length < 40 && Object.hasOwn(STATES, s.state) && (s.type === null || Object.hasOwn(SOUNDS, s.type)) && Number(s.t) > 0)
      .map((s) => ({ id: s.id, dog: typeof s.dog === 'string' ? s.dog : FIRST, state: s.state, type: s.type, t: Number(s.t), emb: typeof s.emb === 'string' && s.emb.length < 2000 ? s.emb : null, ...(Object.hasOwn(STATES, s.pred) ? { pred: s.pred } : {}) }));
  }
  return tidy(m);
}
/** Quita lecturas de perros dados de baja o ya borradas y aplica los topes. */
function tidy(m) {
  const by = new Map(m.dogs.map((d) => [d.id, d])), n = {};
  const s = m.samples.filter((x) => { const d = by.get(x.dog); return d && !d.gone && x.t > d.clearedAt; }).sort((x, y) => y.t - x.t || (x.id < y.id ? 1 : -1))
    .filter((x) => (n[x.dog] = (n[x.dog] || 0) + 1) <= MAX_SAMPLES).slice(0, MAX_TOTAL).reverse();
  const gone = m.dogs.filter((d) => d.gone).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 50);
  return { schema: 2, dogs: [...m.dogs.filter((d) => !d.gone), ...gone].sort((a, b) => (a.id < b.id ? -1 : 1)), samples: s };
}
/** Une dos copias: de cada perro gana el perfil más reciente; las lecturas se suman salvo las borradas. */
export function merge(a, b) {
  const dogs = new Map(a.dogs.map((d) => [d.id, d])), by = new Map();
  for (const d of b.dogs) { const o = dogs.get(d.id); dogs.set(d.id, o ? { ...(d.updatedAt > o.updatedAt ? d : o), clearedAt: Math.max(d.clearedAt, o.clearedAt) } : d); }
  for (const s of [...a.samples, ...b.samples]) by.set(s.id, s);
  return tidy({ dogs: [...dogs.values()], samples: [...by.values()] });
}
/** Acierto real con un perro: lecturas confirmadas con «Acertó» sobre las últimas 30 con respuesta. */
export function accuracy(samples) {
  const l = samples.filter((s) => s.pred).slice(-30), hits = l.filter((s) => s.pred === s.state).length;
  return { n: l.length, hits, rate: l.length ? hits / l.length : 0, cap: l.length >= 8 && hits / l.length < 0.5 ? 'baja' : null };
}
export const sign = (m) => JSON.stringify([m.dogs, m.samples.map((s) => s.id)]);
