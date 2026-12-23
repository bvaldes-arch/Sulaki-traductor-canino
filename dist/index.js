// src/razas.js
var SIZES = { pequeno: "Pequeño (menos de 10 kg)", mediano: "Mediano (10 a 25 kg)", grande: "Grande (más de 25 kg)" };
var EARS = { erectas: "Erguidas", caidas: "Caídas" };
var TAILS = { normal: "Larga y recta", enroscada: "Enroscada sobre el lomo", corta: "Corta o amputada" };
var SKULLS = { normal: "Normal o largo", chato: "Chato" };
var MORPH = { size: SIZES, ears: EARS, tail: TAILS, skull: SKULLS };
var NEUTRAL = { size: "mediano", ears: "erectas", tail: "normal", skull: "normal" };
var S = "pequeno";
var M = "mediano";
var G = "grande";
var E = "erectas";
var C = "caidas";
var N = "normal";
var K = "enroscada";
var T = "corta";
var X = "chato";
var R = {
  mestizo: ["Mestizo o no lo sé", "", "", M, E, N, N],
  akita: ["Akita", "Japón", "caza y guarda", G, E, K, N],
  basset: ["Basset Hound", "Francia y Reino Unido", "rastreo", G, C, N, N],
  beagle: ["Beagle", "Reino Unido", "rastreo en jauría", M, C, N, N],
  bichon: ["Bichón frisé", "Francia y Bélgica", "compañía", S, C, K, N],
  border: ["Border Collie", "Reino Unido", "pastoreo", M, E, N, N],
  boston: ["Boston Terrier", "Estados Unidos", "compañía", S, E, T, X],
  boxer: ["Bóxer", "Alemania", "guarda", G, C, N, X],
  bulldog: ["Bulldog inglés", "Reino Unido", "peleas con toros; hoy, compañía", M, C, T, X],
  frances: ["Bulldog francés", "Francia", "compañía", M, E, T, X],
  bullterrier: ["Bull Terrier", "Reino Unido", "peleas; hoy, compañía", G, E, N, N],
  cane: ["Cane Corso", "Italia", "guarda", G, C, N, N],
  caniche: ["Caniche (poodle)", "Francia", "cobro en agua", S, C, N, N],
  chihuahua: ["Chihuahua", "México", "compañía", S, E, N, N],
  chow: ["Chow Chow", "China", "guarda y tiro", G, E, K, N],
  cocker: ["Cocker Spaniel", "Reino Unido", "caza en matorral", M, C, N, N],
  collie: ["Collie", "Reino Unido", "pastoreo", G, E, N, N],
  corgi: ["Corgi galés", "Reino Unido", "pastoreo de vacas", M, E, T, N],
  dalmata: ["Dálmata", "Croacia", "acompañar carruajes", G, C, N, N],
  doberman: ["Dóberman", "Alemania", "guarda", G, C, N, N],
  dogo: ["Dogo argentino", "Argentina", "caza mayor", G, C, N, N],
  foxterrier: ["Fox Terrier", "Reino Unido", "caza en madriguera", S, C, N, N],
  galgo: ["Galgo", "España y Reino Unido", "caza a la carrera", G, C, N, N],
  golden: ["Golden Retriever", "Reino Unido", "cobro de aves", G, C, N, N],
  granjero: ["Terrier chileno", "Chile", "control de roedores", S, C, N, N],
  dane: ["Gran danés", "Alemania", "caza mayor y guarda", G, C, N, N],
  husky: ["Husky siberiano", "Siberia", "tiro de trineos", M, E, N, N],
  jack: ["Jack Russell Terrier", "Reino Unido y Australia", "caza en madriguera", S, C, N, N],
  labrador: ["Labrador Retriever", "Canadá y Reino Unido", "cobro", G, C, N, N],
  maltes: ["Maltés", "Mediterráneo central", "compañía", S, C, K, N],
  aleman: ["Pastor alemán", "Alemania", "pastoreo y trabajo", G, E, N, N],
  australiano: ["Pastor australiano", "Estados Unidos", "pastoreo", M, C, N, N],
  belga: ["Pastor belga", "Bélgica", "pastoreo y trabajo", G, E, N, N],
  pekines: ["Pekinés", "China", "compañía", S, C, K, X],
  pinscher: ["Pinscher miniatura", "Alemania", "control de roedores", S, E, N, N],
  pitbull: ["Pit Bull o Staffordshire", "Estados Unidos y Reino Unido", "peleas; hoy, compañía", G, C, N, N],
  pomerania: ["Pomerania", "Alemania", "compañía", S, E, K, N],
  pug: ["Pug (carlino)", "China", "compañía", S, C, K, X],
  rottweiler: ["Rottweiler", "Alemania", "ganado y guarda", G, C, N, N],
  salchicha: ["Teckel (salchicha)", "Alemania", "caza en madriguera", S, C, N, N],
  samoyedo: ["Samoyedo", "Siberia", "tiro y pastoreo de renos", G, E, K, N],
  sanbernardo: ["San Bernardo", "Suiza", "guarda y rescate", G, C, N, N],
  schnauzer: ["Schnauzer miniatura", "Alemania", "control de roedores", S, C, N, N],
  shiba: ["Shiba Inu", "Japón", "caza menor", M, E, K, N],
  shih: ["Shih Tzu", "Tíbet y China", "compañía", S, C, K, X],
  setter: ["Setter o pointer", "Reino Unido", "muestra de aves", G, C, N, N],
  westie: ["West Highland Terrier", "Reino Unido", "control de roedores", S, E, N, N],
  yorkshire: ["Yorkshire Terrier", "Reino Unido", "control de roedores", S, E, N, N]
};
var BREEDS = Object.fromEntries(Object.entries(R).map(([id2, [name, origin, job, size, ears, tail, skull]]) => [id2, { name, origin, job, size, ears, tail, skull }]));
var PITCH = { pequeno: 0.8, mediano: 1, grande: 1.25 };
function limits(d) {
  const o = [];
  if (d.tail === "corta") o.push("Con la cola corta no se puede leer su altura: la app no la tiene en cuenta.");
  if (d.tail === "enroscada") o.push("Lleva la cola alta por naturaleza: eso no se interpreta como alerta.");
  if (d.ears === "caidas") o.push("Las orejas caídas dicen menos: pesan la mitad.");
  if (d.skull === "chato") o.push("Con hocico chato, el jadeo y el blanco del ojo son habituales: pesan la mitad. Si jadea fuerte en reposo o con calor, consulta al veterinario.");
  return o;
}

