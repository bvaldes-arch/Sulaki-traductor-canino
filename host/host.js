// Host mínimo fuera de KIMOS (APK y pruebas): implementa el trozo del AppShell que usa el bundle.
import mount from './dist/index.js';
const dark = matchMedia('(prefers-color-scheme: dark)');
const theme = () => document.documentElement.classList.toggle('dark', dark.matches);
theme(); dark.addEventListener('change', theme);
let t;
function notify({ text }) { document.getElementById('toast')?.remove(); const e = Object.assign(document.createElement('div'), { id: 'toast', textContent: text }); e.setAttribute('role', 'status'); document.body.append(e); clearTimeout(t); t = setTimeout(() => e.remove(), 3500); }
const shell = {
  standalone: true, // ya es la app del teléfono: no ofrece descargar el APK
  app: { appId: 'sulaki-traductor-canino', instanceId: 'local', teamId: 'local' },
  window: { setTitle: (x) => { document.title = x; } },
  notify,
  assetUrl: (p) => new URL('assets/' + p, location.href).href,
  loadData: async () => JSON.parse(localStorage.getItem('documento') || 'null'),
  saveData: async (d) => localStorage.setItem('documento', JSON.stringify(d)),
};
const { Component } = mount(shell);
ReactDOM.createRoot(document.getElementById('app')).render(React.createElement(Component));
