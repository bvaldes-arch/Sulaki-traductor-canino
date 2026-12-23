// Lo que la app cuenta en voz alta: primero lo que ve y oye, después lo que puede significar.
import { STATES, soundEvidence } from './engine.js';

export const who = (d) => d.name || (d.sex === 'hembra' ? 'tu perra' : 'tu perro');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const DO = { ladrido: 'ladra', grunido: 'gruñe', gemido: 'gime', aullido: 'aúlla', jadeo: 'jadea' };
const HOW = { 'ladridos muy seguidos': 'muy seguido', 'ladridos espaciados': 'a intervalos', 'gruñidos cortos': 'a golpes cortos', 'gruñido largo': 'de forma sostenida', 'tono grave': 'con tono grave', 'tono agudo': 'con tono agudo' };
// Lo más informativo primero. `@` es la terminación según el sexo. La cámara mide la altura de la cola, no si está tiesa.
const SEE = {
  cuerpo: { reverencia: 'baja el pecho y sube el trasero', erizado: 'tiene el lomo erizado', encogido: 'se encoge o tiembla', pata: 'levanta una pata', cojea: 'cojea o protege una zona' },
  boca: { dientes: 'enseña los dientes', fija: 'mira fijamente sin moverse', blanco: 'muestra el blanco del ojo', lame: 'se relame o aparta la mirada', abierta: 'tiene la boca abierta y relajada' },
  movimiento: { cola: 'mueve la cola', inquieto: 'va y viene sin parar' },
  cola: { alta: 'lleva la cola alta', suelta: 'mueve la cola suelta y amplia', baja: 'lleva la cola baja' },
  orejas: { adelante: 'tiene las orejas hacia delante', atras: 'tiene las orejas pegadas hacia atrás', normales: 'tiene las orejas relajadas' },
  postura: { standing: 'está de pie', sitting: 'está sentad@', lying: 'está tumbad@' },
};
export const PARTS = SEE;
const REST = { standing: 'Parece atent@.', sitting: 'Parece a la espera.', lying: 'Parece que descansa.' };
const HEDGE = { baja: 'Puede que diga', media: 'Creo que dice', alta: 'Dice' };

/** «Luna ladra muy seguido, mueve la cola y está de pie.» Como mucho tres cosas: más no se retiene al oírlo. */
export function scene(dog, { type = null, feats = null, gestures = {} } = {}) {
  const p = [];
  if (type) p.push([DO[type], ...(feats ? soundEvidence(type, feats, dog).map((e) => HOW[e.why]).filter(Boolean) : []).sort((a, b) => a.startsWith('con') - b.startsWith('con')).slice(0, 2)].join(' '));
  for (const k in SEE) { const t = SEE[k][gestures[k]]; if (t && !(k === 'movimiento' && gestures.cola === 'suelta' && gestures[k] === 'cola')) p.push(t.replace('@', dog.sex === 'hembra' ? 'a' : 'o')); }
  const l = p.slice(0, 3); if (!l.length) return '';
  return `${cap(who(dog))} ${l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]}.`;
}
/** Relato completo de una lectura. */
export function tellReading(dog, r, o) {
  const s = STATES[r.state];
  return [scene(dog, o), `${HEDGE[r.level]}: ${r.say}`, s.care ? s.tip : ''].filter(Boolean).join(' ');
}
/** Un cambio de postura solo: se cuenta, pero no basta para una traducción. */
export const tellPose = (dog, p) => `${scene(dog, { gestures: { postura: p } })} ${REST[p].replace('@', dog.sex === 'hembra' ? 'a' : 'o')}`;

/** Decide qué hay de nuevo en lo que ve la cámara: ni parpadeos ni repeticiones. */
export class News {
  constructor() { this.since = {}; this.told = {}; }
  /** Señales estables y aún no contadas. */
  fresh(seen, t) {
    for (const k in this.since) if (seen[k] !== this.since[k].v) delete this.since[k];
    for (const k in seen) this.since[k] ||= { v: seen[k], t };
    return Object.keys(seen).filter((k) => {
      const s = this.since[k], o = this.told[k];
      return t - s.t >= (k === 'postura' ? 1200 : 0) && (!o || o.v !== s.v || (s.t > o.t && t - o.t > 30e3));
    });
  }
  mark(seen, t) { for (const k in seen) this.told[k] = { v: seen[k], t }; }
}
