// Copia la app a un clon de kimos-packages y actualiza el catálogo raíz. No hace commit ni push.
// Uso: node tools/publicar-en-kimos-packages.mjs ../kimos-packages
import fs from 'node:fs'; import path from 'node:path';
const repo = process.argv[2]; if (!repo || !fs.existsSync(path.join(repo, 'APP-SPEC.md'))) { console.error('Uso: node tools/publicar-en-kimos-packages.mjs <clon de kimos-packages>'); process.exit(1); }
const m = JSON.parse(fs.readFileSync('manifest.json', 'utf8')), out = path.join(repo, 'apps', m.id);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of ['manifest.json', 'README.md', 'dist', 'assets']) fs.cpSync(f, path.join(out, f), { recursive: true });
// Solo viajan los assets declarados: el modelo de dictado (38 MB) se queda en el APK.
for (const f of fs.readdirSync(path.join(out, 'assets/ia'))) if (!m.assets.includes('ia/' + f)) fs.rmSync(path.join(out, 'assets/ia', f));
const file = path.join(repo, 'manifest.json'), raw = fs.readFileSync(file, 'utf8'), cat = JSON.parse(raw);
const { author, ...entry } = m, i = cat.apps.findIndex((a) => a.id === m.id);
if (i < 0) cat.apps.push(entry); else cat.apps[i] = entry;
fs.writeFileSync(file, JSON.stringify(cat, null, 2) + (raw.endsWith('\n') ? '\n' : ''));
console.log(`✔ ${m.id} v${m.version} en ${out}`);

// .kapp comprimido (pack.mjs guarda sin comprimir): valida con su herramienta y reescribe el ZIP con deflate.
import { execFileSync } from 'node:child_process';
fs.mkdirSync('entrega', { recursive: true });
const kapp = path.resolve('entrega', `${m.id}-${m.version}.kapp`); fs.rmSync(kapp, { force: true });
execFileSync('node', ['tools/pack.mjs', `apps/${m.id}`, kapp], { cwd: repo, stdio: 'inherit' });
fs.rmSync(kapp); execFileSync('zip', ['-9', '-X', '-D', '-r', '-q', kapp, 'manifest.json', 'dist', 'assets', 'README.md'], { cwd: out });
console.log(`✔ ${kapp} ${(fs.statSync(kapp).size / 1e6).toFixed(1)} MB`);
