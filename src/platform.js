// Voz del sistema: puente nativo en Android, Web Speech en el navegador.
const N = globalThis.KimosNative;
const wait = {}; let id = 0;
globalThis.kimosTts = (i) => { wait[i]?.(); delete wait[i]; };

export function speak(text, { pitch = 1, rate = 1 } = {}) {
  return new Promise((ok) => {
    const max = setTimeout(done, 3000 + (text.length * 130) / rate);
    function done() { clearTimeout(max); ok(); }
    if (N) { const i = String(++id); wait[i] = done; N.speak(text, pitch, rate, i); return; }
    if (!globalThis.speechSynthesis) return done();
    const u = new SpeechSynthesisUtterance(text);
    // Primero una voz instalada en el equipo: así el texto tampoco sale a internet.
    const es = speechSynthesis.getVoices().filter((x) => x.lang.startsWith('es')), v = es.find((x) => x.localService) || es[0];
    if (v) u.voice = v;
    u.lang = v?.lang || 'es-ES'; u.pitch = pitch; u.rate = rate; u.onend = u.onerror = done;
    speechSynthesis.speak(u);
  });
}
export const hush = () => { if (N) N.hush(); else globalThis.speechSynthesis?.cancel(); };
