// El bundle contra un shell falso con React real: montaje, guardado, fusión, agente y desmontaje.
import test from 'node:test'; import assert from 'node:assert/strict';
import React from 'react'; import { renderToString } from 'react-dom/server';
import { merge, clean, empty, blank, live, pack, unpack, sign, MAX_SAMPLES, MAX_TOTAL } from '../src/model.js';
const s = (id, t, dog = 'perro-1', state = 'juego') => ({ id, dog, t, state, type: 'ladrido', emb: null });
const D = (id, o = {}) => ({ ...blank(id), ...o }), M = (dogs, samples = []) => ({ schema: 2, dogs, samples });
test('fusión: nadie pisa a nadie y lo borrado no vuelve', () => {
  const a = M([D('perro-1', { name: 'Luna', updatedAt: 5 })], [s('a', 10)]), b = M([D('perro-1', { name: 'Vieja', updatedAt: 1 }), D('perro-b', { name: 'Toby', updatedAt: 2 })], [s('b', 20), s('c', 12, 'perro-b')]);
  const m = merge(a, b); assert.deepEqual(m.samples.map((x) => x.id), ['a', 'c', 'b']); assert.deepEqual(m.dogs.map((d) => d.name), ['Luna', 'Toby']); assert.equal(sign(m), sign(merge(b, a)), 'el orden de fusión no importa'); assert.equal(sign(merge(m, m)), sign(m));
  const wiped = merge(M([D('perro-1', { updatedAt: 9, clearedAt: 15 })]), m); assert.deepEqual(wiped.samples.map((x) => x.id), ['c', 'b'], 'borrar lo de un perro no toca al otro');
  const out = merge(M([D('perro-b', { updatedAt: 30, gone: true })]), m); assert.deepEqual(live(out).map((d) => d.name), ['Luna']); assert.ok(!out.samples.some((x) => x.dog === 'perro-b')); assert.deepEqual(live(merge(out, m)).map((d) => d.name), ['Luna'], 'un perro dado de baja no vuelve');
  assert.equal(live(M([D('x', { gone: true })])).length, 1);
  const many = ['perro-1', 'p2', 'p3', 'p4'].flatMap((d) => Array.from({ length: 200 }, (_, i) => s(d + i, i + 1, d))), big = merge(M(['perro-1', 'p2', 'p3', 'p4'].map((d) => D(d)), many), empty());
  assert.equal(big.samples.length, MAX_TOTAL); assert.ok(big.samples.filter((x) => x.dog === 'p2').length <= MAX_SAMPLES);
});
test('un documento 1.0 conserva su perro y lo aprendido', () => {
  const m = clean({ schema: 1, dog: { name: 'Luna', breed: 'pug', cues: { sit: 'plas' }, updatedAt: 3 }, clearedAt: 5, samples: [{ id: 'v', t: 4, state: 'juego', type: null }, { id: 'n', t: 6, state: 'juego', type: null, pred: 'juego' }] });
  assert.equal(m.dogs.length, 1); assert.equal(m.dogs[0].name, 'Luna'); assert.equal(m.dogs[0].skull, 'chato'); assert.equal(m.dogs[0].cues.sit, 'plas'); assert.deepEqual(m.samples.map((x) => [x.id, x.dog]), [['n', 'perro-1']]);
  assert.equal(sign(clean(JSON.parse(JSON.stringify(m)))), sign(m), 'guardar y leer no cambia nada');
  assert.deepEqual(clean({ dogs: [{ id: '../x' }, { id: 'a' }, { id: 'a', name: 'doble' }, null, 7], samples: [{ id: 'z', dog: 'nadie', t: 1, state: 'juego', type: null }] }).dogs.map((d) => d.id), ['a']);
});
test('datos corruptos no rompen', () => { for (const x of [null, 3, 'x', { samples: 'no' }, { samples: [null, { id: 1 }], dog: { cues: 7, name: { a: 1 } } }]) assert.ok(clean(x).samples.length === 0); });
test('huella: empaquetar conserva la dirección', () => { const v = Array.from({ length: 1024 }, (_, i) => Math.abs(Math.sin(i))), u = unpack(pack(v)); assert.equal(u.length, 1024); let d = 0, a = 0, b = 0; v.forEach((x, i) => { d += x * u[i]; a += x * x; b += u[i] * u[i]; }); assert.ok(d / Math.sqrt(a * b) > 0.9999); });
test('contrato mount(shell)', async () => {
  globalThis.React = React; const L = {}; globalThis.document = { hidden: false, visibilityState: 'visible', addEventListener: (k, f) => { L[k] = f; }, removeEventListener: (k) => { delete L[k]; } };
  let db = { settings: { ajeno: 1 }, dog: { name: 'Luna', updatedAt: 1 } }, agent, off = 0, titulo;
  const shell = { app: { instanceId: 'i', teamId: 't' }, window: { setTitle: (x) => { titulo = x; } }, notify() {}, assetUrl: (p) => p, loadData: async () => structuredClone(db), saveData: async (d) => { db = structuredClone(d); }, agent: { register: (a) => { agent = a; return () => off++; } } };
  const { default: mount } = await import('../dist/index.js'); const app = mount(shell); await new Promise((r) => setTimeout(r, 20));
  assert.match(titulo, /Luna/); assert.match(renderToString(React.createElement(app.Component)), /Luna.*v1\.3\.0/s);
  assert.match(renderToString(React.createElement(app.Component)), /App Android/, 'en KIMOS ofrece el APK');
  const solo = mount({ app: {}, standalone: true, notify() {}, assetUrl: (p) => p }); assert.doesNotMatch(renderToString(React.createElement(solo.Component)), /App Android/, 'el APK no se ofrece a sí mismo'); solo.unmount();
  const go = (type, payload) => agent.dispatchAction({ type, payload });
  assert.match((await go('INTERPRET_DOG', { context: 'jugando', gestures: { boca: 'dientes' } })).message, /Pide distancia/);
  assert.equal((await go('INTERPRET_DOG', { context: 'marte' })).success, false); assert.equal((await go('SAY_TO_DOG', {})).success, false); assert.equal((await go('NADA')).success, false);
  assert.ok((await go('SET_DOG_PROFILE', { name: 'x'.repeat(99), age: 'raro', cues: { sit: 'plas', inventado: 'z' } })).success);
  assert.equal(agent.getSnapshot().dog.name.length, 24); assert.deepEqual(agent.getSnapshot().dog.cues, { sit: 'plas' }); assert.equal(agent.getSnapshot().dog.age, 'adulto');
  assert.equal((await go('ADD_DOG', {})).success, false); assert.ok((await go('ADD_DOG', { name: 'Toby', breed: 'beagle', sex: 'macho', id: 'perro-1', gone: true })).success);
  assert.equal(agent.getSnapshot().dog.name, 'Toby'); assert.equal(agent.getSnapshot().dog.ears, 'caidas'); assert.equal(agent.getSnapshot().dogs.length, 2);
  assert.equal((await go('SAY_TO_DOG', { dog: 'Nadie', text: 'ven' })).success, false); assert.ok((await go('SAY_TO_DOG', { dog: 'x'.repeat(24), text: 'ven' })).success); assert.deepEqual(agent.getSnapshot().dog.cues, { sit: 'plas' });
  assert.match(renderToString(React.createElement(app.Component)), /Toby/, 'con dos perros se puede elegir');
  for (let i = 0; i < 15; i++) await go('ADD_DOG', { name: 'P' + i }); assert.equal(agent.getSnapshot().dogs.length, 12);
  app.unmount(); await new Promise((r) => setTimeout(r, 20));
  assert.equal(db.dogs.find((d) => d.id === 'perro-1').cues.sit, 'plas', 'guarda al cerrar'); assert.ok(db.dogs.some((d) => d.name === 'Toby')); assert.equal(db.settings.ajeno, 1, 'respeta campos del host'); assert.equal(off, 1); assert.deepEqual(L, {});
});
test('sin instancia, agente ni config también monta', async () => { const { default: mount } = await import('../dist/index.js'); const a = mount({ app: {}, notify() {}, assetUrl: (p) => p }); assert.ok(renderToString(React.createElement(a.Component))); a.unmount(); });