// src/engine.js
var STATES = {
  alerta: { name: "Alerta", say: ["¡Atención! He notado algo ahí.", "¡Oye, hay algo ahí! Te aviso."], tip: "Mira qué ha notado, agradéceselo con calma y pídele que vuelva contigo." },
  amenaza: { name: "Pide distancia", say: ["No te acerques más, necesito espacio.", "Esto me incomoda. Déjame sitio."], tip: "No lo toques ni lo regañes. Aléjate despacio, de lado y sin mirarlo fijamente.", care: true },
  miedo: { name: "Miedo o estrés", say: ["Esto me asusta. Quiero sentirme a salvo.", "Tengo nervios, no me gusta esto."], tip: "Aléjalo de lo que le asusta y deja que elija si acercarse. No lo fuerces." },
  malestar: { name: "Posible malestar", say: ["No me encuentro bien.", "Algo me molesta en el cuerpo."], tip: "La app no diagnostica. Si es repentino, se repite o hay otros signos, llama al veterinario.", care: true },
  soledad: { name: "Te echa de menos", say: ["¿Dónde estás? Quiero compañía.", "Vuelve, te echo de menos."], tip: "Practica ausencias muy cortas y vuelve antes de que se angustie." },
  juego: { name: "Ganas de jugar", say: ["¡Juega conmigo!", "¡Venga, vamos a jugar!"], tip: "Invítalo con una reverencia y un juguete. Haz pausas cortas." },
  saludo: { name: "Alegría de verte", say: ["¡Qué alegría verte!", "¡Hola, hola, ya estás aquí!"], tip: "Agáchate de lado y salúdalo con voz suave." },
  peticion: { name: "Te pide algo", say: ["Oye, quiero una cosa. ¿Me haces caso?", "Necesito algo de ti."], tip: "Repasa: agua, comida, salir, juguete fuera de su alcance o atención." },
  calma: { name: "En calma", say: ["Estoy a gusto.", "Todo va bien."], tip: "Buen momento para no pedirle nada." }
};
var ORDER = Object.keys(STATES);
var CONTEXTS = {
  puerta: { label: "Ruido o alguien en la puerta", w: { alerta: 2, amenaza: 0.5, saludo: 0.3, calma: -1 } },
  llego: { label: "Acabo de llegar", w: { saludo: 2.2, juego: 0.4, soledad: -0.8 } },
  solo: { label: "Está o se queda sin compañía", w: { soledad: 2.4, miedo: 0.5, saludo: -1 } },
  comida: { label: "Hay comida cerca", w: { peticion: 1.8, amenaza: 0.4 } },
  salir: { label: "Hora de salir", w: { peticion: 1.6, juego: 0.5, saludo: 0.3 } },
  jugando: { label: "Estamos jugando", w: { juego: 2.2, amenaza: -0.6, calma: -0.5 } },
  perro: { label: "Hay otro perro", w: { alerta: 0.7, juego: 0.6, amenaza: 0.5, miedo: 0.4 } },
  extrano: { label: "Hay un desconocido", w: { alerta: 1, amenaza: 0.9, miedo: 0.6 } },
  recurso: { label: "Tiene comida o juguete y me acerco", w: { amenaza: 1.9, juego: 0.2 } },
  ruido: { label: "Truenos, cohetes o ruidos", w: { miedo: 2.4, alerta: 0.4 } },
  toque: { label: "Lo toqué o se movió y se quejó", w: { malestar: 2.6, miedo: 0.4, juego: -1 } }
};
var GESTURES = {
  cola: { label: "Cola", o: {
    alta: ["Alta y tiesa", { alerta: 1, amenaza: 0.8, calma: -0.8 }],
    suelta: ["Suelta, se mueve amplia", { saludo: 1.2, juego: 0.9, amenaza: -1, miedo: -0.8 }],
    baja: ["Baja o entre las patas", { miedo: 1.8, malestar: 0.5, juego: -1.2, saludo: -0.6 }]
  } },
  orejas: { label: "Orejas", o: {
    adelante: ["Hacia delante", { alerta: 0.9, peticion: 0.4, juego: 0.2 }],
    atras: ["Pegadas hacia atrás", { miedo: 1.3, amenaza: 0.4, malestar: 0.3 }],
    normales: ["Relajadas", { calma: 0.9, saludo: 0.2, amenaza: -0.6 }]
  } },
  boca: { label: "Boca y mirada", o: {
    dientes: ["Enseña los dientes", { amenaza: 2.4, juego: -0.4, calma: -1.5 }],
    fija: ["Mirada fija y cuerpo quieto", { amenaza: 1.6, alerta: 0.5, calma: -0.8 }],
    blanco: ["Se le ve el blanco del ojo", { miedo: 1.2, amenaza: 0.7 }],
    lame: ["Se relame o aparta la mirada", { miedo: 1.1, amenaza: -0.3 }],
    abierta: ["Boca abierta, relajada", { calma: 0.7, juego: 0.6, saludo: 0.5, amenaza: -1 }]
  } },
  cuerpo: { label: "Cuerpo", o: {
    reverencia: ["Pecho abajo, trasero arriba", { juego: 2.6, amenaza: -1, miedo: -0.8 }],
    erizado: ["Pelo del lomo erizado", { amenaza: 1, alerta: 0.8, miedo: 0.6, calma: -1 }],
    encogido: ["Encogido o tiembla", { miedo: 1.7, malestar: 0.9, juego: -1 }],
    pata: ["Levanta una pata", { miedo: 0.5, peticion: 0.6 }],
    cojea: ["Cojea o protege una zona", { malestar: 2.6, juego: -1 }]
  } },
  postura: { label: "Postura", o: {
    lying: ["Tumbado", { calma: 0.7, alerta: -0.3 }],
    sitting: ["Sentado", { peticion: 0.4, calma: 0.2 }],
    standing: ["De pie", { alerta: 0.2, calma: -0.3 }]
  } },
  movimiento: { label: "Movimiento", o: {
    // Mover la cola indica activación, no siempre alegría: por eso pesa poco.
    cola: ["Mueve la cola", { saludo: 0.6, juego: 0.6, alerta: 0.2, calma: -0.3 }],
    inquieto: ["Va y viene sin parar", { miedo: 0.6, soledad: 0.5, juego: 0.4, alerta: 0.4, calma: -1.4 }]
  } }
};
var SOUNDS = { ladrido: "Ladrido", grunido: "Gruñido", gemido: "Gemido", aullido: "Aullido", jadeo: "Jadeo" };
var Y = { dog: 69, bark: 70, yip: 71, howl: 72, bow: 73, growl: 74, whimper: 75, pant: 40, speech: 0 };
var dogScore = (s) => Math.max(s[Y.dog], s[Y.bark], s[Y.yip], s[Y.howl], s[Y.bow], s[Y.growl], s[Y.whimper]);
var speechScore = (s) => s[Y.speech];
function soundType(s, f) {
  const v = {
    ladrido: Math.max(s[Y.bark], s[Y.bow], s[Y.yip]) + (f.burstLen > 0 && f.burstLen < 0.45 ? 0.12 : 0),
    grunido: s[Y.growl] * 1.3 + (f.f0 > 0 && f.f0 < 220 && f.maxBurst > 0.5 ? 0.12 : 0),
    gemido: s[Y.whimper] * 1.6 + (f.f0 > 500 && f.harm > 0.75 && f.maxBurst > 0.3 ? 0.18 : 0),
    aullido: s[Y.howl] * 1.2 + (f.maxBurst > 1 && f.harm > 0.8 && f.f0 > 250 ? 0.18 : 0),
    jadeo: s[Y.pant] * 1.5
  };
  return Object.entries(v).sort((a, b) => b[1] - a[1])[0][0];
}
function soundEvidence(type, raw, dog = NEUTRAL) {
  const e = [], f = { ...raw, f0: raw.f0 * (PITCH[dog.size] || 1) };
  const add = (why, w) => e.push({ ch: "sonido", why, w });
  if (type === "ladrido") {
    add("ladrido", { alerta: 0.7, peticion: 0.3, juego: 0.3, saludo: 0.2, calma: -1.2 });
    if (f.f0 && f.f0 < 450) add("tono grave", { amenaza: 0.6, alerta: 0.5, juego: -0.3 });
    if (f.f0 > 750) add("tono agudo", { juego: 0.4, saludo: 0.4, soledad: 0.4, miedo: 0.3, amenaza: -0.6 });
    if (f.harm < 0.6) add("sonido ronco", { amenaza: 0.4, alerta: 0.3 });
    if (f.bursts > 2 && f.gap < 0.25) add("ladridos muy seguidos", { alerta: 0.5, amenaza: 0.3 });
    if (f.bursts > 1 && f.gap > 0.7) add("ladridos espaciados", { soledad: 0.5, peticion: 0.4 });
  } else if (type === "grunido") {
    add("gruñido", { amenaza: 1.6, juego: 0.6, miedo: 0.3, calma: -1, saludo: -0.5 });
    if (f.burstLen > 0 && f.burstLen < 0.45 && f.bursts > 2) add("gruñidos cortos", { juego: 0.9, amenaza: -0.4 });
    if (f.maxBurst > 1.2) add("gruñido largo", { amenaza: 0.6 });
  } else if (type === "gemido") {
    add("gemido", { miedo: 0.6, peticion: 0.7, soledad: 0.6, malestar: 0.6, saludo: 0.3, amenaza: -1, calma: -0.8 });
  } else if (type === "aullido") {
    add("aullido", { soledad: 1.4, alerta: 0.5, amenaza: -0.8, calma: -0.6 });
  } else if (type === "jadeo") {
    add("jadeo", { juego: 0.6, calma: 0.3, miedo: 0.4, amenaza: -0.6 });
  }
  return e;
}
function legible(part, val, dog) {
  if (part === "cola" && (dog.tail === "corta" || dog.tail === "enroscada" && val === "alta")) return 0;
  if (part === "orejas" && dog.ears === "caidas") return 0.5;
  if (part === "boca" && val === "blanco" && dog.skull === "chato") return 0.5;
  return 1;
}
var scale = (w, k) => k === 1 ? w : Object.fromEntries(Object.entries(w).map(([a, b]) => [a, b * k]));
var cos = (a, b) => {
  let d = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) {
    d += a[i] * b[i];
    x += a[i] * a[i];
    y += b[i] * b[i];
  }
  return d / (Math.sqrt(x * y) + 1e-9);
};
function learned(samples, emb, type) {
  if (!samples?.length) return null;
  const w = {};
  let near = 0;
  if (emb) for (const s of samples) {
    if (!s.emb) continue;
    const c = cos(s.emb, emb);
    if (c > 0.9) {
      w[s.state] = (w[s.state] || 0) + (c - 0.9) * 10;
      near++;
    }
  }
  const same = type ? samples.filter((s) => s.type === type) : [];
  if (same.length >= 3) for (const s of same) w[s.state] = (w[s.state] || 0) + 0.8 / same.length;
  const max = Math.max(0, ...Object.values(w));
  if (!max) return null;
  const cap = Math.min(1.8, 0.6 + near * 0.3);
  for (const k in w) w[k] = w[k] / max * Math.min(cap, max);
  return { ch: "aprendido", why: near ? `se parece a ${near} ${near > 1 ? "sonidos" : "sonido"} que confirmaste` : "lo que sueles confirmar", w };
}
function interpret({ type, feats, context, gestures = {}, samples, emb, dog = NEUTRAL, cap = null }) {
  const ev = [];
  if (type) ev.push(...soundEvidence(type, feats, dog).map((e) => type === "jadeo" && dog.skull === "chato" ? { ...e, w: scale(e.w, 0.5) } : e));
  if (context && CONTEXTS[context]) ev.push({ ch: "contexto", why: CONTEXTS[context].label.toLowerCase(), w: CONTEXTS[context].w });
  for (const [part, val] of Object.entries(gestures)) {
    const g = GESTURES[part]?.o[val], k = g ? legible(part, val, dog) : 0;
    if (k) ev.push({ ch: part === "postura" ? "postura" : "gesto", why: `${GESTURES[part].label.toLowerCase()}: ${g[0].toLowerCase()}`, w: scale(g[1], k) });
  }
  const l = learned(samples, emb, type);
  if (l) ev.push(l);
  if (!ev.length) return null;
  const score = Object.fromEntries(ORDER.map((s) => [s, ev.reduce((a2, e) => a2 + (e.w[s] || 0), 0)]));
  const z = ORDER.reduce((a2, s) => a2 + Math.exp(score[s] * 1.1), 0);
  const ranked = ORDER.map((s) => ({ state: s, p: Math.exp(score[s] * 1.1) / z })).sort((a2, b2) => b2.p - a2.p);
  const [a, b] = ranked, gap = a.p - b.p;
  const danger = ranked.find((r) => r.state === "amenaza");
  const top = danger.p > 0.25 && danger.p > a.p * 0.75 ? danger : a;
  const agree = new Set(ev.filter((e) => (e.w[top.state] || 0) > 0.3 && e.ch !== "postura").map((e) => e.ch));
  let level = "baja";
  if (agree.size >= 2 && gap > 0.1) level = "media";
  if (agree.size >= 3 && gap > 0.25) level = "alta";
  if (cap && level !== "baja") level = cap;
  const why = ev.filter((e) => (e.w[top.state] || 0) > 0).sort((x, y) => y.w[top.state] - x.w[top.state]).slice(0, 4).map((e) => e.why);
  const alt = ranked.find((r) => r.state !== top.state);
  return { state: top.state, p: top.p, alt: alt.p > 0.15 ? alt.state : null, level, why, ranked };
}

