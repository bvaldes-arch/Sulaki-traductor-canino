// Motor de interpretación: combina sonido + gesto + contexto + lo aprendido de este perro.
// Los pesos son reglas explícitas basadas en la literatura (ver README), no un modelo entrenado:
// con solo el sonido, los modelos medidos aciertan poco (README, "Resultados medidos").
import { NEUTRAL, PITCH } from './razas.js';

export const STATES = {
  alerta: { name: 'Alerta', say: ['¡Atención! He notado algo ahí.', '¡Oye, hay algo ahí! Te aviso.'], tip: 'Mira qué ha notado, agradéceselo con calma y pídele que vuelva contigo.' },
  amenaza: { name: 'Pide distancia', say: ['No te acerques más, necesito espacio.', 'Esto me incomoda. Déjame sitio.'], tip: 'No lo toques ni lo regañes. Aléjate despacio, de lado y sin mirarlo fijamente.', care: true },
  miedo: { name: 'Miedo o estrés', say: ['Esto me asusta. Quiero sentirme a salvo.', 'Tengo nervios, no me gusta esto.'], tip: 'Aléjalo de lo que le asusta y deja que elija si acercarse. No lo fuerces.' },
  malestar: { name: 'Posible malestar', say: ['No me encuentro bien.', 'Algo me molesta en el cuerpo.'], tip: 'La app no diagnostica. Si es repentino, se repite o hay otros signos, llama al veterinario.', care: true },
  soledad: { name: 'Te echa de menos', say: ['¿Dónde estás? Quiero compañía.', 'Vuelve, te echo de menos.'], tip: 'Practica ausencias muy cortas y vuelve antes de que se angustie.' },
  juego: { name: 'Ganas de jugar', say: ['¡Juega conmigo!', '¡Venga, vamos a jugar!'], tip: 'Invítalo con una reverencia y un juguete. Haz pausas cortas.' },
  saludo: { name: 'Alegría de verte', say: ['¡Qué alegría verte!', '¡Hola, hola, ya estás aquí!'], tip: 'Agáchate de lado y salúdalo con voz suave.' },
  peticion: { name: 'Te pide algo', say: ['Oye, quiero una cosa. ¿Me haces caso?', 'Necesito algo de ti.'], tip: 'Repasa: agua, comida, salir, juguete fuera de su alcance o atención.' },
  calma: { name: 'En calma', say: ['Estoy a gusto.', 'Todo va bien.'], tip: 'Buen momento para no pedirle nada.' },
};
const ORDER = Object.keys(STATES);

export const CONTEXTS = {
  puerta: { label: 'Ruido o alguien en la puerta', w: { alerta: 2, amenaza: 0.5, saludo: 0.3, calma: -1 } },
  llego: { label: 'Acabo de llegar', w: { saludo: 2.2, juego: 0.4, soledad: -0.8 } },
  solo: { label: 'Está o se queda sin compañía', w: { soledad: 2.4, miedo: 0.5, saludo: -1 } },
  comida: { label: 'Hay comida cerca', w: { peticion: 1.8, amenaza: 0.4 } },
  salir: { label: 'Hora de salir', w: { peticion: 1.6, juego: 0.5, saludo: 0.3 } },
  jugando: { label: 'Estamos jugando', w: { juego: 2.2, amenaza: -0.6, calma: -0.5 } },
  perro: { label: 'Hay otro perro', w: { alerta: 0.7, juego: 0.6, amenaza: 0.5, miedo: 0.4 } },
  extrano: { label: 'Hay un desconocido', w: { alerta: 1, amenaza: 0.9, miedo: 0.6 } },
  recurso: { label: 'Tiene comida o juguete y me acerco', w: { amenaza: 1.9, juego: 0.2 } },
  ruido: { label: 'Truenos, cohetes o ruidos', w: { miedo: 2.4, alerta: 0.4 } },
  toque: { label: 'Lo toqué o se movió y se quejó', w: { malestar: 2.6, miedo: 0.4, juego: -1 } },
};

