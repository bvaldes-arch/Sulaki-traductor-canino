// Sulaki Traductor Canino — bundle ESM para el AppShell de KIMOS. Usa el React del host.
import { STATES, CONTEXTS, GESTURES, SOUNDS, interpret } from './engine.js';
import { INTENTS, toDog, norm } from './human.js';
import { Ear, Eye, useAssets, MAX_REC } from './ear.js';
import { Body } from './body.js';
import { Voice } from './voice.js';
import { speak, hush } from './platform.js';
import { whistle, pant, trim, playback, close as closeAudio } from './sounds.js';
import { BREEDS, CLASSES, MORPH, limits, guess, another } from './razas.js';
import { News, who, tellReading, tellPose, scene } from './relato.js';
import { EVIDENCE, GRADE, REVIEWED } from './ciencia.js';
import { APK_URL, QR } from './movil.js';
import { MAX_DOGS, blank, clean, cleanDog, empty, live, merge, sign, pack, unpack, accuracy } from './model.js';

// Mantener en sincronía con manifest.json (y con el catálogo raíz).
const APP_VERSION = '1.3.0';
const LEVEL = { baja: [1, 'Confianza baja'], media: [2, 'Confianza media'], alta: [3, 'Confianza alta'] };
const LOOK_GAP = 6e3; // silencio mínimo entre dos relatos de la cámara: mientras habla no puede oír al perro
const LOOKS = 5; // cuadros para reconocer la raza
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export default function mount(shell) {
  const React = globalThis.React;
  const h = React.createElement;
  useAssets((p) => shell.assetUrl(p));

  // ── Estado (closure: una copia por ventana) ───────────────────────────
  let model = empty();
  let ui = { tab: 'hablar', on: false, busy: false, status: 'Toca «Escuchar» y deja el equipo cerca del perro.', heard: false, read: null, asking: 'no', cue: null, log: [], ctx: '', gest: {}, seen: {}, cam: false, camText: '', rec: '', guess: null, err: '', loaded: false, dog: '', scan: null, maybe: null };
  let cfg = { voice: true, sounds: true };
  let ctxAt = 0, gestAt = 0, readAt = 0, alive = true, cam = null, video = null, lastRec = null, warned = false, talking = 0, draft = null;
  const voice = new Voice((p) => shell.assetUrl(p));
  const subs = new Set();
  const emit = () => subs.forEach((f) => f((n) => n + 1));
  const set = (p) => { if (!alive) return; ui = { ...ui, ...p }; emit(); };
  // El perro elegido es de esta ventana: dos personas pueden atender a perros distintos a la vez.
  const dog = () => { const l = live(model); return l.find((d) => d.id === ui.dog) || l[0]; };
  const mine = () => model.samples.filter((s) => s.dog === dog().id);
  const dogName = () => who(dog());
  const label = (d) => d.name || 'Sin nombre';
  const log = (who, text) => set({ log: [...ui.log, { id: newId(), who, text }].slice(-12) });

  // ── Guardado: leer, fusionar, escribir; en cadena para no cruzarse ────
  let timer = null, chain = Promise.resolve();
  const canSave = !!(shell.app && shell.app.instanceId) && !!shell.saveData;
  const sync = (write) => (chain = chain.then(async () => {
    if (!canSave) return;
    try {
      const { dog: _d, clearedAt: _c, ...raw } = (await shell.loadData()) || {}, old = _d && !raw.dogs ? { dog: _d, clearedAt: _c } : {}; // documentos 1.0: un solo perro
      const before = sign(model);
      model = merge(model, clean({ ...raw, ...old }));
      if (write) await shell.saveData({ ...raw, ...model });
      warned = false;
      if (sign(model) !== before || !ui.loaded) { title(); set({ loaded: true }); }
    } catch (e) {
      console.error('[sulaki]', e);
      if (write && !warned) { warned = true; shell.notify({ level: 'error', text: 'No se pudo guardar. Lo reintentaremos con el próximo cambio.' }); }
      if (!ui.loaded) set({ loaded: true });
    }
  }));
  const commit = (next) => { model = next; title(); emit(); clearTimeout(timer); timer = setTimeout(() => { timer = null; sync(true); }, 700); };
  const title = () => shell.window?.setTitle?.(dog().name ? `Sulaki: ${dog().name}` : 'Sulaki Traductor Canino');
  const putDog = (d) => commit({ ...model, dogs: [...model.dogs.filter((x) => x.id !== d.id), { ...d, updatedAt: Date.now() }] });
  /** Guarda lo escrito en el formulario antes de salir de él. */
  const flush = () => { const d = draft; draft = null; if (d) putDog(cleanDog(d, live(model).find((x) => x.id === d.id) || blank(d.id))); };
  function pick(id) { if (id === dog().id) return set({ maybe: null }); flush(); if (ui.scan?.on && ui.scan.own) stopCam(); news = new News(); looks = null; set({ dog: id, read: null, asking: 'no', gest: {}, maybe: null, scan: null }); title(); }
  function addDog(d = {}) {
    if (live(model).length >= MAX_DOGS) return null;
    flush(); const n = cleanDog(d, blank(`perro-${newId()}`)); putDog(n); pick(n.id); return n;
  }
  function removeDog(id) { draft = null; putDog({ ...model.dogs.find((d) => d.id === id), gone: true }); commit(merge(model, model)); pick(live(model)[0].id); set({ dog: live(model)[0].id, read: null, gest: {}, maybe: null, scan: null }); title(); }
  sync(false);
  const poll = setInterval(() => { if (document.visibilityState !== 'hidden' && !timer) sync(false); }, 30000);

  // ── Voz: calla el micrófono mientras habla para no oírse a sí misma ───
  let queue = Promise.resolve();
  const aloud = (fn) => (talking++, queue = queue.then(async () => {
    if (!alive) return;
    ear.mute(true);
    try { await fn(); } catch (e) { console.error('[sulaki]', e); } finally { ear.mute(false); }
  }).finally(() => { talking--; readAt = Date.now(); }));

  // ── Perro → humano ────────────────────────────────────────────────────
  const gestures = () => ({ ...ui.seen, ...ui.gest }); // lo que marca la persona manda sobre la cámara
  let news = new News(), looks = null;
  const say = (text) => cfg.voice && aloud(() => speak(text));
  function show(ev) {
    if (Date.now() - gestAt > 90e3) ui.gest = {};
    if (Date.now() - ctxAt > 600e3) ui.ctx = '';
    const d = dog(), samples = mine().map((s) => ({ ...s, emb: s.emb ? unpack(s.emb) : null }));
    const r = interpret({ type: ev?.type, feats: ev?.feats, emb: ev?.emb, context: ui.ctx, gestures: gestures(), samples, dog: d, cap: accuracy(samples).cap });
    if (!r) return null;
    const s = STATES[r.state], line = s.say[Math.floor(Math.random() * s.say.length)], seen = { type: ev?.type, feats: ev?.feats, gestures: gestures() }, full = tellReading(d, { ...r, say: line }, seen);
    readAt = Date.now();
    news.mark(ui.seen, readAt);
    set({ read: { ...r, dog: d.id, say: line, scene: scene(d, seen), full, type: ev?.type || null, emb: ev?.emb || null }, asking: 'si', tab: ui.tab === 'gestos' ? 'hablar' : ui.tab }); // no saca a nadie de un formulario a medias
    log('perro', full); say(full);
    return ui.read;
  }
  function confirmAs(state) {
    const r = ui.read; if (!r || ui.asking === 'hecho') return;
    commit(merge({ ...model, samples: [...model.samples, { id: newId(), dog: r.dog, state, pred: r.state, type: r.type, t: Date.now(), emb: r.emb ? pack(Array.from(r.emb)) : null }] }, model));
    set({ asking: 'hecho' });
  }

  // ── Micrófono ─────────────────────────────────────────────────────────
  const levels = new Float32Array(60); let canvas = null;
  function draw() {
    if (!canvas || !canvas.clientWidth) return;
    const d = globalThis.devicePixelRatio || 1, w = (canvas.width = canvas.clientWidth * d), H = (canvas.height = 48 * d), g = canvas.getContext('2d'), s = w / 60;
    g.fillStyle = getComputedStyle(canvas).color;
    levels.forEach((v, i) => { const y = Math.max(3 * d, Math.min(1, Math.sqrt(v) * 1.8) * H); g.fillRect(i * s + s * 0.2, (H - y) / 2, s * 0.6, y); });
  }
  const ear = new Ear({
    onLevel: (v) => { levels.copyWithin(0, 1); levels[59] = v; draw(); },
    onLive: (d) => { if ((d > 0.3) !== ui.heard) set({ heard: d > 0.3, status: d > 0.3 ? `Se oye a ${dogName()}…` : 'Escuchando…' }); },
    onEvent: show,
  });
  const micError = (e) => (e.name === 'NotAllowedError' ? 'Sin permiso para usar el micrófono. Actívalo en los ajustes del equipo o del navegador.' : e.name === 'NotFoundError' ? 'No se encontró ningún micrófono.' : !navigator.mediaDevices ? 'El micrófono necesita una conexión segura (HTTPS).' : 'No se pudo iniciar la escucha. Vuelve a intentarlo.');
  async function setListening(on) {
    if (ui.busy) return;
    set({ busy: true });
    try {
      if (on) { set({ status: 'Preparando el oído…' }); await ear.start(); if (!alive) return ear.stop(); set({ status: 'Escuchando…' }); }
      else { ear.stop(); levels.fill(0); draw(); set({ status: 'Escucha en pausa.', heard: false }); }
    } catch (e) { console.error('[sulaki]', e); ear.stop(); set({ status: micError(e) }); }
    set({ busy: false, on: !!ear.on });
  }
  const onHide = () => { if (document.hidden) { if (ui.rec === 'on' || ui.rec === 'abre') cancelRec(); if (ear.on) setListening(false); stopCam(); } };
  document.addEventListener('visibilitychange', onHide);

  // ── Cámara: postura, cola y movimiento ────────────────────
  const eye = new Eye();
  function stopCam() { if (cam) { cam.getTracks().forEach((t) => t.stop()); cam = null; } if (video) { video.srcObject = null; video.remove(); video = null; } looks = null; if (alive && (ui.cam || Object.keys(ui.seen).length)) set({ cam: false, camText: '', seen: {}, maybe: null, scan: ui.scan?.on ? null : ui.scan }); }
  const setGest = (g) => { gestAt = Date.now(); set({ gest: g }); };
  const names = (g) => Object.entries(g).map(([p, v]) => (p === 'cola' ? 'cola ' : '') + GESTURES[p].o[v][0].toLowerCase()).join(', ');
  async function startCam() {
    if (ui.cam || ui.camText === 'Abriendo la cámara…') return;
    set({ camText: 'Abriendo la cámara…' });
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (!alive) { s.getTracks().forEach((t) => t.stop()); return; }
      cam = s; video = Object.assign(document.createElement('video'), { playsInline: true, muted: true, className: 'tc-video', srcObject: s });
      set({ cam: true, camText: 'Apunta a todo el cuerpo del perro, de lado.' }); await video.play();
      const body = new Body(); let prev = null, lost = 0; news = new News();
      while (cam === s) {
        const t = performance.now();
        if (video.paused) await video.play().catch(() => {}); // se pausa al cambiar de pestaña
        if (cam !== s) break;
        if (video.videoWidth) {
          const r = await eye.look(video); if (cam !== s) break;
          if (ui.scan?.on) { if (!(await scanFrame(r, (lost += r.dog > 0.3 ? 0 : 1)))) { if (cam !== s) break; await new Promise((k) => setTimeout(k, 150)); continue; } lost = 0; if (cam !== s) break; }
          const seen = r.dog > 0.3 ? body.push(t, r.kp, video.videoWidth / video.videoHeight, r.posture) : body.push(t, [], 1, null);
          if (r.posture && r.posture === prev) seen.postura = r.posture;
          prev = r.posture;
          const text = r.dog <= 0.3 ? 'Apunta a todo el cuerpo del perro, de lado.' : Object.keys(seen).length ? `Veo: ${names(seen)}.` : 'Veo un perro. Encuadra todo su cuerpo, de lado.';
          if (text !== ui.camText || JSON.stringify(seen) !== JSON.stringify(ui.seen)) {
            set({ seen, camText: text });
          }
          narrate(seen); if (r.dog > 0.3) whichDog(r.breed);
        }
        await new Promise((k) => setTimeout(k, Math.max(20, 110 - (performance.now() - t))));
      }
    } catch (e) { console.error('[sulaki]', e); stopCam(); set({ cam: false, camText: e.name === 'NotAllowedError' ? 'Sin permiso para usar la cámara. Marca los gestos a mano.' : 'La cámara no está disponible. Marca los gestos a mano.' }); }
  }

  /** Cuenta en voz alta lo nuevo que ve. Calla si ya habla, si el perro está sonando o si se graba a la persona. */
  function narrate(seen) {
    const now = Date.now(), f = news.fresh(seen, now);
    if (!f.length || talking || ui.heard || ui.rec || ui.scan?.on || now - readAt < LOOK_GAP) return;
    if (f.some((k) => k !== 'postura') || ui.ctx || Object.keys(ui.gest).length) { if (show(null)) return; }
    const t = seen.postura ? tellPose(dog(), seen.postura) : scene(dog(), { gestures: seen }); news.mark(seen, now); readAt = now; log('perro', t); say(t);
  }
  /** Con varios perros, avisa si la cámara parece ver a otro. Nunca cambia sin preguntar. */
  function whichDog(p) {
    if (live(model).length < 2 || ui.maybe === 'no') return;
    looks = looks ? looks.map((v, i) => v * 0.9 + p[i] * 0.1) : Array.from(p);
    const o = another(looks, live(model), dog())?.id || null; if (o !== ui.maybe) set({ maybe: o });
  }

  // ── Raza y cuerpo por imagen ──────────────────────────────────────────
  function scanEnd(sum, n) { set({ scan: { dog: dog().id, res: n ? guess(sum.map((v) => v / n)) : null, none: !n } }); }
  /** Suma un cuadro; devuelve true al terminar. */
  async function scanFrame(r, lost) {
    const c = ui.scan, v = await eye.breed(video, video.videoWidth, video.videoHeight, r); if (ui.scan !== c || !c.on) return true;
    if (v) { const sum = c.sum ? c.sum.map((x, i) => x + v[i]) : v, n = c.n + 1; if (n < LOOKS) { set({ scan: { ...c, sum, n } }); return false; } scanEnd(sum, n); } else if (lost < 60) return false; else scanEnd(null, 0);
    if (c.own) stopCam(); return true;
  }
  function scanCam() { if (ui.scan?.on) return; set({ scan: { on: true, own: !ui.cam, sum: null, n: 0 } }); if (!ui.cam) startCam().then(() => { if (alive && ui.scan?.on) set({ scan: { err: 'No se pudo usar la cámara. Prueba con una foto.' } }); }); }
  async function scanPhoto(file) {
    if (!file) return;
    if (ui.scan?.on) { if (ui.scan.own) stopCam(); }
    const c = { busy: true }, id = dog().id; set({ scan: c });
    try { const b = await createImageBitmap(file), v = await eye.breed(b, b.width, b.height); b.close(); if (ui.scan === c && dog().id === id) scanEnd(v, v ? 1 : 0); }
    catch (e) { console.error('[sulaki]', e); if (ui.scan === c) set({ scan: { err: 'No se pudo leer esa foto. Prueba con otra en JPG o PNG.' } }); }
  }

  // ── Humano → perro ────────────────────────────────────────────────────
  function tell(text, rec = null, picked = false) {
    const msg = String(text ?? '').trim().slice(0, 200), r = toDog(msg, dog()); if (!r) return null;
    lastRec = rec; set({ cue: { ...r, own: !!rec, heard: rec && !picked ? msg : '' }, err: '', guess: null }); log('humano', msg); play(r, rec && r.literal ? rec : null);
    return r;
  }
  /** Orden fija: silbo propio y después la palabra que ya conoce. Así aprende el silbo por asociación. */
  function play(r, own = null) {
    aloud(async () => {
      if (r.signal && cfg.sounds) { await whistle(r.signal); if (r.signal === 'jugar') await pant(); }
      if (own) return playback(own);
      const call = dog().name && !r.literal ? `${dog().name}, ` : '';
      for (let i = 0; i < r.repeat && alive; i++) await speak(i ? r.cue : call + r.cue, r);
    });
  }
  let recId = 0;
  function cancelRec() { recId++; ear.recStop(); set({ rec: '' }); }
  async function record() {
    if (ui.rec === 'on') return finishRec();
    if (ui.rec) return;
    hush(); const id = ++recId; set({ rec: 'abre', err: '', guess: null });
    try { await ear.recStart(finishRec); if (id !== recId || !ear.rec) return; set({ rec: 'on' }); }
    catch (e) { console.error('[sulaki]', e); ear.close(); set({ rec: '', on: false, err: micError(e) }); }
  }
  async function finishRec() {
    if (ui.rec !== 'on') return;
    const id = recId, audio = trim(ear.recStop());
    if (!audio) return set({ rec: '', err: 'No se oyó tu voz. Acerca el teléfono y vuelve a grabar.' });
    set({ rec: 'traduce' });
    try {
      const r = await voice.transcribe(audio, Object.values(dog().cues)); if (!alive || id !== recId) return;
      if (!r.text) set({ err: 'No se entendió el audio. Graba otra vez o escríbelo.' });
      else if (r.sure) tell(r.text, audio);
      else { lastRec = audio; set({ guess: r }); }
    } catch (e) { console.error('[sulaki]', e); if (alive && id === recId) { lastRec = audio; set({ guess: { pick: true } }); } }
    if (alive && id === recId) set({ rec: '' });
  }

  // ── Configuración, documentos y agente ────────────────────────────────
  const offs = [];
  const applyCfg = (c) => { cfg = { voice: c?.voice !== false, sounds: c?.sounds !== false }; if (!cfg.voice) hush(); emit(); };
  if (shell.config?.get) { Promise.resolve(shell.config.get()).then((c) => alive && applyCfg(c)).catch((e) => console.error(e)); offs.push(shell.config.onChange?.(applyCfg)); }
  if (shell.documents) {
    offs.push(shell.documents.onSerialize?.(() => ({ model })));
    // Restaurar es una decisión explícita: se marca como lo más reciente.
    offs.push(shell.documents.onLoad?.((d) => { const m = clean(d?.model || d), t = Date.now(); m.dogs.forEach((x) => { x.updatedAt = t; }); draft = null; commit(m); }));
  }
  if (shell.agent?.register) {
    const ctxIds = Object.keys(CONTEXTS), dogArg = { type: 'string', description: 'Nombre del perro. Sin él, el que está elegido.' };
    const profile = { name: { type: 'string' }, sex: { type: 'string', enum: ['macho', 'hembra'] }, age: { type: 'string', enum: ['adulto', 'cachorro'] }, breed: { type: 'string', enum: Object.keys(BREEDS) }, ...Object.fromEntries(Object.entries(MORPH).map(([k, v]) => [k, { type: 'string', enum: Object.keys(v) }])), cues: { type: 'object', properties: Object.fromEntries(INTENTS.map((i) => [i.id, { type: 'string' }])) } };
    const parts = Object.fromEntries(Object.entries(GESTURES).map(([k, g]) => [k, { type: 'string', enum: Object.keys(g.o) }]));
    offs.push(shell.agent.register({
      label: 'Sulaki Traductor Canino',
      description: 'Interpreta el estado probable de un perro a partir de gestos y situación, y convierte frases humanas en señales que el perro puede entender. No diagnostica.',
      tools: [
        { name: 'INTERPRET_DOG', description: 'Interpreta al perro según la situación y los gestos observados. Devuelve estado, confianza y motivos.', inputSchema: { type: 'object', properties: { dog: dogArg, context: { type: 'string', enum: ctxIds }, gestures: { type: 'object', properties: parts } } } },
        { name: 'SAY_TO_DOG', description: 'Convierte una frase humana en una señal y la dice en voz alta en este equipo.', inputSchema: { type: 'object', properties: { dog: dogArg, text: { type: 'string' } }, required: ['text'] } },
        { name: 'SET_DOG_PROFILE', description: 'Cambia nombre, sexo, edad, raza, cuerpo o las palabras que el perro ya conoce.', inputSchema: { type: 'object', properties: { dog: dogArg, ...profile } } },
        { name: 'ADD_DOG', description: 'Inscribe otro perro y lo deja elegido.', inputSchema: { type: 'object', properties: profile, required: ['name'] } },
      ],
      getSnapshot: () => ({ version: APP_VERSION, dog: dog(), dogs: live(model).map((d) => ({ name: d.name, breed: d.breed, confirmedReadings: model.samples.filter((s) => s.dog === d.id).length })), confirmedReadings: mine().length, measuredAccuracy: accuracy(mine()), scienceReviewed: REVIEWED, listening: ui.on, watching: ui.cam, context: ui.ctx || null, gestures: gestures(), lastReading: ui.read ? { state: ui.read.state, name: STATES[ui.read.state].name, confidence: ui.read.level, why: ui.read.why, narration: ui.read.full, tip: STATES[ui.read.state].tip } : null, contexts: Object.fromEntries(ctxIds.map((k) => [k, CONTEXTS[k].label])) }),
      dispatchAction: async ({ type, payload }) => {
        const p = payload && typeof payload === 'object' ? payload : {};
        if (type === 'ADD_DOG') {
          if (!String(p.name ?? '').trim()) return { success: false, error: 'Falta el nombre.' };
          const n = addDog(p); return n ? { success: true, message: `${n.name} ya está en la lista.` } : { success: false, error: `Hay un máximo de ${MAX_DOGS} perros.` };
        }
        if (p.dog) {
          const f = live(model).filter((d) => norm(d.name) === norm(p.dog)); if (f.length !== 1) return { success: false, error: f.length ? `Hay varios perros llamados ${p.dog}.` : `No hay ningún perro llamado ${p.dog}.` };
          pick(f[0].id);
        }
        if (type === 'INTERPRET_DOG') {
          if (p.context && !Object.hasOwn(CONTEXTS, p.context)) return { success: false, error: `Situación desconocida: ${p.context}` };
          const g = Object.fromEntries(Object.entries(p.gestures || {}).filter(([k, v]) => Object.hasOwn(GESTURES, k) && Object.hasOwn(GESTURES[k].o, v)));
          if (p.context) { ctxAt = Date.now(); set({ ctx: p.context }); }
          if (Object.keys(g).length) setGest(g);
          const r = show(null);
          return r ? { success: true, message: `${STATES[r.state].name} (confianza ${r.level}). Por: ${r.why.join(', ')}. ${STATES[r.state].tip}` } : { success: false, error: 'Falta al menos una situación o un gesto.' };
        }
        if (type === 'SAY_TO_DOG') { const r = tell(p.text ?? ''); return r ? { success: true, message: `Señal «${r.cue}», tono ${r.toneName}. ${r.body}` } : { success: false, error: 'Falta el texto.' }; }
        if (type === 'SET_DOG_PROFILE') { flush(); putDog(cleanDog({ ...p, cues: { ...dog().cues, ...(p.cues || {}) } }, dog())); return { success: true, message: 'Perfil actualizado.' }; }
        return { success: false, error: `Acción desconocida: ${type}` };
      },
    }));
  }

  // ── Interfaz ──────────────────────────────────────────────────────────
  const btn = (label, onClick, cls = '', p = {}) => h('button', { type: 'button', className: `tc-btn ${cls}`, onClick, ...p }, label);
  const chip = (label, on, onClick, key) => h('button', { key, type: 'button', className: 'tc-chip', 'aria-pressed': on, onClick }, label);

  function Reading() {
    const r = ui.read; if (!r) return null;
    const s = STATES[r.state], [n, label] = LEVEL[r.level];
    return h('div', { className: `tc-read${s.care ? ' tc-care' : ''}`, 'aria-live': 'polite' },
      h('p', { className: 'tc-kind' }, `${r.type ? SOUNDS[r.type] : 'Gestos'} de ${dogName()}: ${s.name.toLowerCase()}`),
      r.scene && h('p', null, r.scene),
      h('p', { className: 'tc-say' }, `«${r.say}»`),
      h('p', { className: 'tc-conf' }, [1, 2, 3].map((i) => h('i', { key: i, className: i <= n ? 'on' : '' })), label),
      h('p', { className: 'tc-why' }, `Por: ${r.why.join(', ') || 'indicios débiles'}.${r.alt && r.level !== 'alta' ? ` También podría ser: ${STATES[r.alt].name.toLowerCase()}.` : ''}`),
      h('p', { className: 'tc-tip' }, s.tip),
      ui.asking === 'hecho' ? h('p', { className: 'tc-note' }, `Anotado. Se tendrá en cuenta con ${dogName()}.`)
        : ui.asking === 'otra' ? h('div', { className: 'tc-chips' }, Object.entries(STATES).filter(([k]) => k !== r.state).map(([k, v]) => chip(v.name, false, () => confirmAs(k), k)))
          : h('div', { className: 'tc-chips' }, chip('Acertó', false, () => confirmAs(r.state), 'y'), chip('Era otra cosa', false, () => set({ asking: 'otra' }), 'n'), cfg.voice && chip('Oír otra vez', false, () => say(r.full), 'o')));
  }
  function View() {
    const box = React.useRef(null);
    React.useEffect(() => { if (video && box.current) { box.current.append(video); video.play().catch(() => {}); } }, [ui.cam]);
    return ui.cam ? h('div', { ref: box, className: 'tc-view' }) : null;
  }
  /** Elegir perro: solo aparece si hay más de uno. */
  function Pick() {
    const l = live(model), m = l.find((d) => d.id === ui.maybe); if (l.length < 2) return null;
    return h(React.Fragment, null,
      h('div', { className: 'tc-chips', role: 'group', 'aria-label': '¿Con quién estás?', 'data-t': 'pick' }, l.map((d) => chip(label(d), d.id === dog().id, () => pick(d.id), d.id))),
      m && h('div', { className: 'tc-cue', role: 'status', 'data-t': 'maybe' }, h('p', { className: 'tc-kind' }, `Parece que la cámara ve a ${label(m)}, no a ${label(dog())}.`), h('div', { className: 'tc-chips' }, chip(`Es ${label(m)}`, false, () => pick(m.id), 'a'), chip(`Es ${label(dog())}`, false, () => set({ maybe: 'no' }), 'b'))));
  }
  function Talk() {
    const [txt, setTxt] = React.useState('');
    const ref = React.useRef(null), end = React.useRef(null);
    React.useEffect(() => { canvas = ref.current; draw(); const o = new ResizeObserver(draw); o.observe(ref.current); return () => { o.disconnect(); canvas = null; }; }, []);
    React.useEffect(() => { const e = end.current; if (e) e.scrollTop = e.scrollHeight; }, [ui.log.length]);
    const n = Object.keys(ui.gest).length, c = ui.cue, g = ui.guess;
    return h('div', { className: 'tc-two' },
      h('section', { className: 'tc-card' },
        h('h2', null, `${dog().name || (dog().sex === 'hembra' ? 'Tu perra' : 'Tu perro')} dice`),
        h(Pick),
        h(View),
        ui.camText && h('p', { className: 'tc-status', role: 'status', 'data-t': 'cam' }, ui.camText),
        h('canvas', { ref, className: 'tc-wave', 'aria-hidden': true }),
        h('p', { className: 'tc-status', role: 'status', 'data-t': 'ear' }, ui.status),
        h(Reading),
        h('div', { className: 'tc-row' },
          btn(ui.on ? 'Dejar de escuchar' : 'Escuchar', () => setListening(!ui.on), ui.on ? '' : 'tc-main', { disabled: ui.busy || !!ui.rec, 'data-t': 'listen' }),
          btn(ui.cam ? 'Dejar de mirar' : 'Mirar', () => (ui.cam ? stopCam() : startCam()), ui.cam ? '' : 'tc-main', { 'data-t': 'look' })),
        h('label', { className: 'tc-f' }, '¿Qué está pasando?',
          h('select', { value: ui.ctx, 'data-t': 'ctx', onChange: (e) => { ctxAt = Date.now(); set({ ctx: e.target.value }); } }, h('option', { value: '' }, 'No lo sé'), Object.entries(CONTEXTS).map(([k, v]) => h('option', { key: k, value: k }, v.label)))),
        btn(n ? `Gestos marcados a mano (${n})` : 'Marcar gestos a mano', () => set({ tab: 'gestos' }), 'tc-fit')),
      h('section', { className: 'tc-card' },
        h('h2', null, 'Tú le dices'),
        c && h('div', { className: 'tc-cue', 'aria-live': 'polite' }, c.heard && h('p', { className: 'tc-note' }, `Entendí: «${c.heard}»`), h('p', { className: 'tc-kind' }, `Tono ${c.toneName}`), h('p', { className: 'tc-say' }, `«${c.cue}»`), h('p', null, c.body), c.note && h('p', { className: 'tc-note' }, c.note),
          h('div', { className: 'tc-chips' }, chip('Repetir', false, () => play(c, c.literal ? lastRec : null), 'r'), c.own && lastRec && !c.literal && chip('Repetir con mi voz', false, () => play({ ...c, repeat: 1 }, lastRec), 'v'))),
        btn(ui.rec === 'on' ? 'Detener y traducir' : ui.rec === 'traduce' ? 'Traduciendo tu audio…' : ui.rec ? 'Abriendo el micrófono…' : 'Grabar un audio', record, `tc-main${ui.rec === 'on' ? ' tc-rec' : ''}`, { disabled: ui.busy || (!!ui.rec && ui.rec !== 'on'), 'data-t': 'rec' }),
        ui.rec === 'on' && h('p', { className: 'tc-note', role: 'status' }, `Habla ahora. Se detiene a los ${MAX_REC} segundos.`),
        ui.rec === 'traduce' && !voice.used && h('p', { className: 'tc-note', role: 'status' }, 'La primera vez se prepara el dictado y tarda más. En KIMOS se descargan 38 MB, una sola vez.'),
        g?.pick && h('div', { className: 'tc-cue' }, h('p', { className: 'tc-kind' }, 'El dictado no está disponible. ¿Qué le dijiste?'), h('p', { className: 'tc-note' }, 'Elige el mensaje. Tu grabación sigue aquí. El dictado necesita internet la primera vez.'), h('div', { className: 'tc-chips' }, INTENTS.map((i) => chip(i.cue, false, () => tell(i.heard[0], lastRec, true), i.id)))),
        g && !g.pick && h('div', { className: 'tc-cue' }, h('p', { className: 'tc-kind' }, 'No se oyó bien. ¿Qué dijiste?'), h('div', { className: 'tc-chips' }, [g.maybe, g.text].filter((t, i, a) => t && a.indexOf(t) === i).map((t) => chip(`«${t}»`, false, () => tell(t, lastRec), t)), chip('Grabar otra vez', false, record, '_'))),
        h('form', { className: 'tc-row', onSubmit: (e) => { e.preventDefault(); if (tell(txt)) setTxt(''); } },
          h('input', { value: txt, onChange: (e) => setTxt(e.target.value), maxLength: 200, placeholder: 'O escribe algo para tu perro', 'aria-label': 'Mensaje para tu perro', autoComplete: 'off' }),
          h('button', { className: 'tc-btn tc-fit' }, 'Decir')),
        ui.err && h('p', { className: 'tc-err', role: 'alert' }, ui.err),
        h('div', { className: 'tc-log', ref: end }, ui.log.length ? ui.log.map((l) => h('p', { key: l.id, className: `tc-${l.who}` }, l.text)) : h('p', { className: 'tc-note' }, 'La conversación aparece aquí y no se guarda.'))));
  }
  function Gestures() {
    return h('section', { className: 'tc-card tc-wide' },
      h('h2', null, '¿Qué ves en su cuerpo?'),
      h('p', { className: 'tc-note' }, 'La cámara reconoce la postura, la altura de la cola y el movimiento. La reverencia, las orejas, la boca y la mirada las marcas tú. Lo que marcas aquí manda durante 90 segundos.'),
      limits(dog()).map((t) => h('p', { key: t, className: 'tc-note' }, t)),
      Object.entries(GESTURES).map(([p, d]) => h('fieldset', { key: p }, h('legend', null, d.label), h('div', { className: 'tc-chips' }, Object.entries(d.o).map(([k, [t]]) => chip(t, ui.gest[p] === k, () => { const g = { ...ui.gest }; if (g[p] === k) delete g[p]; else g[p] = k; setGest(g); }, k))))),
      h('div', { className: 'tc-row tc-foot' }, btn('Borrar', () => setGest({})), btn('Interpretar', () => { if (!show(null)) shell.notify({ level: 'info', text: 'Marca al menos un gesto, o elige la situación en Conversar.' }); }, 'tc-main')));
  }
  /** Resultado de mirar al perro: raza o referencia más cercana, y el cuerpo que sugiere. */
  function Looks({ use }) {
    const c = ui.scan, file = React.useRef(null), r = c?.res;
    const name = (id) => BREEDS[id].name, pc = (p) => `${Math.round(p * 100)} %`, bits = r && Object.entries(r.body), [a, ...rest] = r ? r.top : [];
    const plain = (k, v) => `${{ size: 'tamaño', ears: 'orejas', tail: 'cola', skull: 'hocico' }[k]} ${MORPH[k][v].replace(/ \(.*/, '').toLowerCase()}`;
    return h('div', { className: 'tc-scan' },
      h('h2', null, 'Reconocer su raza'),
      !c && h('p', { className: 'tc-note' }, `Mira su cuerpo y busca entre ${new Set(CLASSES).size} razas la que más se le parece. Mejor de lado, entero y con buena luz.`),
      c?.on && h(React.Fragment, null, h(View), h('p', { className: 'tc-status', role: 'status' }, c.n ? `Mirando… ${c.n} de ${LOOKS}` : ui.cam ? 'Apunta a todo el cuerpo del perro, de lado.' : ui.camText)),
      c?.busy && h('p', { className: 'tc-status', role: 'status' }, 'Mirando la foto…'),
      c?.none && h('p', { className: 'tc-err', role: 'alert' }, 'No se vio ningún perro. Acércate, busca más luz o prueba con otra foto.'),
      c?.err && h('p', { className: 'tc-err', role: 'alert' }, c.err),
      r && h('div', { className: 'tc-cue', 'aria-live': 'polite', 'data-t': 'breedres' },
        h('p', { className: 'tc-kind' }, r.sure ? 'Se parece mucho a' : 'Referencia más cercana'),
        h('p', { className: 'tc-say' }, name(a.id)),
        h('p', null, `Parecido: ${pc(a.p)}.${rest.some((x) => x.p >= 0.05) ? ` También: ${rest.filter((x) => x.p >= 0.05).map((x) => `${name(x.id)} (${pc(x.p)})`).join(', ')}.` : ''}`),
        bits.some(([, v]) => v) && h('p', null, `Cuerpo que sugiere la imagen: ${bits.filter(([, v]) => v).map(([k, v]) => plain(k, v)).join(', ')}.`),
        h('p', { className: 'tc-note' }, `${r.sure ? '' : 'Puede ser mestizo o de una raza que la app no conoce. '}Es un parecido visual, no una prueba genética.`),
        h('div', { className: 'tc-chips' },
          chip(`Es ${name(a.id)}`, false, () => use({ breed: a.id, near: '', ...Object.fromEntries(Object.keys(MORPH).map((k) => [k, BREEDS[a.id][k]])) }), 'a'),
          chip('Es mestizo o de otra raza', false, () => use({ breed: 'mestizo', near: a.id, ...Object.fromEntries(bits.filter(([, v]) => v)) }), 'b'))),
      h('input', { ref: file, type: 'file', accept: 'image/*', hidden: true, 'data-t': 'photo', onChange: (e) => { const f = e.target.files[0]; e.target.value = ''; scanPhoto(f); } }),
      h('div', { className: 'tc-row' },
        c?.on ? btn('Cancelar', () => (c.own ? stopCam() : set({ scan: null }))) : btn(r || c?.none ? 'Mirar otra vez' : 'Usar la cámara', scanCam, r ? '' : 'tc-main', { disabled: !!c?.busy, 'data-t': 'scan' }),
        btn('Elegir una foto', () => file.current.click(), '', { disabled: !!c?.busy })));
  }
  function Dogs() {
    const l = live(model), m = dog();
    return h('div', { className: 'tc-stack' },
      h('section', { className: 'tc-card tc-wide' },
        h('h2', null, l.length > 1 ? `Mis perros (${l.length})` : 'Mis perros'),
        h('div', { className: 'tc-chips', role: 'group', 'aria-label': 'Perro elegido', 'data-t': 'dogs' }, l.map((d) => chip(`${label(d)}${d.breed && d.breed !== 'mestizo' ? `, ${BREEDS[d.breed].name}` : ''}`, d.id === m.id, () => pick(d.id), d.id))),
        l.length < MAX_DOGS ? btn('Añadir otro perro', () => { addDog(); setTimeout(() => document.querySelector('.kimos-sulaki input[name=nombre]')?.focus(), 50); }, 'tc-fit', { 'data-t': 'add' }) : h('p', { className: 'tc-note' }, `Puedes tener hasta ${MAX_DOGS} perros en cada documento.`),
        h('p', { className: 'tc-note' }, 'Cada perro guarda su raza, sus palabras y lo que la app aprende de él.')),
      h(Dog, { key: m.id }));
  }
  function Dog() {
    const [d, setD] = React.useState(dog());
    const n = mine().length, a = accuracy(mine()), [ask, setAsk] = React.useState(''), several = live(model).length > 1;
    React.useEffect(() => { setD(dog()); draft = null; }, [dog().updatedAt]);
    const edit = (p) => { draft = { ...d, ...p }; setD(draft); };
    const use = (p) => { draft = { ...d, ...p }; flush(); set({ scan: null }); shell.notify({ level: 'success', text: 'Raza y cuerpo guardados. Puedes corregirlos abajo.' }); };
    return h('form', { className: 'tc-card tc-wide', onSubmit: (e) => { e.preventDefault(); draft = d; flush(); shell.notify({ level: 'success', text: 'Perfil guardado.' }); } },
      h('h2', null, d.name ? `Perfil de ${d.name}` : 'Perfil'),
      h('div', { className: 'tc-grid' },
        h('label', { className: 'tc-f' }, 'Nombre', h('input', { name: 'nombre', value: d.name, maxLength: 24, autoComplete: 'off', onChange: (e) => edit({ name: e.target.value }) })),
        h('label', { className: 'tc-f' }, 'Sexo', h('select', { value: d.sex, 'data-t': 'sex', onChange: (e) => edit({ sex: e.target.value }) }, h('option', { value: '' }, 'Sin indicar'), h('option', { value: 'macho' }, 'Macho'), h('option', { value: 'hembra' }, 'Hembra'))),
        h('label', { className: 'tc-f' }, 'Edad', h('select', { value: d.age, onChange: (e) => edit({ age: e.target.value }) }, h('option', { value: 'adulto' }, 'Adulto'), h('option', { value: 'cachorro' }, 'Cachorro')))),
      h(Looks, { use }),
      h('h2', null, 'Raza y cuerpo'),
      h('div', { className: 'tc-grid' },
        h('label', { className: 'tc-f' }, 'Raza', h('select', { value: d.breed, 'data-t': 'breed', onChange: (e) => { const b = BREEDS[e.target.value]; edit({ breed: e.target.value, near: '', ...(b ? Object.fromEntries(Object.keys(MORPH).map((k) => [k, b[k]])) : {}) }); } }, h('option', { value: '' }, 'Sin indicar'), Object.entries(BREEDS).map(([k, b]) => h('option', { key: k, value: k }, b.name)))),
        [['size', 'Tamaño'], ['ears', 'Orejas'], ['tail', 'Cola'], ['skull', 'Hocico']].map(([k, t]) => h('label', { key: k, className: 'tc-f' }, t, h('select', { value: d[k], 'data-t': k, onChange: (e) => edit({ [k]: e.target.value }) }, Object.entries(MORPH[k]).map(([v, n]) => h('option', { key: v, value: v }, n)))))),
      d.near && h('p', { className: 'tc-note', 'data-t': 'near' }, `Referencia más cercana: ${BREEDS[d.near].name}.`),
      BREEDS[d.breed]?.origin && h('p', { className: 'tc-note' }, `${BREEDS[d.breed].name}. Origen: ${BREEDS[d.breed].origin}. Función original: ${BREEDS[d.breed].job}.`),
      limits(d).map((t) => h('p', { key: t, className: 'tc-note' }, t)),
      h('h2', null, 'Palabras que ya conoce'),
      h('p', { className: 'tc-note' }, 'Si usas otra palabra, escríbela. La app dirá la tuya.'),
      h('div', { className: 'tc-grid' }, INTENTS.map((i) => h('label', { key: i.id, className: 'tc-f' }, i.cue.replace(/[¡!]/g, ''), h('input', { name: i.id, placeholder: i.cue, maxLength: 30, value: d.cues[i.id] || '', onChange: (e) => edit({ cues: { ...d.cues, [i.id]: e.target.value } }) })))),
      h('div', { className: 'tc-row' }, h('button', { className: 'tc-btn tc-main tc-fit' }, 'Guardar')),
      h('h2', null, 'Lo aprendido'),
      h('p', { className: 'tc-note' }, n ? `${n} ${n > 1 ? 'lecturas confirmadas' : 'lectura confirmada'}. Ajustan las siguientes.` : 'Aún no hay lecturas confirmadas. Responde «Acertó» o «Era otra cosa» después de cada lectura.'),
      a.n > 0 && h('p', { 'data-t': 'acc' }, `Acierto con ${dogName()}: ${a.hits} de ${a.n}${a.n < 8 ? '. Son pocas respuestas para sacar conclusiones.' : a.cap ? '. Es bajo: por ahora todas las lecturas saldrán con confianza baja.' : '.'}`),
      ask ? h('div', { className: 'tc-row' }, btn('Cancelar', () => setAsk(''), 'tc-fit'), btn(ask === 'todo' ? `Quitar a ${label(dog())} y lo aprendido, para todo el equipo` : `Borrar ${n} para todo el equipo`, () => { if (ask === 'todo') removeDog(d.id); else { flush(); putDog({ ...dog(), clearedAt: Date.now() }); commit(merge(model, model)); setAsk(''); } }, 'tc-danger tc-fit'))
        : (n > 0 || several) && h('div', { className: 'tc-row' }, n > 0 && btn('Borrar lo aprendido', () => setAsk('datos'), 'tc-fit'), several && btn('Quitar este perro', () => setAsk('todo'), 'tc-fit', { 'data-t': 'remove' })),
      h('p', { className: 'tc-note' }, 'La app interpreta emociones probables, no pensamientos. No sustituye a un veterinario ni a un educador canino, y no sirve para decidir si es seguro acercarse a un perro. La raza tampoco dice si un perro es peligroso.'),
      h('p', { className: 'tc-note' }, 'El sonido, la imagen y las fotos del perro se analizan en este equipo; no se envían ni se guardan. Tu grabación también se transcribe aquí y no se guarda. En KIMOS, el modelo de dictado se descarga una vez de GitHub; tu voz nunca se envía. Al confirmar un sonido se guarda en el documento una huella numérica, no el audio. La voz que oyes es la del sistema; en algunos navegadores se genera en internet.'));
  }
  function Science() {
    const day = new Date(`${REVIEWED}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    return h('section', { className: 'tc-card tc-wide' },
      h('h2', null, 'En qué se basa'),
      h('p', null, 'Los perros no tienen un idioma con palabras. La app interpreta su estado probable y convierte tus mensajes en señales que pueden aprender.'),
      h('p', { className: 'tc-note' }, `Evidencia revisada el ${day}. Cada versión nueva incorpora los estudios que cambian alguna regla.`),
      h('ul', { className: 'tc-ev' }, EVIDENCE.map(([claim, use, grade, cite, doi]) => h('li', { key: doi }, h('p', { className: 'tc-kind' }, claim), h('p', null, use), h('p', { className: 'tc-note' }, `${GRADE[grade]}. `, h('a', { href: `https://doi.org/${doi}`, target: '_blank', rel: 'noopener noreferrer' }, cite))))));
  }
  /** Solo en KIMOS: el APK no se ofrece a sí mismo. */
  function Mobile() {
    const step = (t) => h('li', { key: t }, t);
    return h('section', { className: 'tc-card tc-wide', 'data-t': 'movil' },
      h('h2', null, 'Sulaki en tu teléfono Android'),
      h('p', null, 'La misma app, sin conexión: dictado, cámara y sonido funcionan dentro del teléfono.'),
      h('div', { className: 'tc-apk' },
        h('div', { className: 'tc-stack' },
          h('a', { className: 'tc-btn tc-main tc-dl', href: APK_URL, target: '_blank', rel: 'noopener noreferrer', 'data-t': 'apk' }, 'Descargar para Android'),
          h('p', { className: 'tc-note' }, 'Archivo APK de unos 62 MB, desde GitHub. Necesita Android 8 o posterior. No sirve para iPhone.')),
        h('div', { className: 'tc-qr' },
          h('svg', { viewBox: `-4 -4 ${QR.n + 8} ${QR.n + 8}`, role: 'img', 'aria-label': 'Código QR para descargar la app en el teléfono', shapeRendering: 'crispEdges' }, h('rect', { x: -4, y: -4, width: QR.n + 8, height: QR.n + 8, fill: '#fff' }), h('path', { d: QR.d, fill: '#000' })),
          h('p', { className: 'tc-note' }, 'O escanéalo con la cámara del teléfono.'))),
      h('h2', null, 'Cómo instalarla'),
      h('ol', { className: 'tc-ol' }, ['Descárgala en el teléfono y abre el archivo.', 'Si Android lo pide, permite instalar apps desde tu navegador. Puedes quitar ese permiso después.', 'Abre Sulaki y acepta el micrófono y la cámara.'].map(step)),
      h('p', { className: 'tc-note' }, 'El teléfono guarda sus propios datos: tus perros de KIMOS no se copian. Para actualizarla, descárgala de nuevo e instálala encima.'));
  }
  const TABS = [['hablar', 'Conversar', Talk], ['gestos', 'Gestos', Gestures], ['perro', 'Mis perros', Dogs], ['ciencia', 'Ciencia', Science]];
  function Component() {
    const [, force] = React.useState(0);
    React.useEffect(() => { subs.add(force); force((n) => n + 1); return () => subs.delete(force); }, []);
    const body = React.useRef(null);
    // Una lectura nueva o un cambio de pestaña se ve desde arriba: un aviso nunca queda cortado.
    React.useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [ui.tab, ui.tab === 'hablar' && ui.read]);
    const Tab = ui.tab === 'movil' ? Mobile : TABS.find(([k]) => k === ui.tab)[2];
    return h('div', { className: 'kimos-sulaki' },
      h('header', { className: 'tc-hd' },
        h('div', { className: 'tc-title' }, h('span', null, dog().name || 'Sulaki'), h('span', { className: 'tc-ver', title: `Sulaki Traductor Canino v${APP_VERSION}` }, `v${APP_VERSION}`)),
        h('div', { className: 'tc-tabs', role: 'tablist' }, TABS.map(([k, t]) => h('button', { key: k, type: 'button', role: 'tab', 'aria-selected': ui.tab === k, onClick: () => { flush(); set({ tab: k }); } }, t))),
        h('div', { className: 'tc-act' }, !shell.standalone && btn('App Android', () => { flush(); set({ tab: 'movil' }); }, 'tc-sm', { 'aria-pressed': ui.tab === 'movil', 'data-t': 'android' }), btn(cfg.voice ? 'Voz activada' : 'Voz apagada', () => applyCfg({ ...cfg, voice: !cfg.voice }), 'tc-sm', { 'aria-pressed': cfg.voice }))),
      h('div', { className: 'tc-body', ref: body }, h(Tab)));
  }

  return {
    Component,
    unmount() {
      flush(); alive = false; recId++; clearInterval(poll); hush(); ear.close(); stopCam(); voice.close(); closeAudio();
      document.removeEventListener('visibilitychange', onHide);
      offs.forEach((f) => typeof f === 'function' && f()); subs.clear();
      if (timer) { clearTimeout(timer); sync(true); } // no perder el último cambio
    },
  };
}
