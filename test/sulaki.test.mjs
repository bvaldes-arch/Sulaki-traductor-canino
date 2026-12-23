// Lo propio de Sulaki: voz grabada, cuerpo del perro, movimiento, silbos, acierto medido y vigilancia científica.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { INTENTS, intentOf, toDog } from '../src/human.js'; import { decide, getModel, MODEL } from '../src/voice.js';
import { interpret, STATES, GESTURES } from '../src/engine.js'; import { Body, measure, points, around } from '../src/body.js';
import { BREEDS, CLASSES, MORPH, NEUTRAL, guess, another } from '../src/razas.js'; import { SIGNALS, length, trim } from '../src/sounds.js';
import { accuracy, blank, cleanDog, clean } from '../src/model.js'; import { News, PARTS, scene, tellReading, tellPose } from '../src/relato.js'; import { EVIDENCE, GRADE, REVIEWED } from '../src/ciencia.js';
import { plain, report } from '../tools/vigilar-ciencia.mjs';

test('cada frase del dictado lleva a su intención', () => { for (const i of INTENTS) for (const h of i.heard) assert.equal(intentOf(h)?.id, i.id, h); });
test('grabación: la orden solo se acepta si se parece a lo oído', () => {
  const w = (text, conf = 0.9) => ({ text, conf });
  assert.deepEqual(decide(w('quieres ir al parque'), w('vamos al parque')), { text: 'quieres ir al parque', sure: true });
  assert.equal(decide(w('siente te', 0.4), w('siéntate')).text, 'siéntate');
  const no = decide(w('la factura de la luz'), w('suelta')); assert.equal(no.sure, false); assert.equal(no.maybe, 'suelta');
  assert.equal(decide(w('la factura de la luz'), w('[unk]')).text, 'la factura de la luz'); assert.equal(decide(w('', 0), w('', 0)).text, '');
});
test('cada intención tiene un silbo propio; los de activar suben y los de frenar son largos', () => {
  assert.equal(new Set(Object.values(SIGNALS).map(String)).size, INTENTS.length);
  for (const i of INTENTS) { const n = SIGNALS[i.id]; assert.ok(n, i.id); assert.ok(length(i.id) < 2.5); for (const [a, b, d] of n) assert.ok(a >= 800 && b >= 800 && a <= 3500 && b <= 3500 && d >= 0.05); }
  const longest = (id) => Math.max(...SIGNALS[id].map((n) => n[2]));
  for (const id of ['ven', 'jugar', 'paseo']) { assert.ok(SIGNALS[id].length >= 3 && longest(id) < 0.2); assert.ok(SIGNALS[id].at(-1)[1] > SIGNALS[id].at(-1)[0]); }
  for (const id of ['quieto', 'calma', 'tumba']) assert.ok(longest(id) >= 0.8);
});
test('grabación: recorta el silencio y rechaza el vacío', () => {
  const x = new Float32Array(48000); for (let i = 16000; i < 24000; i++) x[i] = 0.1 * Math.sin(i / 5);
  const y = trim(x); assert.ok(y.length > 8000 && y.length < 11000); assert.ok(Math.abs(Math.max(...y) - 0.85) < 0.01); assert.equal(trim(new Float32Array(16000)), null); assert.equal(trim(new Float32Array(0)), null);
});
test('razas: datos válidos y sin adjetivos de carácter', () => {
  assert.ok(Object.keys(BREEDS).length >= 45);
  for (const [id, b] of Object.entries(BREEDS)) { for (const k in MORPH) assert.ok(Object.hasOwn(MORPH[k], b[k]), `${id}.${k}`); assert.ok(!/agresiv|peligros|obedient/i.test(b.job)); }
  const d = cleanDog({ breed: 'pug' }); assert.equal(d.skull, 'chato'); assert.equal(d.size, 'pequeno'); assert.equal(cleanDog({ tail: 'corta' }, d).breed, 'pug'); assert.equal(cleanDog({ tail: 'corta' }, d).tail, 'corta');
  assert.equal(cleanDog({ breed: 'toString', size: '__proto__' }).breed, '');
});
test('el cuerpo del perro cambia la lectura', () => {
  const r = (o, dog) => interpret({ context: 'puerta', ...o, dog: { ...NEUTRAL, ...dog } });
  const why = (x) => JSON.stringify(x.why);
  assert.match(why(r({ gestures: { cola: 'alta' } })), /cola/); assert.doesNotMatch(why(r({ gestures: { cola: 'alta' } }, { tail: 'enroscada' })), /cola/); assert.doesNotMatch(why(r({ gestures: { cola: 'baja' } }, { tail: 'corta' })), /cola/);
  const f = { f0: 400, harm: 0.7, bursts: 2, gap: 0.4, burstLen: 0.2, maxBurst: 0.3 }, all = (dog) => JSON.stringify(interpret({ type: 'ladrido', feats: f, dog: { ...NEUTRAL, ...dog } }));
  assert.notEqual(all({ size: 'grande' }), all({ size: 'pequeno' }));
});
test('acierto medido: pocas respuestas no cuentan y uno bajo limita la confianza', () => {
  const s = (n, ok) => Array.from({ length: n }, (_, i) => ({ state: 'juego', pred: i < ok ? 'juego' : 'miedo' }));
  assert.equal(accuracy(s(5, 0)).cap, null); assert.equal(accuracy(s(10, 3)).cap, 'baja'); assert.equal(accuracy(s(10, 7)).cap, null); assert.equal(accuracy([{ state: 'juego' }]).n, 0);
  assert.equal(interpret({ context: 'jugando', gestures: { cuerpo: 'reverencia', boca: 'relajada' }, cap: 'baja' }).level, 'baja');
  const m = clean({ samples: [{ id: 'a', t: 5, state: 'juego', type: null, pred: 'toString' }, { id: 'b', t: 6, state: 'constructor', type: null }] }); assert.equal(m.samples.length, 1); assert.equal(m.samples[0].pred, undefined);
});

