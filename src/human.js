// Humano → perro: el perro no recibe frases. Recibe una palabra corta, un tono, un gesto y un silbo propio.
// `heard` alimenta el dictado sin conexión: son las formas de decirlo que se reconocen mejor con ruido.
export const INTENTS = [
  { id: 'suelta', cue: 'Suelta', re: /\b(suelta(lo|la)?|deja(lo|la)?(?! de)( eso| ya)?|dame eso|escupe(lo)?)\b/, tone: 'firme', body: 'Ofrécele un cambio: algo que le guste más. No tires del objeto.', heard: ['suelta', 'suelta eso', 'deja eso', 'déjalo', 'dame eso'] },
  { id: 'vuelvo', cue: 'Ahora vuelvo', re: /\b(ahora vuelvo|me voy|voy al trabajo|vuelvo (pronto|luego|enseguida)|adios|chao|quedate en casa|me tengo que ir)\b/, tone: 'calma', body: 'Sal con naturalidad y sin despedidas largas.', heard: ['ahora vuelvo', 'me voy al trabajo', 'vuelvo luego', 'adiós'] },
  { id: 'fuera', cue: 'Baja', re: /\b(baja(te)?|abajo|fuera|quitate|sal de ahi)\b/, tone: 'firme', body: 'Señala el suelo con la mano abierta y prémialo al bajar.', heard: ['baja', 'bájate', 'bájate del sofá', 'abajo', 'fuera'] },
  { id: 'quieto', cue: 'Quieto', re: /\b(quiet[oa]s?|espera(te)?|no te muevas|quedate)\b/, tone: 'firme', body: 'Palma abierta hacia él y tu cuerpo inmóvil.', heard: ['quieto', 'quieta', 'espera', 'no te muevas', 'quédate'] },
  { id: 'calma', cue: 'Calma', re: /\b(tranquil[oa]|calma(te)?|no pasa nada|no tengas miedo|relajate|callate|silencio|no ladr\w*|deja de ladrar)\b/, tone: 'calma', body: 'Habla lento y grave, ponte de lado y respira hondo.', heard: ['tranquilo', 'tranquila', 'calma', 'cálmate', 'no pasa nada', 'no tengas miedo', 'cállate', 'silencio', 'deja de ladrar'] },
  { id: 'ven', cue: 'Ven', re: /\b(ven|vente|acercate|vuelve aqui|a mi|aca)\b/, tone: 'alegre', body: 'Agáchate, gira el cuerpo de lado y abre los brazos.', heard: ['ven', 'ven aquí', 'ven acá', 'vente', 'acércate'] },
  { id: 'sit', cue: 'Siéntate', re: /\b(sientate|sentad[oa]|sienta|sit)\b/, tone: 'firme', body: 'Sube la mano desde su nariz hacia arriba.', heard: ['siéntate', 'sentado', 'sentada'] },
  { id: 'tumba', cue: 'Échate', re: /\b(echate|tumbate|tumbad[oa]|acuestate|a dormir|duerme(te)?|a (la|tu) cama)\b/, tone: 'calma', body: 'Lleva la mano de su nariz hacia el suelo.', heard: ['échate', 'acuéstate', 'a dormir', 'a tu cama'] },
  { id: 'jugar', cue: '¡A jugar!', re: /\b(jug\w+|juega|juego|juguete|pelota|busca(la)?|traela|trae)\b/, tone: 'alegre', body: 'Haz una reverencia: pecho abajo y brazos al suelo.', heard: ['vamos a jugar', 'quieres jugar', 'a jugar', 'busca', 'busca la pelota', 'trae la pelota', 'pelota'], play: true },
  { id: 'paseo', cue: 'Paseo', re: /\b(paseo|pasear|a la calle|salir|vamos fuera|al parque|vamos)\b/, tone: 'alegre', body: 'Enséñale la correa mientras lo dices.', heard: ['vamos a pasear', 'vamos al parque', 'a pasear', 'paseo', 'quieres salir', 'vamos'] },
  { id: 'comida', cue: 'Comida', re: /\b(comida|comer|cenar|cena|desayun\w*|hambre|croquetas|pienso)\b/, tone: 'alegre', body: 'Enséñale el plato y espera a que esté tranquilo para dejarlo.', heard: ['quieres comer', 'a comer', 'comida', 'tienes hambre'] },
  { id: 'no', cue: 'No', re: /\b(no|para|basta)\b/, tone: 'firme', body: 'Dilo una sola vez, sin gritar, y enséñale qué hacer en su lugar.', heard: ['no', 'basta'] },
  { id: 'bien', cue: '¡Muy bien!', re: /\b(muy bien|bien hecho|buen (perro|chico)|buena (perra|chica)|bravo|genial|guap[oa]|premio)\b/, tone: 'alegre', body: 'Prémialo en los dos segundos siguientes.', heard: ['muy bien', 'bien hecho', 'buen perro', 'buena perra', 'buen chico', 'buena chica', 'bravo'] },
  { id: 'amor', cue: '¡Muy bien, cariño!', re: /\b((te|lo|la) quier[oe]|te amo|te adoro|mi amor|carino|te extran\w+|te eche de menos)\b/, tone: 'calma', body: 'Mirada suave, parpadea despacio y acaríciale el pecho si se acerca.', heard: ['te quiero', 'te quiero mucho', 'te amo', 'mi amor'] },
  { id: 'hola', cue: '¡Hola!', re: /\b(hola|buenos dias|buenas (tardes|noches)|ya llegue|he llegado)\b/, tone: 'alegre', body: 'Agáchate de lado y deja que se acerque él.', heard: ['hola', 'ya llegué', 'buenos días', 'buenas noches'] },
];
// Ritmo lento a propósito: los perros siguen mejor el habla más lenta que la nuestra (Déaux et al. 2024).
export const TONES = {
  alegre: { name: 'agudo y alegre', pitch: { cachorro: 1.75, adulto: 1.45 }, rate: 0.85, repeat: 2 },
  firme: { name: 'corto y firme', pitch: { cachorro: 1.15, adulto: 1.0 }, rate: 0.85, repeat: 1 },
  calma: { name: 'lento y grave', pitch: { cachorro: 0.95, adulto: 0.85 }, rate: 0.7, repeat: 2 },
};
export const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();

