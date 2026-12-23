// El bundle contra un shell falso con React real: montaje, guardado, fusión, agente y desmontaje.
import test from 'node:test'; import assert from 'node:assert/strict';
import React from 'react'; import { renderToString } from 'react-dom/server';
import { merge, clean, empty, pack, unpack, MAX_SAMPLES } from '../src/model.js';
const s = (id, t, state = 'juego') => ({ id, t, state, type: 'ladrido', emb: null });
test('fusión: nadie pisa a nadie y lo borrado no vuelve', () => {
  const a = { ...empty(), samples: [s('a', 10)], dog: { ...empty().dog, name: 'Luna', updatedAt: 5 } }, b = { ...empty(), samples: [s('b', 20)], dog: { ...empty().dog, name: 'Vieja', updatedAt: 1 } };
  const m = merge(a, b); assert.deepEqual(m.samples.map((x) => x.id), ['a', 'b']); assert.equal(m.dog.name, 'Luna');
  assert.deepEqual(merge({ ...a, clearedAt: 15, samples: [] }, m).samples.map((x) => x.id), ['b']);
  assert.equal(merge({ ...empty(), samples: Array.from({ length: 300 }, (_, i) => s('x' + i, i + 1)) }, empty()).samples.length, MAX_SAMPLES);
});
test('datos corruptos no rompen', () => { for (const x of [null, 3, 'x', { samples: 'no' }, { samples: [null, { id: 1 }], dog: { cues: 7, name: { a: 1 } } }]) assert.ok(clean(x).samples.length === 0); });
test('huella: empaquetar conserva la dirección', () => { const v = Array.from({ length: 1024 }, (_, i) => Math.abs(Math.sin(i))), u = unpack(pack(v)); assert.equal(u.length, 1024); let d = 0, a = 0, b = 0; v.forEach((x, i) => { d += x * u[i]; a += x * x; b += u[i] * u[i]; }); assert.ok(d / Math.sqrt(a * b) > 0.9999); });
test('contrato mount(shell)', async () => {
  globalThis.React = React; const L = {}; globalThis.document = { hidden: false, visibilityState: 'visible', addEventListener: (k, f) => { L[k] = f; }, removeEventListener: (k) => { delete L[k]; } };
  let db = { settings: { ajeno: 1 }, dog: { name: 'Luna', updatedAt: 1 } }, agent, off = 0, titulo;
  const shell = { app: { instanceId: 'i', teamId: 't' }, window: { setTitle: (x) => { titulo = x; } }, notify() {}, assetUrl: (p) => p, loadData: async () => structuredClone(db), saveData: async (d) => { db = structuredClone(d); }, agent: { register: (a) => { agent = a; return () => off++; } } };
  const { default: mount } = await import('../dist/index.js'); const app = mount(shell); await new Promise((r) => setTimeout(r, 20));
  assert.match(titulo, /Luna/); assert.match(renderToString(React.createElement(app.Component)), /Luna.*v1\.0\.0/s);
  const go = (type, payload) => agent.dispatchAction({ type, payload });
  assert.match((await go('INTERPRET_DOG', { context: 'jugando', gestures: { boca: 'dientes' } })).message, /Pide distancia/);
  assert.equal((await go('INTERPRET_DOG', { context: 'marte' })).success, false); assert.equal((await go('SAY_TO_DOG', {})).success, false); assert.equal((await go('NADA')).success, false);
  assert.ok((await go('SET_DOG_PROFILE', { name: 'x'.repeat(99), age: 'raro', cues: { sit: 'plas', inventado: 'z' } })).success);
  assert.equal(agent.getSnapshot().dog.name.length, 24); assert.deepEqual(agent.getSnapshot().dog.cues, { sit: 'plas' }); assert.equal(agent.getSnapshot().dog.age, 'adulto');
  app.unmount(); await new Promise((r) => setTimeout(r, 20));
  assert.equal(db.dog.cues.sit, 'plas', 'guarda al cerrar'); assert.equal(db.settings.ajeno, 1, 'respeta campos del host'); assert.equal(off, 1); assert.deepEqual(L, {});
});
test('sin instancia, agente ni config también monta', async () => { const { default: mount } = await import('../dist/index.js'); const a = mount({ app: {}, notify() {}, assetUrl: (p) => p }); assert.ok(renderToString(React.createElement(a.Component))); a.unmount(); });