// src/human.js
var INTENTS = [
  { id: "suelta", cue: "Suelta", re: /\b(suelta(lo|la)?|deja(lo|la)?(?! de)( eso| ya)?|dame eso|escupe(lo)?)\b/, tone: "firme", body: "Ofrécele un cambio: algo que le guste más. No tires del objeto.", heard: ["suelta", "suelta eso", "deja eso", "déjalo", "dame eso"] },
  { id: "vuelvo", cue: "Ahora vuelvo", re: /\b(ahora vuelvo|me voy|voy al trabajo|vuelvo (pronto|luego|enseguida)|adios|chao|quedate en casa|me tengo que ir)\b/, tone: "calma", body: "Sal con naturalidad y sin despedidas largas.", heard: ["ahora vuelvo", "me voy al trabajo", "vuelvo luego", "adiós"] },
  { id: "fuera", cue: "Baja", re: /\b(baja(te)?|abajo|fuera|quitate|sal de ahi)\b/, tone: "firme", body: "Señala el suelo con la mano abierta y prémialo al bajar.", heard: ["baja", "bájate", "bájate del sofá", "abajo", "fuera"] },
  { id: "quieto", cue: "Quieto", re: /\b(quiet[oa]s?|espera(te)?|no te muevas|quedate)\b/, tone: "firme", body: "Palma abierta hacia él y tu cuerpo inmóvil.", heard: ["quieto", "quieta", "espera", "no te muevas", "quédate"] },
  { id: "calma", cue: "Calma", re: /\b(tranquil[oa]|calma(te)?|no pasa nada|no tengas miedo|relajate|callate|silencio|no ladr\w*|deja de ladrar)\b/, tone: "calma", body: "Habla lento y grave, ponte de lado y respira hondo.", heard: ["tranquilo", "tranquila", "calma", "cálmate", "no pasa nada", "no tengas miedo", "cállate", "silencio", "deja de ladrar"] },
  { id: "ven", cue: "Ven", re: /\b(ven|vente|acercate|vuelve aqui|a mi|aca)\b/, tone: "alegre", body: "Agáchate, gira el cuerpo de lado y abre los brazos.", heard: ["ven", "ven aquí", "ven acá", "vente", "acércate"] },
  { id: "sit", cue: "Siéntate", re: /\b(sientate|sentad[oa]|sienta|sit)\b/, tone: "firme", body: "Sube la mano desde su nariz hacia arriba.", heard: ["siéntate", "sentado", "sentada"] },
  { id: "tumba", cue: "Échate", re: /\b(echate|tumbate|tumbad[oa]|acuestate|a dormir|duerme(te)?|a (la|tu) cama)\b/, tone: "calma", body: "Lleva la mano de su nariz hacia el suelo.", heard: ["échate", "acuéstate", "a dormir", "a tu cama"] },
  { id: "jugar", cue: "¡A jugar!", re: /\b(jug\w+|juega|juego|juguete|pelota|busca(la)?|traela|trae)\b/, tone: "alegre", body: "Haz una reverencia: pecho abajo y brazos al suelo.", heard: ["vamos a jugar", "quieres jugar", "a jugar", "busca", "busca la pelota", "trae la pelota", "pelota"], play: true },
  { id: "paseo", cue: "Paseo", re: /\b(paseo|pasear|a la calle|salir|vamos fuera|al parque|vamos)\b/, tone: "alegre", body: "Enséñale la correa mientras lo dices.", heard: ["vamos a pasear", "vamos al parque", "a pasear", "paseo", "quieres salir", "vamos"] },
  { id: "comida", cue: "Comida", re: /\b(comida|comer|cenar|cena|desayun\w*|hambre|croquetas|pienso)\b/, tone: "alegre", body: "Enséñale el plato y espera a que esté tranquilo para dejarlo.", heard: ["quieres comer", "a comer", "comida", "tienes hambre"] },
  { id: "no", cue: "No", re: /\b(no|para|basta)\b/, tone: "firme", body: "Dilo una sola vez, sin gritar, y enséñale qué hacer en su lugar.", heard: ["no", "basta"] },
  { id: "bien", cue: "¡Muy bien!", re: /\b(muy bien|bien hecho|buen (perro|chico)|buena (perra|chica)|bravo|genial|guap[oa]|premio)\b/, tone: "alegre", body: "Prémialo en los dos segundos siguientes.", heard: ["muy bien", "bien hecho", "buen perro", "buena perra", "buen chico", "buena chica", "bravo"] },
  { id: "amor", cue: "¡Muy bien, cariño!", re: /\b((te|lo|la) quier[oe]|te amo|te adoro|mi amor|carino|te extran\w+|te eche de menos)\b/, tone: "calma", body: "Mirada suave, parpadea despacio y acaríciale el pecho si se acerca.", heard: ["te quiero", "te quiero mucho", "te amo", "mi amor"] },
  { id: "hola", cue: "¡Hola!", re: /\b(hola|buenos dias|buenas (tardes|noches)|ya llegue|he llegado)\b/, tone: "alegre", body: "Agáchate de lado y deja que se acerque él.", heard: ["hola", "ya llegué", "buenos días", "buenas noches"] }
];
var TONES = {
  alegre: { name: "agudo y alegre", pitch: { cachorro: 1.75, adulto: 1.45 }, rate: 0.85, repeat: 2 },
  firme: { name: "corto y firme", pitch: { cachorro: 1.15, adulto: 1 }, rate: 0.85, repeat: 1 },
  calma: { name: "lento y grave", pitch: { cachorro: 0.95, adulto: 0.85 }, rate: 0.7, repeat: 2 }
};
var norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
function intentOf(text2, own = {}) {
  const t = norm(text2);
  if (!t) return null;
  const mine = INTENTS.find((i) => own[i.id] && norm(own[i.id]) && ` ${t} `.includes(` ${norm(own[i.id])} `));
  if (mine) return mine;
  if (/^(no|nunca)\s+\w+/.test(t) && !/^no (pasa nada|tengas miedo|te muevas|ladr)/.test(t)) return INTENTS.find((i) => i.id === "no");
  return INTENTS.find((i) => i.re.test(t)) || null;
}
function toDog(text2, profile = {}) {
  if (!norm(text2)) return null;
  const own = profile.cues || {}, hit = intentOf(text2, own), age = profile.age === "cachorro" ? "cachorro" : "adulto";
  if (!hit) {
    return {
      id: "tono",
      cue: String(text2).trim(),
      tone: "calma",
      toneName: "suave",
      pitch: age === "cachorro" ? 1.4 : 1.2,
      rate: 0.8,
      repeat: 1,
      body: "Dilo mirándolo con suavidad.",
      signal: null,
      literal: true,
      note: "Esta frase no tiene equivalente para un perro. Le llegará tu tono, no el significado."
    };
  }
  const tone = TONES[hit.tone];
  return {
    id: hit.id,
    cue: own[hit.id] || hit.cue,
    tone: hit.tone,
    toneName: tone.name,
    pitch: tone.pitch[age],
    rate: tone.rate,
    repeat: tone.repeat,
    body: hit.body,
    signal: hit.id,
    literal: false,
    note: hit.id === "amor" ? "Un perro no entiende «te quiero», pero sí el elogio con voz cariñosa." : null
  };
}

// src/body.js
var BASE = 12;
var TIP = 13;
var ELBOWS = [2, 8];
var SEE = 0.6;
var SEE_TIP = 0.7;
var SPAN = 3e3;
var TAIL = { alta: 0.2, baja: -0.35 };
function points(heat, n = 24, G2 = 28) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const o = k * G2 * G2;
    let b = 0;
    for (let i = 1; i < G2 * G2; i++) if (heat[o + i] > heat[o + b]) b = i;
    const cx = b % G2, cy = b / G2 | 0;
    let s = 0, x = 0, y = 0;
    for (let v = Math.max(0, cy - 2); v <= Math.min(G2 - 1, cy + 2); v++) for (let u = Math.max(0, cx - 2); u <= Math.min(G2 - 1, cx + 2); u++) {
      const w = heat[o + v * G2 + u];
      s += w;
      x += w * u;
      y += w * v;
    }
    out.push(s > 0 ? [(x / s + 0.5) / G2, (y / s + 0.5) / G2, heat[o + b]] : [0, 0, 0]);
  }
  return out;
}
function measure(kp, aspect = 1) {
  if (kp.length < 24) return null;
  const at = (i, t2) => kp[i][2] >= t2 ? { x: kp[i][0] * aspect, y: kp[i][1] } : null;
  const b = at(BASE, SEE), e = at(kp[ELBOWS[0]][2] >= kp[ELBOWS[1]][2] ? ELBOWS[0] : ELBOWS[1], SEE);
  if (!b || !e) return null;
  const L = Math.hypot(b.x - e.x, b.y - e.y);
  if (L < 0.08) return null;
  const t = at(TIP, SEE_TIP);
  return { L, x: (b.x + e.x) / 2, side: Math.abs(b.x - e.x) / L, tail: t ? (b.y - t.y) / L : null, tipx: t ? (t.x - b.x) / L : null };
}
var med = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s[s.length >> 1];
};
function turns(v, min) {
  let dir = 0, lo = v[0], hi = v[0], n = 0;
  for (const x of v) {
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
    if (dir >= 0 && hi - x > min) {
      if (dir > 0) n++;
      dir = -1;
      lo = hi = x;
    } else if (dir <= 0 && x - lo > min) {
      if (dir < 0) n++;
      dir = 1;
      lo = hi = x;
    }
  }
  return n;
}
var Body = class {
  constructor() {
    this.h = [];
  }
  push(t, kp, aspect, posture) {
    this.h = this.h.filter((x) => t - x.t < SPAN);
    this.h.push({ t, posture, m: measure(kp, aspect) });
    return this.read();
  }
  read() {
    const o = {}, ok = this.h.filter((x) => x.m);
    if (ok.length < 4 || ok.length < this.h.length * 0.4) return o;
    const up = ok.filter((x) => x.posture === "standing" && x.m.side > 0.6 && x.m.tail !== null).map((x) => x.m.tail);
    if (up.length >= 4) {
      const v = med(up), same = (f) => up.filter(f).length >= up.length * 0.7;
      if (v > TAIL.alta && same((x) => x > TAIL.alta)) o.cola = "alta";
      else if (v < TAIL.baja && same((x) => x < TAIL.baja)) o.cola = "baja";
    }
    const tip = ok.filter((x) => x.m.tail !== null && Math.hypot(x.m.tail, x.m.tipx) < 1.1);
    if (tip.length >= 7 && Math.max(turns(tip.map((x) => x.m.tipx), WAG), turns(tip.map((x) => x.m.tail), WAG)) >= 4) o.movimiento = "cola";
    if (ok[ok.length - 1].t - ok[0].t > 2e3 && turns(ok.map((x) => x.m.x), 0.4 * med(ok.map((x) => x.m.L))) >= 2) o.movimiento = "inquieto";
    return o;
  }
};
var WAG = 0.25;

// src/dsp.js
var SR = 16e3;
var N2 = 1024;
var HOP = 256;
var hann = Float32Array.from({ length: N2 }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N2));
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len;
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const tr = re[j] * c - im[j] * s, ti = re[j] * s + im[j] * c;
        re[j] = re[i] - tr;
        im[j] = im[i] - ti;
        re[i] += tr;
        im[i] += ti;
      }
    }
  }
}
function pitch(frame) {
  const M2 = 2 * N2, re = new Float64Array(M2), im = new Float64Array(M2);
  let mean = 0;
  for (let i = 0; i < N2; i++) mean += frame[i];
  mean /= N2;
  for (let i = 0; i < N2; i++) re[i] = frame[i] - mean;
  const sq = new Float64Array(N2 + 1);
  for (let i = 0; i < N2; i++) sq[i + 1] = sq[i] + re[i] * re[i];
  fft(re, im);
  for (let i = 0; i < M2; i++) {
    re[i] = re[i] * re[i] + im[i] * im[i];
    im[i] = 0;
  }
  fft(re, im);
  const lo = Math.floor(SR / 2400), hi = Math.floor(SR / 70);
  const nac = new Float64Array(hi + 2);
  let best = 0;
  for (let t = lo; t <= hi; t++) {
    nac[t] = re[t] / M2 / (Math.sqrt(sq[N2 - t] * (sq[N2] - sq[t])) + 1e-12);
    if (t > lo + 1 && nac[t] > best) best = nac[t];
  }
  for (let t = lo + 1; t < hi; t++) {
    if (nac[t] > 0.9 * best && nac[t] >= nac[t - 1] && nac[t] >= nac[t + 1]) return [SR / t, Math.min(1, nac[t])];
  }
  return [0, Math.max(0, best)];
}
var median = (a) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  return s[s.length >> 1];
};
function analyze(x) {
  const frames = [];
  for (let s = 0; s + N2 <= x.length; s += HOP) {
    let e = 0;
    for (let i = 0; i < N2; i++) e += x[s + i] * x[s + i];
    frames.push({ s, rms: Math.sqrt(e / N2) });
  }
  if (!frames.length) return null;
  const peak = Math.max(...frames.map((f) => f.rms));
  const floor = [...frames].sort((a, b) => a.rms - b.rms)[Math.floor(frames.length * 0.1)].rms;
  const gate = Math.max(8e-4, peak * 0.18, Math.min(floor * 2.2, peak * 0.5));
  const bursts = [];
  let cur = null;
  frames.forEach((f, i) => {
    if (f.rms > gate) {
      if (!cur) {
        cur = { a: i, b: i };
        bursts.push(cur);
      }
      cur.b = i;
    } else if (cur && i - cur.b > 3) cur = null;
  });
  const act = frames.filter((f) => f.rms > gate);
  const f0 = [], harm = [], cent = [], flat = [];
  const step = Math.max(1, Math.floor(act.length / 80));
  for (let k = 0; k < act.length; k += step) {
    const fr = x.subarray(act[k].s, act[k].s + N2);
    const [p, h] = pitch(fr);
    harm.push(h);
    if (h > 0.45 && p > 0) f0.push(p);
    const re = new Float64Array(N2), im = new Float64Array(N2);
    for (let i = 0; i < N2; i++) re[i] = fr[i] * hann[i];
    fft(re, im);
    let sum = 0, w = 0, lg = 0, c = 0;
    for (let i = 6; i < N2 / 2; i++) {
      const pw = re[i] * re[i] + im[i] * im[i] + 1e-12;
      sum += pw;
      w += pw * i;
      lg += Math.log(pw);
      c++;
    }
    cent.push(w / sum * (SR / N2));
    flat.push(Math.exp(lg / c) / (sum / c));
  }
  const fs = [...f0].sort((a, b) => a - b);
  const q = (p) => fs.length ? fs[Math.floor((fs.length - 1) * p)] : 0;
  const sec = HOP / SR;
  const lens = bursts.map((b) => (b.b - b.a + 1) * sec);
  const gaps = bursts.slice(1).map((b, i) => (b.a - bursts[i].b) * sec);
  return {
    dur: x.length / SR,
    active: act.length * sec,
    f0: q(0.5),
    f0lo: q(0.1),
    f0hi: q(0.9),
    harm: median(harm),
    voiced: f0.length / Math.max(1, harm.length),
    centroid: median(cent),
    flat: median(flat),
    bursts: bursts.length,
    burstLen: median(lens),
    maxBurst: Math.max(0, ...lens),
    gap: gaps.length ? median(gaps) : 0,
    rate: bursts.length / Math.max(0.5, x.length / SR),
    level: peak
  };
}

