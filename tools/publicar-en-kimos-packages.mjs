// Copia la app a un clon de kimos-packages y actualiza el catálogo raíz. No hace commit ni push.
// Uso: node tools/publicar-en-kimos-packages.mjs ../kimos-packages
import fs from 'node:fs'; import path from 'node:path';
const repo = process.argv[2]; if (!repo || !fs.existsSync(path.join(repo, 'APP-SPEC.md'))) { console.error('Uso: node tools/publicar-en-kimos-packages.mjs <clon de kimos-packages>'); process.exit(1); }
const m = JSON.parse(fs.readFileSync('manifest.json', 'utf8')), out = path.join(repo, 'apps', m.id);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of ['manifest.json', 'README.md', 'dist', 'assets']) fs.cpSync(f, path.join(out, f), { recursive: true });
const file = path.join(repo, 'manifest.json'), raw = fs.readFileSync(file, 'utf8'), cat = JSON.parse(raw);
const { author, ...entry } = m, i = cat.apps.findIndex((a) => a.id === m.id);
if (i < 0) cat.apps.push(entry); else cat.apps[i] = entry;
fs.writeFileSync(file, JSON.stringify(cat, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
console.log(`✔ ${m.id} v${m.version} en ${out}`);
