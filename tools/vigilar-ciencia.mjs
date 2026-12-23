// Vigilancia científica: busca estudios nuevos sobre comunicación entre perros (y otros animales) y personas.
// Solo informa. Ninguna regla de la app cambia sin que una persona lea el estudio (investigacion/PROCESO.md).
// Uso: npm run vigilar [-- salida.md]   ·   Fuentes: Europe PMC, OpenAlex y arXiv, sin clave.
import fs from 'node:fs';
import { REVIEWED, EVIDENCE } from '../src/ciencia.js';

export const TOPICS = [
  { id: 'Voz del perro', epmc: '(TITLE:dog OR TITLE:dogs OR TITLE:canine) AND (TITLE:bark* OR TITLE:whin* OR TITLE:growl* OR TITLE:howl* OR TITLE:vocali*)', rule: 'src/engine.js (soundEvidence)' },
  { id: 'Gestos y emociones', epmc: '(TITLE:dog OR TITLE:dogs) AND (TITLE:tail OR TITLE:"facial expression" OR TITLE:"facial expressions" OR TITLE:"body language" OR TITLE:emotion* OR TITLE:posture)', rule: 'src/engine.js (GESTURES) y src/body.js' },
  { id: 'Lo que el perro entiende de nosotros', epmc: '(TITLE:dog OR TITLE:dogs) AND (TITLE:speech OR TITLE:word* OR TITLE:voice OR TITLE:gesture* OR TITLE:soundboard* OR TITLE:prosod*)', rule: 'src/human.js y src/sounds.js' },
  { id: 'Origen, razas y conducta', epmc: '(TITLE:dog OR TITLE:dogs) AND (TITLE:domestication OR TITLE:breed* OR TITLE:ancient) AND (TITLE:behavi* OR TITLE:genom* OR TITLE:origin* OR TITLE:cognit*)', rule: 'src/razas.js' },
  { id: 'IA y comunicación animal', arxiv: '((ti:dog OR ti:dogs OR ti:canine) AND (ti:vocalization OR ti:bark OR ti:barks OR ti:emotion OR ti:emotions OR ti:pose OR ti:behavior OR ti:behaviour OR ti:communication)) OR ((ti:animal OR ti:animals) AND (ti:vocalization OR ti:vocalizations OR ti:communication OR ti:sound OR ti:sounds))', openalex: 'animal communication decoding artificial intelligence', rule: 'src/ear.js y assets/ia' },
];
const NOISE = /\b(cancer|tumou?r|surg|lymphoma|parasit|vaccin|antibod|ventricular|myocard|pharmacokinetic|virus|bacteri|tibial|muscle mass|disc disease|cord syndrome|hot dog|prairie dog|raccoon dog|robot dog|quadruped)/i;
const day = (d) => new Date(d).toISOString().slice(0, 10);
/** Texto ajeno: sin saltos, sin marcado y sin avisos a cuentas de GitHub. */
export const plain = (t, n = 220) => String(t ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/[\\`*_[\]()<>|#!~]/g, ' ').replace(/@/g, '(a)').replace(/https?:\/\//gi, '').replace(/ +/g, ' ').trim().slice(0, n);
const link = (doi) => (/^10\.\d{4,9}\/[\w.;/:+-]+$/.test(doi || '') ? `https://doi.org/${doi}` : null);

async function get(url, as) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(30e3) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r[as](); }
    catch (e) { if (i === 3) throw e; await new Promise((k) => setTimeout(k, 3000 * 2 ** i)); }
  }
}
const SOURCES = {
  async epmc(q, since) {
    const j = await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=50&query=${encodeURIComponent(`(${q}) AND FIRST_PDATE:[${since} TO ${day(Date.now())}] sort_date:y`)}`, 'json');
    return j.resultList.result.map((r) => ({ title: r.title, doi: r.doi, date: r.firstPublicationDate, where: r.journalTitle || r.bookOrReportDetails?.publisher || 'Preprint' }));
  },
  async arxiv(q, since) {
    const x = await get(`https://export.arxiv.org/api/query?sortBy=submittedDate&sortOrder=descending&max_results=40&search_query=${encodeURIComponent(q)}`, 'text');
    return [...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => { const id = /<id>[^<]*abs\/([\d.]+)/.exec(e)?.[1]; return { title: /<title>([\s\S]*?)<\/title>/.exec(e)?.[1], doi: id && `10.48550/arXiv.${id}`, date: /<published>(.{10})/.exec(e)?.[1], where: 'arXiv' }; }).filter((r) => r.date >= since);
  },
  async openalex(q, since) {
    const j = await get(`https://api.openalex.org/works?per-page=20&filter=from_publication_date:${since},to_publication_date:${day(Date.now())},title.search:${encodeURIComponent(q)}`, 'json');
    return j.results.map((r) => ({ title: r.title, doi: r.doi?.replace('https://doi.org/', ''), date: r.publication_date, where: r.primary_location?.source?.display_name || 'Sin revista' }));
  },
};
export async function watch(since = REVIEWED) {
  const known = new Set(EVIDENCE.map((e) => e[4].toLowerCase())), seen = new Set(), out = [], failed = [];
  for (const t of TOPICS) {
    const items = [];
    for (const [k, f] of Object.entries(SOURCES)) {
      if (!t[k]) continue;
      try { items.push(...await f(t[k], since)); } catch (e) { failed.push(`${k} (${t.id}): ${e.message}`); }
    }
    out.push({ ...t, items: items.filter((r) => { const d = r.doi?.toLowerCase(); if (!r.title || !link(r.doi) || known.has(d) || seen.has(d) || NOISE.test(r.title)) return false; seen.add(d); return true; }).sort((a, b) => (a.date < b.date ? 1 : -1)) });
  }
  return { since, out, failed, total: seen.size };
}
export function report({ since, out, failed, total }) {
  return [`Estudios publicados desde la última revisión (${since}): **${total}**. Lista automática por título, sin leer: puede haber resultados que no vengan al caso.`, '',
    ...out.flatMap((t) => [`### ${t.id} (${t.items.length})`, `Si cambia algo, afecta a \`${t.rule}\`.`, '', ...t.items.slice(0, 25).map((r) => `- [ ] [${plain(r.title)}](${link(r.doi)}) · ${plain(r.where, 60)} · ${plain(r.date, 10)}`), t.items.length > 25 ? `- y ${t.items.length - 25} más` : '', '']),
    ...(failed.length ? ['### Fuentes que no respondieron', ...failed.map((f) => `- ${plain(f)}`), ''] : []),
    'Qué hacer: sigue `investigacion/PROCESO.md`. Al terminar, sube `REVIEWED` en `src/ciencia.js`.', ''].join('\n');
}
if (import.meta.main ?? process.argv[1]?.endsWith('vigilar-ciencia.mjs')) {
  const r = await watch(process.env.DESDE || REVIEWED), md = report(r);
  if (process.argv[2]) fs.writeFileSync(process.argv[2], md); else console.log(md);
  console.error(`${r.total} estudios nuevos, ${r.failed.length} fuentes con error`);
  if (r.failed.length === 6) process.exit(1); // ninguna fuente respondió
}