// src/ear.js
var ort = null;
var asset = null;
var useAssets = (fn) => {
  asset = fn;
};
async function runtime() {
  if (!ort) {
    const o = await import(asset("ia/ort.wasm.bundle.min.mjs"));
    o.env.wasm.numThreads = 1;
    o.env.wasm.wasmPaths = { wasm: new URL(asset("ia/ort-wasm-simd-threaded.wasm"), location.href).href };
    ort = o;
  }
  return ort;
}
async function load(n) {
  const o = await runtime();
  const r = await fetch(asset(`ia/${n}.bin`));
  if (!r.ok) throw new Error(`No se pudo descargar ia/${n}.bin (${r.status})`);
  return o.InferenceSession.create(new Uint8Array(await r.arrayBuffer()), { executionProviders: ["wasm"] });
}
var W = 15600;
var MAX_REC = 12;
var Ear = class {
  constructor({ onLevel, onEvent, onLive }) {
    Object.assign(this, { onLevel, onEvent, onLive });
    this.ring = new Float32Array(SR * 9);
    this.total = 0;
    this.muted = 0;
    this.reset();
  }
  reset() {
    this.ev = null;
    this.next = this.total + W / 2;
  }
  async load() {
    return this.net ||= load("oido").catch((e) => {
      this.net = null;
      throw e;
    });
  }
  async open() {
    if (this.stream) return true;
    const token = this.token = {};
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    if (this.token !== token) {
      stream.getTracks().forEach((t) => t.stop());
      return false;
    }
    this.stream = stream;
    this.ctx = new AudioContext({ sampleRate: SR });
    await this.ctx.audioWorklet.addModule(asset("ia/mic-worklet.js"));
    if (this.token !== token) return false;
    const n = new AudioWorkletNode(this.ctx, "tap", { numberOfOutputs: 0 });
    n.port.onmessage = (e) => this.push(e.data);
    this.ctx.createMediaStreamSource(this.stream).connect(n);
    await this.ctx.resume();
    return true;
  }
  async start() {
    await this.load();
    if (await this.open()) {
      this.reset();
      this.on = true;
    }
  }
  stop() {
    this.on = false;
    this.reset();
    if (!this.rec) this.close();
  }
  close() {
    this.token = null;
    this.on = false;
    this.rec = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close();
    this.stream = this.ctx = null;
    this.reset();
  }
  /** Graba a la persona. Mientras tanto no se interpreta al perro. */
  async recStart(onFull) {
    if (await this.open()) {
      this.rec = [];
      this.full = onFull;
      this.ev = null;
    }
  }
  recStop() {
    const r = this.rec || [];
    this.rec = null;
    if (!this.on) this.close();
    else this.mute(false);
    const o = new Float32Array(r.reduce((a, c) => a + c.length, 0));
    let i = 0;
    for (const c of r) {
      o.set(c, i);
      i += c.length;
    }
    return o;
  }
  mute(v) {
    if (v) {
      this.muted = Infinity;
      this.ev = null;
    } else this.muted = this.total + SR * 0.4;
  }
  last(from, to) {
    const o = new Float32Array(to - from), L = this.ring.length;
    for (let i = 0; i < o.length; i++) o[i] = from + i < 0 ? 0 : this.ring[(from + i) % L];
    return o;
  }
  push(c) {
    const L = this.ring.length;
    let e = 0;
    for (let i = 0; i < c.length; i++) {
      this.ring[(this.total + i) % L] = c[i];
      e += c[i] * c[i];
    }
    this.total += c.length;
    this.onLevel?.(Math.sqrt(e / c.length));
    if (this.rec) {
      this.rec.push(c);
      if (this.rec.length * c.length >= SR * MAX_REC) {
        const f = this.full;
        this.full = null;
        f?.();
      }
      return;
    }
    if (!this.on) return;
    if (this.total >= this.next && !this.busy && this.total > this.muted) {
      this.next = this.total + W / 2;
      this.busy = true;
      this.tick().catch((x) => console.error(x)).finally(() => {
        this.busy = false;
      });
    }
  }
  async infer(x) {
    let pk = 0;
    for (const v of x) pk = Math.max(pk, Math.abs(v));
    if (pk < 4e-3) return null;
    const g = Math.min(4, 0.5 / pk), y = x.map((v) => v * g);
    const r = await (await this.load()).run({ wave: new ort.Tensor("float32", y, [1, W]) });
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
      this.ev.s.push(r.s);
      this.ev.e.push(r.e);
      this.ev.to = end;
      this.ev.miss = 0;
    } else if (this.ev) this.ev.miss = (this.ev.miss || 0) + 1;
    if (this.ev && (this.ev.miss >= 1 || end - this.ev.from > SR * 6)) {
      const v = this.ev;
      this.ev = null;
      this.finish(v);
    }
  }
  finish(v) {
    const f = analyze(this.last(v.from, v.to));
    if (!f) return;
    const avg = (L) => Float32Array.from(L[0], (_, i) => L.reduce((a, r) => a + r[i], 0) / L.length);
    const s = Float32Array.from(v.s[0], (_, i) => Math.max(...v.s.map((r) => r[i])));
    this.onEvent({ type: soundType(s, f), feats: f, emb: avg(v.e), score: dogScore(s) });
  }
};
var CLS = ["lying", "sitting", "standing", null];
var S2 = 224;
var Eye = class {
  async load() {
    return this.net ||= load("postura").catch((e) => {
      this.net = null;
      throw e;
    });
  }
  async look(src) {
    const c = this.c ||= Object.assign(document.createElement("canvas"), { width: S2, height: S2 });
    const g = this.g ||= c.getContext("2d", { willReadFrequently: true });
    g.drawImage(src, 0, 0, S2, S2);
    const d = g.getImageData(0, 0, S2, S2).data, x = this.x ||= new Float32Array(3 * S2 * S2), P = S2 * S2;
    const mu = [0.485, 0.456, 0.406], sd = [0.229, 0.224, 0.225];
    for (let i = 0; i < P; i++) for (let k = 0; k < 3; k++) x[k * P + i] = (d[i * 4 + k] / 255 - mu[k]) / sd[k];
    const r = await (await this.load()).run({ pixel_values: new ort.Tensor("float32", x, [1, 3, S2, S2]) });
    const p = [...r.posture.data], b = p.indexOf(Math.max(...p)), dog = r.dog.data[0];
    return { dog, posture: dog > 0.3 && p[b] > 0.7 ? CLS[b] : null, p: p[b], kp: points(r.heat.data) };
  }
};

// src/voice.js
var PHRASES = INTENTS.flatMap((i) => i.heard);
var lev = (a, b) => {
  let d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(d[j] + 1, n[j - 1] + 1, d[j - 1] + (a[i - 1] !== b[j - 1]));
    d = n;
  }
  return d[b.length];
};
var like = (a, b) => {
  const x = norm(a).replace(/ /g, ""), y = norm(b).replace(/ /g, "");
  return x || y ? 1 - lev(x, y) / Math.max(x.length, y.length) : 0;
};
function decide(free, cmd) {
  const f = free.text.trim(), c = cmd.text.replace(/\[unk\]/g, " ").replace(/\s+/g, " ").trim(), i = c && !cmd.text.includes("[unk]") ? intentOf(c) : null;
  if (f && intentOf(f)) return { text: f, sure: true };
  if (i && cmd.conf >= 0.6 && like(f, c) >= 0.5) return { text: c, sure: true };
  if (i && cmd.conf >= 0.8) return { text: f || c, sure: false, maybe: c };
  return { text: f, sure: !!f && free.conf > 0.5 };
}
var MODEL = { url: "https://raw.githubusercontent.com/bvaldes-arch/Sulaki-traductor-canino/b6e6def2777e3d8e6b7fbd7efa49d19bebc28cd8/assets/ia/voz-es.bin", sha: "cdb0231816a9592087b7790a36cc1c121cb08d95cf04c723ed327cb7d5b2b36f" };
var BOX = "sulaki-dictado";
async function getModel(local, { get = fetch, box = globalThis.caches, model = MODEL } = {}) {
  const good = async (r) => {
    if (!r?.ok) return null;
    const b2 = await r.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", b2))].map((x) => x.toString(16).padStart(2, "0")).join("");
    return h === model.sha ? b2 : null;
  };
  let b = await good(await get(local).catch(() => null));
  if (b) return b;
  const store = await box?.open(BOX).catch(() => null);
  b = await good(await store?.match(model.url).catch(() => null));
  if (b) return b;
  b = await good(await get(model.url, { credentials: "omit", referrerPolicy: "no-referrer" }));
  if (!b) throw new Error("Modelo de dictado no disponible o alterado");
  await store?.put(model.url, new Response(b.slice(0))).catch(() => {
  });
  return b;
}
var Voice = class {
  constructor(asset2) {
    this.asset = asset2;
    this.n = 0;
    this.wait = null;
  }
  load() {
    return this.ready ||= this.open().catch((e) => {
      this.ready = null;
      this.close();
      throw e;
    });
  }
  async open() {
    const abs = (p) => new URL(this.asset(p), location.href).href;
    try {
      this.w = new Worker(abs("ia/voz-worker.js"));
    } catch {
      const r2 = await fetch(abs("ia/voz-worker.js"));
      if (!r2.ok) throw new Error(`voz-worker ${r2.status}`);
      const u2 = URL.createObjectURL(new Blob([await r2.text()], { type: "text/javascript" }));
      this.w = new Worker(u2);
      URL.revokeObjectURL(u2);
    }
    this.w.onmessage = (e) => {
      if (e.data) this.wait?.ok(e.data);
    };
    this.w.onerror = (e) => this.wait?.fail(new Error(e.message || "voz-worker"));
    this.w.postMessage({ action: "set", key: "logLevel", value: -2 });
    const w = this.w, u = URL.createObjectURL(new Blob([await getModel(abs("ia/voz-es.bin"))]));
    if (this.w !== w || !w) {
      URL.revokeObjectURL(u);
      throw new Error("cerrado");
    }
    let r;
    try {
      r = await this.ask({ action: "load", modelUrl: u }, (m) => m.event === "load" || m.event === "error", 18e4);
    } finally {
      URL.revokeObjectURL(u);
    }
    if (!r.result) throw new Error(r.error || "No se pudo cargar el modelo de voz");
  }
  /** Envía un mensaje y espera la respuesta que cumpla `until`; el motor contesta en orden. */
  ask(msg, until2, ms = 3e4) {
    return new Promise((ok, fail) => {
      const end = (f) => (v) => {
        clearTimeout(t);
        this.wait = null;
        f(v);
      }, t = setTimeout(() => end(fail)(new Error("El motor de voz no respondió")), ms);
      this.wait = { ok: (m) => {
        if (m.event === "error" && !until2(m)) end(fail)(new Error(m.error));
        else if (until2(m)) end(ok)(m);
      }, fail: end(fail) };
      this.w.postMessage(msg);
    });
  }
  async pass(audio, grammar) {
    const id2 = `r${++this.n}`, words = [], add = (m) => {
      for (const x of m.result?.result || []) words.push(x);
    };
    this.w.postMessage({ action: "create", recognizerId: id2, sampleRate: 16e3, grammar });
    this.w.postMessage({ action: "set", recognizerId: id2, key: "words", value: true });
    for (let i = 0; i < audio.length; i += 8e3) add(await this.ask({ action: "audioChunk", recognizerId: id2, sampleRate: 16e3, data: audio.slice(i, i + 8e3) }, (m) => m.recognizerId === id2 && m.event !== "error"));
    add(await this.ask({ action: "remove", recognizerId: id2 }, (m) => m.recognizerId === id2 && m.event !== "error"));
    return { text: words.map((x) => x.word).join(" "), conf: words.length ? Math.min(...words.map((x) => x.conf)) : 0 };
  }
  /** Audio mono a 16 kHz → { text, sure, maybe }. */
  transcribe(audio, own = []) {
    const run = async () => {
      await this.load();
      this.used = true;
      const x = new Float32Array(audio.length + 12800);
      for (let i = 0; i < audio.length; i++) x[i + 4800] = audio[i] * 32767;
      return decide(await this.pass(x), await this.pass(x, JSON.stringify([.../* @__PURE__ */ new Set([...PHRASES, ...own.map((o) => o.toLowerCase())]), "[unk]"])));
    };
    return this.chain = (this.chain || Promise.resolve()).catch(() => {
    }).then(run);
  }
  close() {
    this.w?.terminate();
    this.w = null;
    this.ready = null;
    this.wait?.fail(new Error("cerrado"));
  }
};

