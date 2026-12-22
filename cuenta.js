'use strict';
// Contador de visitas de GoatCounter: sin cookies y sin datos personales. Se ve en https://fvediting.goatcounter.com
(() => {
  const queue = [], seen = new Set(), url = 'https://fvediting.goatcounter.com/count';
  let ready = false;
  // la ruta va sin parametros para que todas las visitas cuenten juntas; la campana se lee aparte
  window.goatcounter = { path: () => location.pathname.replace(/index\.html$/, '') };
  const send = name => { try { window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} };
  // cada accion se cuenta una vez por visita
  window.cuenta = name => { if (seen.has(name)) return; seen.add(name); if (ready) send(name); else if (queue.length < 30) queue.push(name); };
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = url;
  s.onload = () => { ready = true; queue.splice(0).forEach(send); };
  document.head.append(s);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-link],[data-app]'); if (!a) return;
    const k = a.dataset.link; window.cuenta(k ? 'web-' + k.replace('_', '-') : 'web-abrir-app-movil');
  }, true);
})();