export const GESTURES = {
  cola: { label: 'Cola', o: {
    alta: ['Alta y tiesa', { alerta: 1, amenaza: 0.8, calma: -0.8 }],
    suelta: ['Suelta, se mueve amplia', { saludo: 1.2, juego: 0.9, amenaza: -1, miedo: -0.8 }],
    baja: ['Baja o entre las patas', { miedo: 1.8, malestar: 0.5, juego: -1.2, saludo: -0.6 }] } },
  orejas: { label: 'Orejas', o: {
    adelante: ['Hacia delante', { alerta: 0.9, peticion: 0.4, juego: 0.2 }],
    atras: ['Pegadas hacia atrás', { miedo: 1.3, amenaza: 0.4, malestar: 0.3 }],
    normales: ['Relajadas', { calma: 0.9, saludo: 0.2, amenaza: -0.6 }] } },
  boca: { label: 'Boca y mirada', o: {
    dientes: ['Enseña los dientes', { amenaza: 2.4, juego: -0.4, calma: -1.5 }],
    fija: ['Mirada fija y cuerpo quieto', { amenaza: 1.6, alerta: 0.5, calma: -0.8 }],
    blanco: ['Se le ve el blanco del ojo', { miedo: 1.2, amenaza: 0.7 }],
    lame: ['Se relame o aparta la mirada', { miedo: 1.1, amenaza: -0.3 }],
    abierta: ['Boca abierta, relajada', { calma: 0.7, juego: 0.6, saludo: 0.5, amenaza: -1 }] } },
  cuerpo: { label: 'Cuerpo', o: {
    reverencia: ['Pecho abajo, trasero arriba', { juego: 2.6, amenaza: -1, miedo: -0.8 }],
    erizado: ['Pelo del lomo erizado', { amenaza: 1, alerta: 0.8, miedo: 0.6, calma: -1 }],
    encogido: ['Encogido o tiembla', { miedo: 1.7, malestar: 0.9, juego: -1 }],
    pata: ['Levanta una pata', { miedo: 0.5, peticion: 0.6 }],
    cojea: ['Cojea o protege una zona', { malestar: 2.6, juego: -1 }] } },
  postura: { label: 'Postura', o: {
    lying: ['Tumbado', { calma: 0.7, alerta: -0.3 }],
    sitting: ['Sentado', { peticion: 0.4, calma: 0.2 }],
    standing: ['De pie', { alerta: 0.2, calma: -0.3 }] } },
  movimiento: { label: 'Movimiento', o: {
    // Mover la cola indica activación, no siempre alegría: por eso pesa poco.
    cola: ['Mueve la cola', { saludo: 0.6, juego: 0.6, alerta: 0.2, calma: -0.3 }],
    inquieto: ['Va y viene sin parar', { miedo: 0.6, soledad: 0.5, juego: 0.4, alerta: 0.4, calma: -1.4 }] } },
};

export const SOUNDS = { ladrido: 'Ladrido', grunido: 'Gruñido', gemido: 'Gemido', aullido: 'Aullido', jadeo: 'Jadeo' };

// Índices de clase de YAMNet / AudioSet.
const Y = { dog: 69, bark: 70, yip: 71, howl: 72, bow: 73, growl: 74, whimper: 75, pant: 40, speech: 0 };
export const dogScore = (s) => Math.max(s[Y.dog], s[Y.bark], s[Y.yip], s[Y.howl], s[Y.bow], s[Y.growl], s[Y.whimper]);
export const speechScore = (s) => s[Y.speech];

export function soundType(s, f) {
  const v = {
    ladrido: Math.max(s[Y.bark], s[Y.bow], s[Y.yip]) + (f.burstLen > 0 && f.burstLen < 0.45 ? 0.12 : 0),
    grunido: s[Y.growl] * 1.3 + (f.f0 > 0 && f.f0 < 220 && f.maxBurst > 0.5 ? 0.12 : 0),
    gemido: s[Y.whimper] * 1.6 + (f.f0 > 500 && f.harm > 0.75 && f.maxBurst > 0.3 ? 0.18 : 0),
    aullido: s[Y.howl] * 1.2 + (f.maxBurst > 1 && f.harm > 0.8 && f.f0 > 250 ? 0.18 : 0),
    jadeo: s[Y.pant] * 1.5,
  };
  return Object.entries(v).sort((a, b) => b[1] - a[1])[0][0];
}

export function soundEvidence(type, raw, dog = NEUTRAL) {
  // El tono se compara con el esperable para su tamaño.
  const e = [], f = { ...raw, f0: raw.f0 * (PITCH[dog.size] || 1) };
  const add = (why, w) => e.push({ ch: 'sonido', why, w });
  if (type === 'ladrido') {
    add('ladrido', { alerta: 0.7, peticion: 0.3, juego: 0.3, saludo: 0.2, calma: -1.2 });
    if (f.f0 && f.f0 < 450) add('tono grave', { amenaza: 0.6, alerta: 0.5, juego: -0.3 });
    if (f.f0 > 750) add('tono agudo', { juego: 0.4, saludo: 0.4, soledad: 0.4, miedo: 0.3, amenaza: -0.6 });
    if (f.harm < 0.6) add('sonido ronco', { amenaza: 0.4, alerta: 0.3 });
    if (f.bursts > 2 && f.gap < 0.25) add('ladridos muy seguidos', { alerta: 0.5, amenaza: 0.3 });
    if (f.bursts > 1 && f.gap > 0.7) add('ladridos espaciados', { soledad: 0.5, peticion: 0.4 });
  } else if (type === 'grunido') {
    add('gruñido', { amenaza: 1.6, juego: 0.6, miedo: 0.3, calma: -1, saludo: -0.5 });
    if (f.burstLen > 0 && f.burstLen < 0.45 && f.bursts > 2) add('gruñidos cortos', { juego: 0.9, amenaza: -0.4 });
    if (f.maxBurst > 1.2) add('gruñido largo', { amenaza: 0.6 });
  } else if (type === 'gemido') {
    add('gemido', { miedo: 0.6, peticion: 0.7, soledad: 0.6, malestar: 0.6, saludo: 0.3, amenaza: -1, calma: -0.8 });
  } else if (type === 'aullido') {
    add('aullido', { soledad: 1.4, alerta: 0.5, amenaza: -0.8, calma: -0.6 });
  } else if (type === 'jadeo') {
    add('jadeo', { juego: 0.6, calma: 0.3, miedo: 0.4, amenaza: -0.6 });
  }
  return e;
}