// src/platform.js
var N3 = globalThis.KimosNative;
var wait = {};
var id = 0;
globalThis.kimosTts = (i) => {
  wait[i]?.();
  delete wait[i];
};
function speak(text2, { pitch: pitch2 = 1, rate = 1 } = {}) {
  return new Promise((ok) => {
    const max = setTimeout(done, 3e3 + text2.length * 130 / rate);
    function done() {
      clearTimeout(max);
      ok();
    }
    if (N3) {
      const i = String(++id);
      wait[i] = done;
      N3.speak(text2, pitch2, rate, i);
      return;
    }
    if (!globalThis.speechSynthesis) return done();
    const u = new SpeechSynthesisUtterance(text2);
    const es = speechSynthesis.getVoices().filter((x) => x.lang.startsWith("es")), v = es.find((x) => x.localService) || es[0];
    if (v) u.voice = v;
    u.lang = v?.lang || "es-ES";
    u.pitch = pitch2;
    u.rate = rate;
    u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}
var hush = () => {
  if (N3) N3.hush();
  else globalThis.speechSynthesis?.cancel();
};

// src/sounds.js
var SIGNALS = {
  ven: [[1400, 2400, 0.13, 0.07], [1400, 2400, 0.13, 0.07], [1400, 2400, 0.13, 0.07], [1400, 2800, 0.16, 0]],
  jugar: [[1800, 2600, 0.09, 0.06], [2600, 1800, 0.09, 0.06], [1800, 2600, 0.09, 0.06], [2600, 1800, 0.09, 0.06], [1800, 3e3, 0.12, 0]],
  paseo: [[1300, 1900, 0.12, 0.08], [1700, 2500, 0.12, 0.08], [2100, 3100, 0.14, 0]],
  comida: [[2200, 2200, 0.08, 0.06], [2200, 2200, 0.08, 0.16], [2200, 2200, 0.08, 0.06], [2200, 2800, 0.12, 0]],
  hola: [[1500, 2300, 0.15, 0.1], [1500, 2300, 0.15, 0]],
  bien: [[2400, 3200, 0.07, 0.05], [2400, 3200, 0.07, 0]],
  sit: [[1900, 1500, 0.45, 0]],
  tumba: [[1900, 1100, 0.8, 0]],
  quieto: [[1600, 1600, 0.9, 0]],
  calma: [[1200, 1e3, 0.8, 0.3], [1100, 900, 1, 0]],
  suelta: [[2200, 1400, 0.3, 0.12], [1600, 1600, 0.35, 0]],
  fuera: [[2e3, 1200, 0.3, 0.12], [2e3, 1200, 0.3, 0]],
  no: [[1300, 1300, 0.35, 0]],
  vuelvo: [[1500, 1200, 0.5, 0.15], [1200, 1500, 0.5, 0]],
  amor: [[1300, 1600, 0.6, 0.15], [1600, 1300, 0.7, 0]]
};
var ctx;
var ac = async () => {
  ctx ||= new AudioContext();
  if (ctx.state !== "running") await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 800))]);
  return ctx;
};
var until = (c, t) => new Promise((r) => setTimeout(r, Math.max(0, t - c.currentTime) * 1e3 + 60));
function env(c, t, a, d, v) {
  const g = c.createGain();
  g.gain.setValueAtTime(1e-4, t);
  g.gain.exponentialRampToValueAtTime(v, t + a);
  g.gain.setValueAtTime(v, t + d - 0.03);
  g.gain.exponentialRampToValueAtTime(1e-4, t + d);
  g.connect(c.destination);
  return g;
}
async function whistle(id2) {
  const notes = SIGNALS[id2];
  if (!notes) return;
  const c = await ac();
  let t = c.currentTime + 0.05;
  for (const [a, b, d, gap] of notes) {
    const o = c.createOscillator();
    o.frequency.setValueAtTime(a, t);
    o.frequency.exponentialRampToValueAtTime(b, t + d);
    o.connect(env(c, t, 0.015, d, 0.3));
    o.start(t);
    o.stop(t + d + 0.02);
    t += d + gap;
  }
  await until(c, t);
}
async function pant() {
  const c = await ac();
  let t = c.currentTime + 0.05;
  const b = c.createBuffer(1, c.sampleRate * 0.16, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (let i = 0; i < 6; i++) {
    const s = c.createBufferSource(), f = c.createBiquadFilter();
    s.buffer = b;
    f.type = "bandpass";
    f.frequency.value = i % 2 ? 1500 : 2300;
    f.Q.value = 1.1;
    s.connect(f).connect(env(c, t, 0.03, 0.15, 0.5));
    s.start(t);
    t += 0.21;
  }
  await until(c, t);
}
function trim(x, sr = 16e3) {
  const w = sr / 50, e = [];
  for (let i = 0; i + w <= x.length; i += w) {
    let s = 0;
    for (let j = 0; j < w; j++) s += x[i + j] ** 2;
    e.push(Math.sqrt(s / w));
  }
  const top = Math.max(0, ...e);
  if (top < 4e-3) return null;
  const on = e.map((v) => v > top * 0.08), a = Math.max(0, on.indexOf(true) - 3) * w, b = Math.min(e.length, on.lastIndexOf(true) + 6) * w, y = x.slice(a, b);
  let pk = 0;
  for (const v of y) pk = Math.max(pk, Math.abs(v));
  return y.map((v) => v * 0.85 / pk);
}
async function playback(x, sr = 16e3) {
  const c = await ac(), b = c.createBuffer(1, x.length, sr);
  b.copyToChannel(x, 0);
  const s = c.createBufferSource();
  s.buffer = b;
  s.connect(c.destination);
  s.start();
  await until(c, c.currentTime + x.length / sr);
}
var close = () => {
  ctx?.close();
  ctx = null;
};

// src/ciencia.js
var REVIEWED = "2026-12-23";
var GRADE = { alta: "Bien respaldado", media: "Respaldo parcial", baja: "Indicio" };
var EVIDENCE = [
  ["Un programa que solo oye el ladrido acierta la situación el 43 % de las veces, con seis opciones.", "Solo con sonido, la confianza nunca pasa de «baja».", "alta", "Molnár et al. 2008", "10.1007/s10071-007-0129-9"],
  ["Las personas reconocen la situación de un ladrido mejor que por azar; influyen el tono y la pausa entre ladridos.", "Usa el tono y el ritmo, y resta peso a la aspereza.", "alta", "Pongrácz et al. 2005", "10.1037/0735-7036.119.2.136"],
  ["Los gruñidos cortos suenan a juego; los de amenaza y juego se confunden a menudo.", "Un gruñido de juego necesita más señales. En la duda, gana «pide distancia».", "media", "Faragó et al. 2017", "10.1098/rsos.170134"],
  ["Cuanto más grande el perro, más graves sus gemidos.", "Compara el tono con el esperable para su tamaño. El ajuste es aproximado.", "media", "Sibiryakova et al. 2021", "10.1093/cz/zoaa042"],
  ["La gente juzga la escena más que al perro.", "Muestra siempre en qué se basa cada lectura y la segunda opción.", "media", "Molinaro y Wynne 2025", "10.1080/08927936.2025.2469400"],
  ["La reverencia sirve para retomar el juego tras una pausa.", "Si la marcas, pesa mucho hacia «ganas de jugar». La cámara aún no la reconoce de forma fiable.", "media", "Byosiere et al. 2016", "10.1016/j.beproc.2016.02.007"],
  ["Con la cola corta, los demás perros dejan de distinguir si se mueve o no.", "Si tu perro tiene la cola corta, no la usa para interpretar.", "media", "Leaver y Reimchen 2008", "10.1163/156853908783402894"],
  ["La raza explica cerca del 9 % de la conducta de cada perro.", "La raza ajusta cómo se leen las señales, nunca el carácter. Se aprende de cada perro.", "alta", "Morrill et al. 2022", "10.1126/science.abk0639"],
  ["Los perros siguen el habla más despacio que nosotros.", "Dice las palabras más lento de lo normal.", "media", "Déaux et al. 2024", "10.1371/journal.pbio.3002789"],
  ["Su cerebro se apoya más en las consonantes que en las vocales para separar palabras, como el nuestro.", "Te pide palabras cortas y siempre iguales, que no suenen parecido entre sí.", "media", "Morvai et al. 2026", "10.1126/science.adw7709"],
  ["Los cachorros reaccionan mucho a la voz aguda; los adultos prefieren tono y palabras conocidas juntos.", "Sube más el tono con cachorros y usa sus palabras.", "alta", "Ben-Aderet et al. 2017; Benjamin y Slocombe 2018", "10.1007/s10071-018-1172-4"],
  ["Las notas cortas repetidas activan al perro; las largas y continuas lo frenan.", "Los silbos de «ven» o «a jugar» son cortos y suben; los de «quieto» y «calma», largos.", "media", "McConnell 1990", "10.1016/s0003-3472(05)80954-6"],
  ["Perros entrenados responden a palabras grabadas en botones, aunque no vean a su dueño.", "Puede decir por ti las palabras que tu perro ya conoce.", "media", "Bastos et al. 2024", "10.1371/journal.pone.0307189"]
];

// src/model.js
var MAX_SAMPLES = 120;
var empty = () => ({ schema: 1, dog: { name: "", age: "adulto", breed: "", ...NEUTRAL, cues: {}, updatedAt: 0 }, samples: [], clearedAt: 0 });
var pack = (v) => {
  const m = Math.max(1e-6, ...v), b = new Uint8Array(v.length);
  v.forEach((x, i) => {
    b[i] = Math.max(0, Math.round(x / m * 255));
  });
  return btoa(String.fromCharCode(...b));
};
var unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
var text = (v, n) => String(v ?? "").trim().slice(0, n);
function cleanDog(d = {}, base = empty().dog) {
  const cues = {};
  const src = d.cues && typeof d.cues === "object" ? d.cues : base.cues;
  for (const i of INTENTS) {
    const c = text(src[i.id], 30);
    if (c) cues[i.id] = c;
  }
  const breed = d.breed === void 0 ? base.breed : Object.hasOwn(BREEDS, d.breed) ? d.breed : "";
  const from = breed && breed !== base.breed ? BREEDS[breed] : base, body = {};
  for (const k in MORPH) body[k] = typeof d[k] === "string" && Object.hasOwn(MORPH[k], d[k]) ? d[k] : from[k];
  return { ...body, breed, name: d.name === void 0 ? base.name : text(d.name, 24), age: ["adulto", "cachorro"].includes(d.age) ? d.age : base.age, cues, updatedAt: Number(d.updatedAt) || 0 };
}
function clean(raw) {
  const m = empty();
  if (!raw || typeof raw !== "object") return m;
  m.dog = cleanDog(raw.dog || {});
  m.clearedAt = Number(raw.clearedAt) || 0;
  if (Array.isArray(raw.samples)) {
    m.samples = raw.samples.filter((s) => s && typeof s.id === "string" && s.id.length < 40 && Object.hasOwn(STATES, s.state) && (s.type === null || Object.hasOwn(SOUNDS, s.type)) && Number(s.t) > m.clearedAt).map((s) => ({ id: s.id, state: s.state, type: s.type, t: Number(s.t), emb: typeof s.emb === "string" && s.emb.length < 2e3 ? s.emb : null, ...Object.hasOwn(STATES, s.pred) ? { pred: s.pred } : {} }));
  }
  return m;
}
function merge(a, b) {
  const clearedAt = Math.max(a.clearedAt, b.clearedAt), by = /* @__PURE__ */ new Map();
  for (const s of [...a.samples, ...b.samples]) if (s.t > clearedAt) by.set(s.id, s);
  return { schema: 1, dog: b.dog.updatedAt > a.dog.updatedAt ? b.dog : a.dog, clearedAt, samples: [...by.values()].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1)).slice(-MAX_SAMPLES) };
}
function accuracy(samples) {
  const l = samples.filter((s) => s.pred).slice(-30), hits = l.filter((s) => s.pred === s.state).length;
  return { n: l.length, hits, rate: l.length ? hits / l.length : 0, cap: l.length >= 8 && hits / l.length < 0.5 ? "baja" : null };
}
var sign = (m) => JSON.stringify([m.dog, m.clearedAt, m.samples.map((s) => s.id)]);

