// src/ → dist/ (lo que instala KIMOS) y host/www/ (lo que empaqueta el APK y sirve para probar).
import { build } from 'esbuild'; import fs from 'node:fs';
await build({ entryPoints: ['src/index.js'], outfile: 'dist/index.js', bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', legalComments: 'none' });
fs.copyFileSync('src/index.css', 'dist/index.css');
const m = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
// esbuild escribe `export { mount as default }`; el contrato (y check-app) piden `export default`.
const js = fs.readFileSync('dist/index.js', 'utf8').replace(/export \{\s*mount as default\s*\};\s*$/, 'export default mount;\n');
if (!js.includes('export default mount;')) throw new Error('No se encontró el export por defecto');
fs.writeFileSync('dist/index.js', js);
if (!js.includes(`APP_VERSION = "${m.version}"`)) throw new Error('APP_VERSION no coincide con manifest.json');
const w = 'host/www'; fs.rmSync(w, { recursive: true, force: true }); fs.mkdirSync(w + '/vendor', { recursive: true });
fs.cpSync('dist', w + '/dist', { recursive: true }); fs.cpSync('assets', w + '/assets', { recursive: true });
for (const f of ['index.html', 'host.js', 'host.css']) fs.copyFileSync('host/' + f, `${w}/${f}`);
fs.copyFileSync('node_modules/react/umd/react.production.min.js', w + '/vendor/react.js');
fs.copyFileSync('node_modules/react-dom/umd/react-dom.production.min.js', w + '/vendor/react-dom.js');
console.log(`✔ dist/ y host/www/ v${m.version}`);
