// Del esqueleto que ve la cámara a gestos con nombre. Puntos: orden StanfordExtra, [x, y, seguridad], 0..1 del encuadre.
// Umbrales medidos en 22 razas no vistas al entrenar (README): por debajo, los puntos no son de fiar.
const BASE = 12, TIP = 13, ELBOWS = [2, 8], SEE = 0.6, SEE_TIP = 0.7, SPAN = 3000;
export const TAIL = { alta: 0.2, baja: -0.35 };

/** Mapas de calor [24, 28, 28] → puntos: máximo y centro de masa alrededor. */
export function points(heat, n = 24, G = 28) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const o = k * G * G; let b = 0; for (let i = 1; i < G * G; i++) if (heat[o + i] > heat[o + b]) b = i;
    const cx = b % G, cy = (b / G) | 0; let s = 0, x = 0, y = 0;
    for (let v = Math.max(0, cy - 2); v <= Math.min(G - 1, cy + 2); v++) for (let u = Math.max(0, cx - 2); u <= Math.min(G - 1, cx + 2); u++) { const w = heat[o + v * G + u]; s += w; x += w * u; y += w * v; }
    out.push(s > 0 ? [(x / s + 0.5) / G, (y / s + 0.5) / G, heat[o + b]] : [0, 0, 0]);
  }
  return out;
}

/** Un cuadro → medidas en largos de cuerpo (codo a base de la cola), o null si no se ve bien. */
export function measure(kp, aspect = 1) {
  if (kp.length < 24) return null;
  const at = (i, t) => (kp[i][2] >= t ? { x: kp[i][0] * aspect, y: kp[i][1] } : null);
  const b = at(BASE, SEE), e = at(kp[ELBOWS[0]][2] >= kp[ELBOWS[1]][2] ? ELBOWS[0] : ELBOWS[1], SEE); if (!b || !e) return null;
  const L = Math.hypot(b.x - e.x, b.y - e.y); if (L < 0.08) return null; // demasiado lejos
  const t = at(TIP, SEE_TIP);
  return { L, x: (b.x + e.x) / 2, side: Math.abs(b.x - e.x) / L, tail: t ? (b.y - t.y) / L : null, tipx: t ? (t.x - b.x) / L : null };
}
/** Recuadro cuadrado alrededor del perro, en píxeles: con él se reconoce mejor la raza. Null si se ven pocos puntos. */
export function around(kp, w, h) {
  const k = kp.filter((p) => p[2] > 0.35); if (k.length < 5) return null;
  const x = k.map((p) => p[0] * w), y = k.map((p) => p[1] * h), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
  const l = Math.min(Math.max(x1 - x0, y1 - y0) * 1.5, Math.max(w, h)) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const a = Math.max(0, cx - l), b = Math.max(0, cy - l); return [a, b, Math.min(w, cx + l) - a, Math.min(h, cy + l) - b];
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
/** Cambios de sentido con recorrido mayor que `min`: ignora el temblor de la medida. */
export function turns(v, min) {
  let dir = 0, lo = v[0], hi = v[0], n = 0;
  for (const x of v) {
    lo = Math.min(lo, x); hi = Math.max(hi, x);
    if (dir >= 0 && hi - x > min) { if (dir > 0) n++; dir = -1; lo = hi = x; } else if (dir <= 0 && x - lo > min) { if (dir < 0) n++; dir = 1; lo = hi = x; }
  }
  return n;
}

/** Acumula tres segundos y responde solo cuando varios cuadros coinciden. */
export class Body {
  constructor() { this.h = []; }
  push(t, kp, aspect, posture) { this.h = this.h.filter((x) => t - x.t < SPAN); this.h.push({ t, posture, m: measure(kp, aspect) }); return this.read(); }
  read() {
    const o = {}, ok = this.h.filter((x) => x.m); if (ok.length < 4 || ok.length < this.h.length * 0.4) return o;
    // La altura de la cola solo dice algo de pie y visto de lado.
    const up = ok.filter((x) => x.posture === 'standing' && x.m.side > 0.6 && x.m.tail !== null).map((x) => x.m.tail);
    if (up.length >= 4) { const v = med(up), same = (f) => up.filter(f).length >= up.length * 0.7; if (v > TAIL.alta && same((x) => x > TAIL.alta)) o.cola = 'alta'; else if (v < TAIL.baja && same((x) => x < TAIL.baja)) o.cola = 'baja'; }
    const tip = ok.filter((x) => x.m.tail !== null && Math.hypot(x.m.tail, x.m.tipx) < 1.1); // más larga que el cuerpo: punto mal visto
    if (tip.length >= 7 && Math.max(turns(tip.map((x) => x.m.tipx), WAG), turns(tip.map((x) => x.m.tail), WAG)) >= 4) o.movimiento = 'cola';
    if (ok[ok.length - 1].t - ok[0].t > 2000 && turns(ok.map((x) => x.m.x), 0.4 * med(ok.map((x) => x.m.L))) >= 2) o.movimiento = 'inquieto';
    return o;
  }
}
export const WAG = 0.25;