// src/index.js
var APP_VERSION = "1.0.1";
var LEVEL = { baja: [1, "Confianza baja"], media: [2, "Confianza media"], alta: [3, "Confianza alta"] };
var LOOK_GAP = 15e3;
var newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
function mount(shell) {
  const React = globalThis.React;
  const h = React.createElement;
  useAssets((p) => shell.assetUrl(p));
  let model = empty();
  let ui = { tab: "hablar", on: false, busy: false, status: "Toca «Escuchar» y deja el equipo cerca del perro.", heard: false, read: null, asking: "no", cue: null, log: [], ctx: "", gest: {}, seen: {}, cam: false, camText: "", rec: "", guess: null, err: "", loaded: false };
  let cfg = { voice: true, sounds: true };
  let ctxAt = 0, gestAt = 0, readAt = 0, alive = true, cam = null, video = null, lastRec = null, warned = false;
  const voice = new Voice((p) => shell.assetUrl(p));
  const subs = /* @__PURE__ */ new Set();
  const emit = () => subs.forEach((f) => f((n) => n + 1));
  const set = (p) => {
    if (!alive) return;
    ui = { ...ui, ...p };
    emit();
  };
  const dogName = () => model.dog.name || "tu perro";
  const log = (who, text2) => set({ log: [...ui.log, { id: newId(), who, text: text2 }].slice(-12) });
  let timer = null, chain = Promise.resolve();
  const canSave = !!(shell.app && shell.app.instanceId) && !!shell.saveData;
  const sync = (write) => chain = chain.then(async () => {
    if (!canSave) return;
    try {
      const raw = await shell.loadData();
      const before = sign(model);
      model = merge(model, clean(raw));
      if (write) await shell.saveData({ ...raw && typeof raw === "object" ? raw : {}, ...model });
      warned = false;
      if (sign(model) !== before || !ui.loaded) {
        title();
        set({ loaded: true });
      }
    } catch (e) {
      console.error("[sulaki]", e);
      if (write && !warned) {
        warned = true;
        shell.notify({ level: "error", text: "No se pudo guardar. Lo reintentaremos con el próximo cambio." });
      }
      if (!ui.loaded) set({ loaded: true });
    }
  });
  const commit = (next) => {
    model = next;
    title();
    emit();
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      sync(true);
    }, 700);
  };
  const title = () => shell.window?.setTitle?.(model.dog.name ? `Sulaki: ${model.dog.name}` : "Sulaki Traductor Canino");
  sync(false);
  const poll = setInterval(() => {
    if (document.visibilityState !== "hidden" && !timer) sync(false);
  }, 3e4);
  let queue = Promise.resolve();
  const aloud = (fn) => queue = queue.then(async () => {
    if (!alive) return;
    ear.mute(true);
    try {
      await fn();
    } catch (e) {
      console.error("[sulaki]", e);
    } finally {
      ear.mute(false);
    }
  });
  const gestures = () => ({ ...ui.seen, ...ui.gest });
  function show(ev) {
    if (Date.now() - gestAt > 9e4) ui.gest = {};
    if (Date.now() - ctxAt > 6e5) ui.ctx = "";
    const samples = model.samples.map((s2) => ({ ...s2, emb: s2.emb ? unpack(s2.emb) : null }));
    const r = interpret({ type: ev?.type, feats: ev?.feats, emb: ev?.emb, context: ui.ctx, gestures: gestures(), samples, dog: model.dog, cap: accuracy(model.samples).cap });
    if (!r) return null;
    const s = STATES[r.state], say = s.say[Math.floor(Math.random() * s.say.length)];
    readAt = Date.now();
    set({ read: { ...r, say, type: ev?.type || null, emb: ev?.emb || null }, asking: "si", tab: ui.tab === "gestos" ? "hablar" : ui.tab });
    log("perro", say);
    if (cfg.voice) aloud(() => speak(`${r.level === "baja" ? "Creo que dice: " : ""}${say}${s.care ? " " + s.tip : ""}`));
    return ui.read;
  }
  function confirmAs(state) {
    const r = ui.read;
    if (!r || ui.asking === "hecho") return;
    commit(merge({ ...model, samples: [...model.samples, { id: newId(), state, pred: r.state, type: r.type, t: Date.now(), emb: r.emb ? pack(Array.from(r.emb)) : null }] }, empty()));
    set({ asking: "hecho" });
  }
  const levels = new Float32Array(60);
  let canvas = null;
  function draw() {
    if (!canvas || !canvas.clientWidth) return;
    const d = globalThis.devicePixelRatio || 1, w = canvas.width = canvas.clientWidth * d, H = canvas.height = 48 * d, g = canvas.getContext("2d"), s = w / 60;
    g.fillStyle = getComputedStyle(canvas).color;
    levels.forEach((v, i) => {
      const y = Math.max(3 * d, Math.min(1, Math.sqrt(v) * 1.8) * H);
      g.fillRect(i * s + s * 0.2, (H - y) / 2, s * 0.6, y);
    });
  }
  const ear = new Ear({
    onLevel: (v) => {
      levels.copyWithin(0, 1);
      levels[59] = v;
      draw();
    },
    onLive: (d) => {
      if (d > 0.3 !== ui.heard) set({ heard: d > 0.3, status: d > 0.3 ? `Se oye a ${dogName()}…` : "Escuchando…" });
    },
    onEvent: show
  });
  const micError = (e) => e.name === "NotAllowedError" ? "Sin permiso para usar el micrófono. Actívalo en los ajustes del equipo o del navegador." : e.name === "NotFoundError" ? "No se encontró ningún micrófono." : !navigator.mediaDevices ? "El micrófono necesita una conexión segura (HTTPS)." : "No se pudo iniciar la escucha. Vuelve a intentarlo.";
  async function setListening(on) {
    if (ui.busy) return;
    set({ busy: true });
    try {
      if (on) {
        set({ status: "Preparando el oído…" });
        await ear.start();
        if (!alive) return ear.stop();
        set({ status: "Escuchando…" });
      } else {
        ear.stop();
        levels.fill(0);
        draw();
        set({ status: "Escucha en pausa.", heard: false });
      }
    } catch (e) {
      console.error("[sulaki]", e);
      ear.stop();
      set({ status: micError(e) });
    }
    set({ busy: false, on: !!ear.on });
  }
  const onHide = () => {
    if (document.hidden) {
      if (ui.rec === "on" || ui.rec === "abre") cancelRec();
      if (ear.on) setListening(false);
      stopCam();
    }
  };
  document.addEventListener("visibilitychange", onHide);
  const eye = new Eye();
  function stopCam() {
    if (cam) {
      cam.getTracks().forEach((t) => t.stop());
      cam = null;
    }
    if (video) {
      video.srcObject = null;
      video.remove();
      video = null;
    }
    if (alive && (ui.cam || Object.keys(ui.seen).length)) set({ cam: false, camText: "", seen: {} });
  }
  const setGest = (g) => {
    gestAt = Date.now();
    set({ gest: g });
  };
  const names = (g) => Object.entries(g).map(([p, v]) => (p === "cola" ? "cola " : "") + GESTURES[p].o[v][0].toLowerCase()).join(", ");
  async function startCam() {
    if (ui.cam || ui.camText === "Abriendo la cámara…") return;
    set({ camText: "Abriendo la cámara…" });
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (!alive) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      cam = s;
      video = Object.assign(document.createElement("video"), { playsInline: true, muted: true, className: "tc-video", srcObject: s });
      set({ cam: true, camText: "Apunta a todo el cuerpo del perro, de lado." });
      await video.play();
      const body = new Body();
      let prev = null;
      while (cam === s) {
        const t = performance.now();
        if (video.paused) await video.play().catch(() => {
        });
        if (cam !== s) break;
        if (video.videoWidth) {
          const r = await eye.look(video);
          if (cam !== s) break;
          const seen = r.dog > 0.3 ? body.push(t, r.kp, video.videoWidth / video.videoHeight, r.posture) : body.push(t, [], 1, null);
          if (r.posture && r.posture === prev) seen.postura = r.posture;
          prev = r.posture;
          const text2 = r.dog <= 0.3 ? "Apunta a todo el cuerpo del perro, de lado." : Object.keys(seen).length ? `Veo: ${names(seen)}.` : "Veo un perro. Encuadra todo su cuerpo, de lado.";
          if (text2 !== ui.camText || JSON.stringify(seen) !== JSON.stringify(ui.seen)) {
            const news = ["cola", "movimiento"].some((k) => seen[k] && seen[k] !== ui.seen[k]);
            set({ seen, camText: text2 });
            if (news && !ui.rec && Date.now() - readAt > LOOK_GAP) show(null);
          }
        }
        await new Promise((k) => setTimeout(k, Math.max(20, 110 - (performance.now() - t))));
      }
    } catch (e) {
      console.error("[sulaki]", e);
      stopCam();
      set({ cam: false, camText: e.name === "NotAllowedError" ? "Sin permiso para usar la cámara. Marca los gestos a mano." : "La cámara no está disponible. Marca los gestos a mano." });
    }
  }
  function tell(text2, rec = null, picked = false) {
    const msg = String(text2 ?? "").trim().slice(0, 200), r = toDog(msg, model.dog);
    if (!r) return null;
    lastRec = rec;
    set({ cue: { ...r, own: !!rec, heard: rec && !picked ? msg : "" }, err: "", guess: null });
    log("humano", msg);
    play(r, rec && r.literal ? rec : null);
    return r;
  }
  function play(r, own = null) {
    aloud(async () => {
      if (r.signal && cfg.sounds) {
        await whistle(r.signal);
        if (r.signal === "jugar") await pant();
      }
      if (own) return playback(own);
      const who = model.dog.name && !r.literal ? `${model.dog.name}, ` : "";
      for (let i = 0; i < r.repeat && alive; i++) await speak(i ? r.cue : who + r.cue, r);
    });
  }
  let recId = 0;
  function cancelRec() {
    recId++;
    ear.recStop();
    set({ rec: "" });
  }
  async function record() {
    if (ui.rec === "on") return finishRec();
    if (ui.rec) return;
    hush();
    const id2 = ++recId;
    set({ rec: "abre", err: "", guess: null });
    try {
      await ear.recStart(finishRec);
      if (id2 !== recId || !ear.rec) return;
      set({ rec: "on" });
    } catch (e) {
      console.error("[sulaki]", e);
      ear.close();
      set({ rec: "", on: false, err: micError(e) });
    }
  }
  async function finishRec() {
    if (ui.rec !== "on") return;
    const id2 = recId, audio = trim(ear.recStop());
    if (!audio) return set({ rec: "", err: "No se oyó tu voz. Acerca el teléfono y vuelve a grabar." });
    set({ rec: "traduce" });
    try {
      const r = await voice.transcribe(audio, Object.values(model.dog.cues));
      if (!alive || id2 !== recId) return;
      if (!r.text) set({ err: "No se entendió el audio. Graba otra vez o escríbelo." });
      else if (r.sure) tell(r.text, audio);
      else {
        lastRec = audio;
        set({ guess: r });
      }
    } catch (e) {
      console.error("[sulaki]", e);
      if (alive && id2 === recId) {
        lastRec = audio;
        set({ guess: { pick: true } });
      }
    }
    if (alive && id2 === recId) set({ rec: "" });
  }
  const offs = [];
  const applyCfg = (c) => {
    cfg = { voice: c?.voice !== false, sounds: c?.sounds !== false };
    if (!cfg.voice) hush();
    emit();
  };
  if (shell.config?.get) {
    Promise.resolve(shell.config.get()).then((c) => alive && applyCfg(c)).catch((e) => console.error(e));
    offs.push(shell.config.onChange?.(applyCfg));
  }
  if (shell.documents) {
    offs.push(shell.documents.onSerialize?.(() => ({ model })));
    offs.push(shell.documents.onLoad?.((d) => {
      const m = clean(d?.model || d);
      m.dog.updatedAt = Date.now();
      commit(m);
    }));
  }
  if (shell.agent?.register) {
    const ctxIds = Object.keys(CONTEXTS), parts = Object.fromEntries(Object.entries(GESTURES).map(([k, g]) => [k, { type: "string", enum: Object.keys(g.o) }]));
    offs.push(shell.agent.register({
      label: "Sulaki Traductor Canino",
      description: "Interpreta el estado probable de un perro a partir de gestos y situación, y convierte frases humanas en señales que el perro puede entender. No diagnostica.",
      tools: [
        { name: "INTERPRET_DOG", description: "Interpreta al perro según la situación y los gestos observados. Devuelve estado, confianza y motivos.", inputSchema: { type: "object", properties: { context: { type: "string", enum: ctxIds }, gestures: { type: "object", properties: parts } } } },
        { name: "SAY_TO_DOG", description: "Convierte una frase humana en una señal y la dice en voz alta en este equipo.", inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] } },
        { name: "SET_DOG_PROFILE", description: "Cambia nombre, edad, raza, cuerpo o las palabras que el perro ya conoce.", inputSchema: { type: "object", properties: { name: { type: "string" }, age: { type: "string", enum: ["adulto", "cachorro"] }, breed: { type: "string", enum: Object.keys(BREEDS) }, ...Object.fromEntries(Object.entries(MORPH).map(([k, v]) => [k, { type: "string", enum: Object.keys(v) }])), cues: { type: "object", properties: Object.fromEntries(INTENTS.map((i) => [i.id, { type: "string" }])) } } } }
      ],
      getSnapshot: () => ({ version: APP_VERSION, dog: model.dog, confirmedReadings: model.samples.length, measuredAccuracy: accuracy(model.samples), scienceReviewed: REVIEWED, listening: ui.on, watching: ui.cam, context: ui.ctx || null, gestures: gestures(), lastReading: ui.read ? { state: ui.read.state, name: STATES[ui.read.state].name, confidence: ui.read.level, why: ui.read.why, tip: STATES[ui.read.state].tip } : null, contexts: Object.fromEntries(ctxIds.map((k) => [k, CONTEXTS[k].label])) }),
      dispatchAction: async ({ type, payload }) => {
        const p = payload && typeof payload === "object" ? payload : {};
        if (type === "INTERPRET_DOG") {
          if (p.context && !Object.hasOwn(CONTEXTS, p.context)) return { success: false, error: `Situación desconocida: ${p.context}` };
          const g = Object.fromEntries(Object.entries(p.gestures || {}).filter(([k, v]) => Object.hasOwn(GESTURES, k) && Object.hasOwn(GESTURES[k].o, v)));
          if (p.context) {
            ctxAt = Date.now();
            set({ ctx: p.context });
          }
          if (Object.keys(g).length) setGest(g);
          const r = show(null);
          return r ? { success: true, message: `${STATES[r.state].name} (confianza ${r.level}). Por: ${r.why.join(", ")}. ${STATES[r.state].tip}` } : { success: false, error: "Falta al menos una situación o un gesto." };
        }
        if (type === "SAY_TO_DOG") {
          const r = tell(p.text ?? "");
          return r ? { success: true, message: `Señal «${r.cue}», tono ${r.toneName}. ${r.body}` } : { success: false, error: "Falta el texto." };
        }
        if (type === "SET_DOG_PROFILE") {
          commit({ ...model, dog: { ...cleanDog({ ...p, cues: { ...model.dog.cues, ...p.cues || {} } }, model.dog), updatedAt: Date.now() } });
          return { success: true, message: "Perfil actualizado." };
        }
        return { success: false, error: `Acción desconocida: ${type}` };
      }
    }));
  }
  const btn = (label, onClick, cls = "", p = {}) => h("button", { type: "button", className: `tc-btn ${cls}`, onClick, ...p }, label);
  const chip = (label, on, onClick, key) => h("button", { key, type: "button", className: "tc-chip", "aria-pressed": on, onClick }, label);
  function Reading() {
    const r = ui.read;
    if (!r) return null;
    const s = STATES[r.state], [n, label] = LEVEL[r.level];
    return h(
      "div",
      { className: `tc-read${s.care ? " tc-care" : ""}`, "aria-live": "polite" },
      h("p", { className: "tc-kind" }, `${r.type ? SOUNDS[r.type] : "Gestos"} de ${dogName()}: ${s.name.toLowerCase()}`),
      h("p", { className: "tc-say" }, `«${r.say}»`),
      h("p", { className: "tc-conf" }, [1, 2, 3].map((i) => h("i", { key: i, className: i <= n ? "on" : "" })), label),
      h("p", { className: "tc-why" }, `Por: ${r.why.join(", ") || "indicios débiles"}.${r.alt && r.level !== "alta" ? ` También podría ser: ${STATES[r.alt].name.toLowerCase()}.` : ""}`),
      h("p", { className: "tc-tip" }, s.tip),
      ui.asking === "hecho" ? h("p", { className: "tc-note" }, `Anotado. Se tendrá en cuenta con ${dogName()}.`) : ui.asking === "otra" ? h("div", { className: "tc-chips" }, Object.entries(STATES).filter(([k]) => k !== r.state).map(([k, v]) => chip(v.name, false, () => confirmAs(k), k))) : h("div", { className: "tc-chips" }, chip("Acertó", false, () => confirmAs(r.state), "y"), chip("Era otra cosa", false, () => set({ asking: "otra" }), "n"))
    );
  }
  function View() {
    const box = React.useRef(null);
    React.useEffect(() => {
      if (video && box.current) {
        box.current.append(video);
        video.play().catch(() => {
        });
      }
    }, [ui.cam]);
    return ui.cam ? h("div", { ref: box, className: "tc-view" }) : null;
  }
  function Talk() {
    const [txt, setTxt] = React.useState("");
    const ref = React.useRef(null), end = React.useRef(null);
    React.useEffect(() => {
      canvas = ref.current;
      draw();
      const o = new ResizeObserver(draw);
      o.observe(ref.current);
      return () => {
        o.disconnect();
        canvas = null;
      };
    }, []);
    React.useEffect(() => {
      const e = end.current;
      if (e) e.scrollTop = e.scrollHeight;
    }, [ui.log.length]);
    const n = Object.keys(ui.gest).length, c = ui.cue, g = ui.guess;
    return h(
      "div",
      { className: "tc-two" },
      h(
        "section",
        { className: "tc-card" },
        h("h2", null, "Tu perro dice"),
        h(View),
        ui.camText && h("p", { className: "tc-status", role: "status", "data-t": "cam" }, ui.camText),
        h("canvas", { ref, className: "tc-wave", "aria-hidden": true }),
        h("p", { className: "tc-status", role: "status", "data-t": "ear" }, ui.status),
        h(Reading),
        h(
          "div",
          { className: "tc-row" },
          btn(ui.on ? "Dejar de escuchar" : "Escuchar", () => setListening(!ui.on), ui.on ? "" : "tc-main", { disabled: ui.busy || !!ui.rec, "data-t": "listen" }),
          btn(ui.cam ? "Dejar de mirar" : "Mirar", () => ui.cam ? stopCam() : startCam(), ui.cam ? "" : "tc-main", { "data-t": "look" })
        ),
        h(
          "label",
          { className: "tc-f" },
          "¿Qué está pasando?",
          h("select", { value: ui.ctx, "data-t": "ctx", onChange: (e) => {
            ctxAt = Date.now();
            set({ ctx: e.target.value });
          } }, h("option", { value: "" }, "No lo sé"), Object.entries(CONTEXTS).map(([k, v]) => h("option", { key: k, value: k }, v.label)))
        ),
        btn(n ? `Gestos marcados a mano (${n})` : "Marcar gestos a mano", () => set({ tab: "gestos" }), "tc-fit")
      ),
      h(
        "section",
        { className: "tc-card" },
        h("h2", null, "Tú le dices"),
        c && h(
          "div",
          { className: "tc-cue", "aria-live": "polite" },
          c.heard && h("p", { className: "tc-note" }, `Entendí: «${c.heard}»`),
          h("p", { className: "tc-kind" }, `Tono ${c.toneName}`),
          h("p", { className: "tc-say" }, `«${c.cue}»`),
          h("p", null, c.body),
          c.note && h("p", { className: "tc-note" }, c.note),
          h("div", { className: "tc-chips" }, chip("Repetir", false, () => play(c, c.literal ? lastRec : null), "r"), c.own && lastRec && !c.literal && chip("Repetir con mi voz", false, () => play({ ...c, repeat: 1 }, lastRec), "v"))
        ),
        btn(ui.rec === "on" ? "Detener y traducir" : ui.rec === "traduce" ? "Traduciendo tu audio…" : ui.rec ? "Abriendo el micrófono…" : "Grabar un audio", record, `tc-main${ui.rec === "on" ? " tc-rec" : ""}`, { disabled: ui.busy || !!ui.rec && ui.rec !== "on", "data-t": "rec" }),
        ui.rec === "on" && h("p", { className: "tc-note", role: "status" }, `Habla ahora. Se detiene a los ${MAX_REC} segundos.`),
        ui.rec === "traduce" && !voice.used && h("p", { className: "tc-note", role: "status" }, "La primera vez se prepara el dictado y tarda más. En KIMOS se descargan 38 MB, una sola vez."),
        g?.pick && h("div", { className: "tc-cue" }, h("p", { className: "tc-kind" }, "El dictado no está disponible. ¿Qué le dijiste?"), h("p", { className: "tc-note" }, "Elige el mensaje. Tu grabación sigue aquí. El dictado necesita internet la primera vez."), h("div", { className: "tc-chips" }, INTENTS.map((i) => chip(i.cue, false, () => tell(i.heard[0], lastRec, true), i.id)))),
        g && !g.pick && h("div", { className: "tc-cue" }, h("p", { className: "tc-kind" }, "No se oyó bien. ¿Qué dijiste?"), h("div", { className: "tc-chips" }, [g.maybe, g.text].filter((t, i, a) => t && a.indexOf(t) === i).map((t) => chip(`«${t}»`, false, () => tell(t, lastRec), t)), chip("Grabar otra vez", false, record, "_"))),
        h(
          "form",
          { className: "tc-row", onSubmit: (e) => {
            e.preventDefault();
            if (tell(txt)) setTxt("");
          } },
          h("input", { value: txt, onChange: (e) => setTxt(e.target.value), maxLength: 200, placeholder: "O escribe algo para tu perro", "aria-label": "Mensaje para tu perro", autoComplete: "off" }),
          h("button", { className: "tc-btn tc-fit" }, "Decir")
        ),
        ui.err && h("p", { className: "tc-err", role: "alert" }, ui.err),
        h("div", { className: "tc-log", ref: end }, ui.log.length ? ui.log.map((l) => h("p", { key: l.id, className: `tc-${l.who}` }, l.text)) : h("p", { className: "tc-note" }, "La conversación aparece aquí y no se guarda."))
      )
    );
  }
  function Gestures() {
    return h(
      "section",
      { className: "tc-card tc-wide" },
      h("h2", null, "¿Qué ves en su cuerpo?"),
      h("p", { className: "tc-note" }, "La cámara reconoce la postura, la altura de la cola y el movimiento. La reverencia, las orejas, la boca y la mirada las marcas tú. Lo que marcas aquí manda durante 90 segundos."),
      limits(model.dog).map((t) => h("p", { key: t, className: "tc-note" }, t)),
      Object.entries(GESTURES).map(([p, d]) => h("fieldset", { key: p }, h("legend", null, d.label), h("div", { className: "tc-chips" }, Object.entries(d.o).map(([k, [t]]) => chip(t, ui.gest[p] === k, () => {
        const g = { ...ui.gest };
        if (g[p] === k) delete g[p];
        else g[p] = k;
        setGest(g);
      }, k))))),
      h("div", { className: "tc-row tc-foot" }, btn("Borrar", () => setGest({})), btn("Interpretar", () => {
        if (!show(null)) shell.notify({ level: "info", text: "Marca al menos un gesto, o elige la situación en Conversar." });
      }, "tc-main"))
    );
  }
  function Dog() {
    const [d, setD] = React.useState(model.dog);
    const n = model.samples.length, a = accuracy(model.samples), [ask, setAsk] = React.useState(false);
    React.useEffect(() => {
      setD(model.dog);
    }, [model.dog.updatedAt]);
    return h(
      "form",
      { className: "tc-card tc-wide", onSubmit: (e) => {
        e.preventDefault();
        commit({ ...model, dog: { ...cleanDog(d), updatedAt: Date.now() } });
        shell.notify({ level: "success", text: "Perfil guardado." });
      } },
      h("h2", null, "Perfil"),
      h(
        "div",
        { className: "tc-grid" },
        h("label", { className: "tc-f" }, "Nombre", h("input", { name: "nombre", value: d.name, maxLength: 24, onChange: (e) => setD({ ...d, name: e.target.value }) })),
        h("label", { className: "tc-f" }, "Edad", h("select", { value: d.age, onChange: (e) => setD({ ...d, age: e.target.value }) }, h("option", { value: "adulto" }, "Adulto"), h("option", { value: "cachorro" }, "Cachorro (menos de un año)"))),
        h("label", { className: "tc-f" }, "Raza", h("select", { value: d.breed, "data-t": "breed", onChange: (e) => {
          const b = BREEDS[e.target.value];
          setD({ ...d, breed: e.target.value, ...b ? Object.fromEntries(Object.keys(MORPH).map((k) => [k, b[k]])) : {} });
        } }, h("option", { value: "" }, "Sin indicar"), Object.entries(BREEDS).map(([k, b]) => h("option", { key: k, value: k }, b.name)))),
        [["size", "Tamaño"], ["ears", "Orejas"], ["tail", "Cola"], ["skull", "Hocico"]].map(([k, t]) => h("label", { key: k, className: "tc-f" }, t, h("select", { value: d[k], onChange: (e) => setD({ ...d, [k]: e.target.value }) }, Object.entries(MORPH[k]).map(([v, n2]) => h("option", { key: v, value: v }, n2)))))
      ),
      BREEDS[d.breed]?.origin && h("p", { className: "tc-note" }, `${BREEDS[d.breed].name}. Origen: ${BREEDS[d.breed].origin}. Función original: ${BREEDS[d.breed].job}.`),
      limits(d).map((t) => h("p", { key: t, className: "tc-note" }, t)),
      h("h2", null, "Palabras que ya conoce"),
      h("p", { className: "tc-note" }, "Si usas otra palabra, escríbela. La app dirá la tuya."),
      h("div", { className: "tc-grid" }, INTENTS.map((i) => h("label", { key: i.id, className: "tc-f" }, i.cue.replace(/[¡!]/g, ""), h("input", { name: i.id, placeholder: i.cue, maxLength: 30, value: d.cues[i.id] || "", onChange: (e) => setD({ ...d, cues: { ...d.cues, [i.id]: e.target.value } }) })))),
      h("div", { className: "tc-row" }, h("button", { className: "tc-btn tc-main tc-fit" }, "Guardar")),
      h("h2", null, "Lo aprendido"),
      h("p", { className: "tc-note" }, n ? `${n} ${n > 1 ? "lecturas confirmadas" : "lectura confirmada"}. Ajustan las siguientes.` : "Aún no hay lecturas confirmadas. Responde «Acertó» o «Era otra cosa» después de cada lectura."),
      a.n > 0 && h("p", { "data-t": "acc" }, `Acierto con ${dogName()}: ${a.hits} de ${a.n}${a.n < 8 ? ". Son pocas respuestas para sacar conclusiones." : a.cap ? ". Es bajo: por ahora todas las lecturas saldrán con confianza baja." : "."}`),
      n > 0 && (ask ? h("div", { className: "tc-row" }, btn("Cancelar", () => setAsk(false), "tc-fit"), btn(`Borrar ${n} para todo el equipo`, () => {
        commit({ ...model, samples: [], clearedAt: Date.now() });
        setAsk(false);
      }, "tc-danger tc-fit")) : btn("Borrar lo aprendido", () => setAsk(true), "tc-fit")),
      h("p", { className: "tc-note" }, "La app interpreta emociones probables, no pensamientos. No sustituye a un veterinario ni a un educador canino, y no sirve para decidir si es seguro acercarse a un perro."),
      h("p", { className: "tc-note" }, "El sonido y la imagen del perro se analizan en este equipo y no se envían. Tu grabación también se transcribe aquí y no se guarda. En KIMOS, el modelo de dictado se descarga una vez de GitHub; tu voz nunca se envía. Al confirmar un sonido se guarda en el documento una huella numérica, no el audio. La voz que oyes es la del sistema; en algunos navegadores se genera en internet.")
    );
  }
  function Science() {
    const day = (/* @__PURE__ */ new Date(`${REVIEWED}T12:00:00`)).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
    return h(
      "section",
      { className: "tc-card tc-wide" },
      h("h2", null, "En qué se basa"),
      h("p", null, "Los perros no tienen un idioma con palabras. La app interpreta su estado probable y convierte tus mensajes en señales que pueden aprender."),
      h("p", { className: "tc-note" }, `Evidencia revisada el ${day}. Cada versión nueva incorpora los estudios que cambian alguna regla.`),
      h("ul", { className: "tc-ev" }, EVIDENCE.map(([claim, use, grade, cite, doi]) => h("li", { key: doi }, h("p", { className: "tc-kind" }, claim), h("p", null, use), h("p", { className: "tc-note" }, `${GRADE[grade]}. `, h("a", { href: `https://doi.org/${doi}`, target: "_blank", rel: "noopener noreferrer" }, cite)))))
    );
  }
  const TABS = [["hablar", "Conversar", Talk], ["gestos", "Gestos", Gestures], ["perro", "Mi perro", Dog], ["ciencia", "Ciencia", Science]];
  function Component() {
    const [, force] = React.useState(0);
    React.useEffect(() => {
      subs.add(force);
      force((n) => n + 1);
      return () => subs.delete(force);
    }, []);
    const body = React.useRef(null);
    React.useEffect(() => {
      if (body.current) body.current.scrollTop = 0;
    }, [ui.tab, ui.tab === "hablar" && ui.read]);
    const Tab = TABS.find(([k]) => k === ui.tab)[2];
    return h(
      "div",
      { className: "kimos-sulaki" },
      h(
        "header",
        { className: "tc-hd" },
        h("div", { className: "tc-title" }, h("span", null, model.dog.name || "Sulaki"), h("span", { className: "tc-ver", title: `Sulaki Traductor Canino v${APP_VERSION}` }, `v${APP_VERSION}`)),
        h("div", { className: "tc-tabs", role: "tablist" }, TABS.map(([k, t]) => h("button", { key: k, type: "button", role: "tab", "aria-selected": ui.tab === k, onClick: () => set({ tab: k }) }, t))),
        h("div", { className: "tc-act" }, btn(cfg.voice ? "Voz activada" : "Voz apagada", () => applyCfg({ ...cfg, voice: !cfg.voice }), "tc-sm", { "aria-pressed": cfg.voice }))
      ),
      h("div", { className: "tc-body", ref: body }, h(Tab))
    );
  }
  return {
    Component,
    unmount() {
      alive = false;
      recId++;
      clearInterval(poll);
      hush();
      ear.close();
      stopCam();
      voice.close();
      close();
      document.removeEventListener("visibilitychange", onHide);
      offs.forEach((f) => typeof f === "function" && f());
      subs.clear();
      if (timer) {
        clearTimeout(timer);
        sync(true);
      }
    }
  };
}
export default mount;