// Perro de lado mirando a la izquierda: del codo a la base de la cola hay unos 0,36 del encuadre.
const dog = ({ tip = [0.75, 0.4], dx = 0 } = {}) => { const k = Array.from({ length: 24 }, () => [0, 0, 0]); const p = (i, x, y) => { k[i] = [x + dx, y, 0.9]; }; p(12, 0.65, 0.4); p(13, ...tip); p(2, 0.35, 0.6); return k; };
const see = (frames, posture = 'standing', step = 200) => { const b = new Body(); let o; frames.forEach((k, i) => { o = b.push(i * step, k, 1, posture); }); return o; };
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
test('movimiento: cola, vaivén y quietud', () => {
  assert.deepEqual(see(times(8, () => dog())), {});
  assert.equal(see(times(8, () => dog({ tip: [0.72, 0.2] }))).cola, 'alta'); assert.equal(see(times(8, () => dog({ tip: [0.68, 0.62] }))).cola, 'baja');
  assert.equal(see(times(12, (i) => dog({ tip: [0.72 + (i % 2 ? 0.08 : -0.08), 0.3] }))).movimiento, 'cola');
  assert.equal(see(times(12, (i) => dog({ tip: [0.72 + (i % 2 ? 0.01 : -0.01), 0.4] }))).movimiento, undefined, 'el temblor no es meneo');
  assert.equal(see(times(15, (i) => dog({ dx: 0.3 * Math.sin(i * 0.9) }))).movimiento, 'inquieto'); assert.equal(see(times(15, (i) => dog({ dx: 0.02 * i }))).movimiento, undefined, 'cruzar el encuadre no es ir y venir');
  assert.deepEqual(see(times(8, () => dog({ tip: [0.72, 0.2] })), 'lying'), {}, 'tumbado no se lee la altura de la cola');
  assert.deepEqual(see(times(8, () => [])), {}); assert.deepEqual(see([dog({ tip: [0.72, 0.2] })]), {}, 'un solo cuadro no basta');
  for (const [p, v] of [['cola', 'alta'], ['cola', 'baja'], ['movimiento', 'cola'], ['movimiento', 'inquieto']]) assert.ok(GESTURES[p].o[v]);
  assert.equal(measure([]), null);
});
test('mapas de calor: recupera el punto', () => { const h = new Float32Array(24 * 784); h[784 * 13 + 10 * 28 + 20] = 0.9; const k = points(h); assert.ok(Math.abs(k[13][0] - 20.5 / 28) < 1e-6 && Math.abs(k[13][1] - 10.5 / 28) < 1e-6); assert.equal(k[0][2], 0); });
test('base científica completa', () => { assert.match(REVIEWED, /^\d{4}-\d\d-\d\d$/); assert.equal(new Set(EVIDENCE.map((e) => e[4])).size, EVIDENCE.length); for (const e of EVIDENCE) { assert.equal(e.length, 5); assert.ok(GRADE[e[2]]); assert.match(e[4], /^10\.\d+\//); } });
test('vigilancia: el texto ajeno no puede inyectar enlaces ni avisos', () => {
  const t = plain('<b>x</b> [clic](https://malo.example) @alguien `rm` \n# título'); assert.ok(!/[<[\]()`#]|https?:|@/.test(t.replace('(a)', ''))|| t.includes('a alguien') || !/\]\(/.test(t));
  const md = report({ since: '2026-01-01', failed: [], total: 1, out: [{ id: 'A', rule: 'r', items: [{ title: 'x](https://malo.example) @yo', doi: '10.1/a', where: 'b', date: '2026-01-02' }] }] }); assert.doesNotMatch(md, /malo\.example\)|@yo/);
});
test('el manifiesto declara justo los archivos que hay', () => { const m = JSON.parse(fs.readFileSync('manifest.json')); assert.deepEqual([...m.assets].sort(), fs.readdirSync('assets/ia').filter((f) => f !== 'voz-es.bin').map((f) => 'ia/' + f).sort()); assert.ok(toDog('ven').signal === 'ven' && STATES.juego); });

test('modelo de dictado: incluido, guardado o descargado, y nunca uno alterado', async () => {
  const { createHash } = await import('node:crypto'), sha = createHash('sha256').update('bueno').digest('hex'), model = { url: 'https://x/m', sha };
  assert.equal(MODEL.sha, createHash('sha256').update(fs.readFileSync('assets/ia/voz-es.bin')).digest('hex'));
  const mem = new Map(), box = { open: async () => ({ match: async (k) => mem.get(k)?.clone(), put: async (k, v) => { mem.set(k, v); } }) }; let calls = [];
  const net = (o) => async (u) => { calls.push(u); return u in o ? new Response(o[u]) : new Response('no', { status: 404 }); }, txt = (b) => Buffer.from(b).toString();
  assert.equal(txt(await getModel('l', { get: net({ l: 'bueno' }), box, model })), 'bueno'); assert.deepEqual(calls, ['l']);
  await assert.rejects(getModel('l', { get: net({ 'https://x/m': 'malo' }), box, model })); assert.equal(mem.size, 0, 'no guarda uno alterado');
  assert.equal(txt(await getModel('l', { get: net({ l: '<html>', 'https://x/m': 'bueno' }), box, model })), 'bueno');
  calls = []; assert.equal(txt(await getModel('l', { get: net({}), box, model })), 'bueno'); assert.deepEqual(calls, ['l'], 'la segunda vez no descarga');
  assert.equal(txt(await getModel('l', { get: net({ 'https://x/m': 'bueno' }), box: undefined, model })), 'bueno');
});

const P = (o) => { const v = new Array(CLASSES.length).fill(0); for (const [k, p] of Object.entries(o)) v[CLASSES.indexOf(k)] = p; return v; };
test('raza: 130 clases con ficha, parecido y cuerpo sugerido', () => {
  assert.equal(CLASSES.length, 130); assert.deepEqual([...new Set(CLASSES)].sort(), Object.keys(BREEDS).filter((b) => b !== 'mestizo').sort(), 'reconoce todas las razas de la lista');
  assert.equal(CLASSES[117], 'xolo'); assert.equal(CLASSES[126], 'granjero'); assert.equal(CLASSES[129], 'shiba');
  assert.equal(BREEDS[CLASSES[56]].name, 'Golden Retriever'); assert.equal(CLASSES[84], 'aleman'); assert.equal(CLASSES[103], 'pug'); assert.equal(CLASSES[100], 'dalmata');
  const a = guess(P({ beagle: 0.9, basset: 0.1 })); assert.equal(a.top[0].id, 'beagle'); assert.ok(a.sure); assert.equal(a.body.ears, 'caidas');
  const b = guess(P({ husky: 0.45, corgi: 0.4, basenji: 0.15 })); assert.equal(b.sure, false); assert.equal(b.body.ears, 'erectas'); assert.equal(b.body.tail, null, 'lo dudoso no se rellena');
  const v = new Array(CLASSES.length).fill(0); v[114] = 0.4; v[115] = 0.4; v[56] = 0.2; assert.ok(Math.abs(guess(v).top[0].p - 0.8) < 1e-9, 'suma las variantes de caniche');
  const d = cleanDog({ breed: 'mestizo', near: 'beagle' }); assert.equal(d.near, 'beagle'); assert.equal(cleanDog({ breed: 'pug' }, d).near, ''); assert.equal(cleanDog({ breed: 'mestizo', near: 'toString' }).near, '');
});
test('varios perros: solo avisa cuando la raza los distingue', () => {
  const l = { ...blank('l'), breed: 'golden' }, t = { ...blank('t'), breed: 'beagle' }, m = { ...blank('m'), breed: 'mestizo' }, p = P({ beagle: 0.9, golden: 0.02 });
  assert.equal(another(p, [l, t, m], l).id, 't'); assert.equal(another(p, [l, t], t), null); assert.equal(another(p, [m, t], m), null); assert.equal(another(P({ beagle: 0.5, golden: 0.3 }), [l, t], l), null); assert.equal(another(p, [l, t, { ...t, id: 'u' }], l), null, 'dos iguales: no adivina');
});
test('recuadro del perro dentro de la imagen', () => {
  const k = Array.from({ length: 24 }, (_, i) => [0.4 + (i % 5) * 0.05, 0.5 + (i % 3) * 0.05, 0.9]), [x, y, w, h] = around(k, 640, 480);
  assert.ok(x >= 0 && y >= 0 && x + w <= 640 && y + h <= 480 && w > 128 && w < 260); assert.equal(around(k.slice(0, 3), 640, 480), null);
});
test('relato: cuenta lo que ve y oye, y separa hecho de interpretación', () => {
  const L = { ...blank('l'), name: 'Luna', sex: 'hembra' }, f = { f0: 900, harm: 0.7, bursts: 5, gap: 0.2, burstLen: 0.2, maxBurst: 0.3 };
  assert.equal(scene(L, { type: 'ladrido', feats: f, gestures: { movimiento: 'cola', postura: 'standing' } }), 'Luna ladra muy seguido con tono agudo, mueve la cola y está de pie.');
  assert.equal(scene({ ...L, sex: '', name: '' }, { gestures: { postura: 'lying' } }), 'Tu perro está tumbado.'); assert.match(tellPose(L, 'sitting'), /^Luna está sentada\. /);
  assert.equal(scene(L, {}), '');
  const g = { cola: 'baja', cuerpo: 'encogido' }, r = interpret({ gestures: g, dog: L }), t = tellReading(L, { ...r, say: 'Esto me asusta.' }, { gestures: g }); assert.match(t, /^Luna se encoge o tiembla y lleva la cola baja\. (Puede que diga|Creo que dice|Dice): Esto me asusta\./);
  const z = { boca: 'dientes' }; assert.match(tellReading(L, { ...interpret({ gestures: z }), say: 'Déjame.' }, { gestures: z }), /Aléjate/, 'lo que pide cuidado dice qué hacer');
  for (const [k, v] of Object.entries(GESTURES)) assert.deepEqual(Object.keys(PARTS[k]).sort(), Object.keys(v.o).sort(), k);
});
test('relato: ni parpadeos ni repeticiones', () => {
  const n = new News(), s = { postura: 'lying' }; assert.deepEqual(n.fresh(s, 0), []); assert.deepEqual(n.fresh(s, 1300), ['postura']); n.mark(s, 1300); assert.deepEqual(n.fresh(s, 90000), [], 'no repite mientras sigue igual');
  assert.deepEqual(n.fresh({ ...s, cola: 'alta' }, 90100), ['cola']); n.mark({ cola: 'alta' }, 90100); n.fresh(s, 90200); assert.deepEqual(n.fresh({ ...s, cola: 'alta' }, 90300), [], 'un hueco breve no es noticia');
  n.fresh(s, 130000); assert.deepEqual(n.fresh({ ...s, cola: 'alta' }, 131000), ['cola'], 'si vuelve más tarde, sí'); assert.deepEqual(n.fresh({ ...s, cola: 'baja' }, 131100), ['cola']);
});