/** Peso de un gesto según el cuerpo de este perro: hay señales que su anatomía tapa o imita. */
function legible(part, val, dog) {
  if (part === 'cola' && (dog.tail === 'corta' || (dog.tail === 'enroscada' && val === 'alta'))) return 0;
  if (part === 'orejas' && dog.ears === 'caidas') return 0.5;
  if (part === 'boca' && val === 'blanco' && dog.skull === 'chato') return 0.5;
  return 1;
}
const scale = (w, k) => (k === 1 ? w : Object.fromEntries(Object.entries(w).map(([a, b]) => [a, b * k])));

const cos = (a, b) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return d / (Math.sqrt(x * y) + 1e-9); };

// Aprendizaje por perro: vecinos acústicos confirmados por la persona.
export function learned(samples, emb, type) {
  if (!samples?.length) return null;
  const w = {}; let near = 0;
  if (emb) for (const s of samples) {
    if (!s.emb) continue;
    const c = cos(s.emb, emb);
    if (c > 0.9) { w[s.state] = (w[s.state] || 0) + (c - 0.9) * 10; near++; }
  }
  const same = type ? samples.filter((s) => s.type === type) : [];
  if (same.length >= 3) for (const s of same) w[s.state] = (w[s.state] || 0) + 0.8 / same.length;
  const max = Math.max(0, ...Object.values(w));
  if (!max) return null;
  const cap = Math.min(1.8, 0.6 + near * 0.3);
  for (const k in w) w[k] = (w[k] / max) * Math.min(cap, max);
  return { ch: 'aprendido', why: near ? `se parece a ${near} ${near > 1 ? 'sonidos' : 'sonido'} que confirmaste` : 'lo que sueles confirmar', w };
}

export function interpret({ type, feats, context, gestures = {}, samples, emb, dog = NEUTRAL, cap = null }) {
  const ev = [];
  if (type) ev.push(...soundEvidence(type, feats, dog).map((e) => (type === 'jadeo' && dog.skull === 'chato' ? { ...e, w: scale(e.w, 0.5) } : e)));
  if (context && CONTEXTS[context]) ev.push({ ch: 'contexto', why: CONTEXTS[context].label.toLowerCase(), w: CONTEXTS[context].w });
  for (const [part, val] of Object.entries(gestures)) {
    const g = GESTURES[part]?.o[val], k = g ? legible(part, val, dog) : 0;
    if (k) ev.push({ ch: part === 'postura' ? 'postura' : 'gesto', why: `${GESTURES[part].label.toLowerCase()}: ${g[0].toLowerCase()}`, w: scale(g[1], k) });
  }
  const l = learned(samples, emb, type);
  if (l) ev.push(l);
  if (!ev.length) return null;
  const score = Object.fromEntries(ORDER.map((s) => [s, ev.reduce((a, e) => a + (e.w[s] || 0), 0)]));
  const z = ORDER.reduce((a, s) => a + Math.exp(score[s] * 1.1), 0);
  const ranked = ORDER.map((s) => ({ state: s, p: Math.exp(score[s] * 1.1) / z })).sort((a, b) => b.p - a.p);
  const [a, b] = ranked, gap = a.p - b.p;
  // Seguridad: si "pide distancia" compite de cerca, gana aunque quede segundo.
  const danger = ranked.find((r) => r.state === 'amenaza');
  const top = danger.p > 0.25 && danger.p > a.p * 0.75 ? danger : a;
  // La confianza depende de cuántos canales independientes coinciden: solo sonido nunca pasa de baja.
  const agree = new Set(ev.filter((e) => (e.w[top.state] || 0) > 0.3 && e.ch !== 'postura').map((e) => e.ch));
  let level = 'baja';
  if (agree.size >= 2 && gap > 0.1) level = 'media';
  if (agree.size >= 3 && gap > 0.25) level = 'alta';
  // Si con este perro se ha equivocado a menudo, no presume de confianza (ver model.js, accuracy).
  if (cap && level !== 'baja') level = cap;
  const why = ev.filter((e) => (e.w[top.state] || 0) > 0).sort((x, y) => y.w[top.state] - x.w[top.state]).slice(0, 4).map((e) => e.why);
  const alt = ranked.find((r) => r.state !== top.state);
  return { state: top.state, p: top.p, alt: alt.p > 0.15 ? alt.state : null, level, why, ranked };
}
