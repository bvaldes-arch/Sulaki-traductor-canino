import test from 'node:test'; import assert from 'node:assert/strict';
import { interpret, learned } from '../src/engine.js'; import { toDog } from '../src/human.js'; import { analyze } from '../src/dsp.js';
const f = (o) => ({ f0: 600, harm: 0.7, bursts: 2, gap: 0.4, burstLen: 0.2, maxBurst: 0.3, ...o });
const S = (o) => interpret(o).state;
test('solo sonido nunca supera confianza baja', () => { for (const type of ['ladrido', 'grunido', 'gemido', 'aullido', 'jadeo']) for (const f0 of [150, 400, 900]) assert.equal(interpret({ type, feats: f({ f0 }) }).level, 'baja'); });
test('el contexto y el gesto cambian la lectura', () => {
  assert.equal(S({ type: 'ladrido', feats: f({ f0: 350 }), context: 'puerta' }), 'alerta');
  assert.equal(S({ type: 'ladrido', feats: f({ f0: 800 }), context: 'solo' }), 'soledad');
  assert.equal(S({ type: 'grunido', feats: f({ f0: 150, bursts: 5, gap: 0.2 }), context: 'jugando' }), 'juego');
  assert.equal(S({ gestures: { cuerpo: 'reverencia' } }), 'juego');
  assert.equal(S({ type: 'gemido', feats: f({}), context: 'toque' }), 'malestar');
});
test('seguridad: dientes o mirada fija mandan aunque el contexto sea de juego', () => {
  assert.equal(S({ type: 'grunido', feats: f({ f0: 150 }), context: 'jugando', gestures: { boca: 'dientes' } }), 'amenaza');
  assert.equal(S({ context: 'jugando', gestures: { boca: 'dientes' } }), 'amenaza');
  assert.equal(S({ context: 'llego', type: 'grunido', feats: f({ f0: 150 }), gestures: { boca: 'fija' } }), 'amenaza');
});
test('sin datos no inventa', () => assert.equal(interpret({}), null));
test('aprende de lo confirmado', () => {
  const emb = Array.from({ length: 20 }, (_, i) => i % 3); const s = Array(4).fill({ state: 'peticion', type: 'ladrido', emb });
  assert.ok(learned(s, emb, 'ladrido').w.peticion > 1); assert.equal(S({ type: 'ladrido', feats: f({}), samples: s, emb }), 'peticion');
});
test('frases humanas', () => {
  for (const [t, id] of [['¿Quieres ir al parque?', 'paseo'], ['ven aquí', 'ven'], ['Siéntate, por favor', 'sit'], ['tranquilo, no pasa nada', 'calma'], ['no tengas miedo', 'calma'], ['no subas al sofá', 'no'], ['te quiero mucho', 'amor'], ['Me voy al trabajo, vuelvo luego', 'vuelvo'], ['¡Muy bien!', 'bien'], ['suelta eso', 'suelta'], ['la factura de la luz', 'tono'], ['vamos a jugar', 'jugar'], ['¿Quieres comer?', 'comida']]) assert.equal(toDog(t).id, id, t);
  assert.equal(toDog('  '), null); assert.equal(toDog('plas ya', { cues: { sit: 'plas' } }).id, 'sit');
  assert.ok(toDog('ven', { age: 'cachorro' }).pitch > toDog('ven', { age: 'adulto' }).pitch);
});
test('tono de una señal conocida', () => {
  for (const hz of [150, 440, 1000]) { const x = Float32Array.from({ length: 16000 }, (_, i) => 0.4 * Math.sin(2 * Math.PI * hz * i / 16000) + 0.2 * Math.sin(4 * Math.PI * hz * i / 16000)); const r = analyze(x); assert.ok(Math.abs(r.f0 - hz) / hz < 0.05, `${hz}: ${r.f0}`); assert.ok(r.harm > 0.9); }
});