/** Intención de una frase, o null. Las palabras propias de este perro mandan. */
export function intentOf(text, own = {}) {
  const t = norm(text); if (!t) return null;
  const mine = INTENTS.find((i) => own[i.id] && norm(own[i.id]) && ` ${t} `.includes(` ${norm(own[i.id])} `));
  if (mine) return mine;
  if (/^(no|nunca)\s+\w+/.test(t) && !/^no (pasa nada|tengas miedo|te muevas|ladr)/.test(t)) return INTENTS.find((i) => i.id === 'no');
  return INTENTS.find((i) => i.re.test(t)) || null;
}

export function toDog(text, profile = {}) {
  if (!norm(text)) return null;
  const own = profile.cues || {}, hit = intentOf(text, own), age = profile.age === 'cachorro' ? 'cachorro' : 'adulto';
  if (!hit) {
    return { id: 'tono', cue: String(text).trim(), tone: 'calma', toneName: 'suave', pitch: age === 'cachorro' ? 1.4 : 1.2, rate: 0.8, repeat: 1, body: 'Dilo mirándolo con suavidad.', signal: null, literal: true,
      note: 'Esta frase no tiene equivalente para un perro. Le llegará tu tono, no el significado.' };
  }
  const tone = TONES[hit.tone];
  return { id: hit.id, cue: own[hit.id] || hit.cue, tone: hit.tone, toneName: tone.name, pitch: tone.pitch[age], rate: tone.rate, repeat: tone.repeat, body: hit.body, signal: hit.id, literal: false,
    note: hit.id === 'amor' ? 'Un perro no entiende «te quiero», pero sí el elogio con voz cariñosa.' : null };
}
