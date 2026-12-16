'use strict';
// ------------------------------------------------------------------ MEDICIÓN DE ANUNCIOS (píxel de Meta)
// Pega aquí el ID de tu píxel (solo números, lo ves en Administrador de eventos de Meta).
// Mientras esté vacío no se carga nada, no hay aviso de cookies y la web sigue igual que antes.
const META_PIXEL_ID = '';

window.FVM = (() => {
  const on = /^\d{6,20}$/.test(META_PIXEL_ID);
  const KEY = 'fves-cookies';
  let ready = false;
  const queue = [];
  const run = (kind, name, data) => window.fbq(kind, name, data || {});
  function send(kind, name, data) { if (!on) return; if (ready) run(kind, name, data); else queue.push([kind, name, data]); }
  function load() {
    if (!on || ready) return;
    /* código base de Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
    ready = true;
    queue.splice(0).forEach(([k, n, d]) => run(k, n, d));
  }
  // En Europa el píxel solo se activa si la persona lo acepta. Fuera de Europa se activa directamente.
  const inEurope = (() => { try { return /^(Europe|Atlantic\/(Canary|Madeira|Azores))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return false; } })();
  const saved = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  function banner() {
    const box = document.createElement('div');
    box.className = 'consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookies');
    box.innerHTML =
      '<p><span lang="es">Usamos cookies de Meta para medir nuestros anuncios.</span><span lang="en">We use Meta cookies to measure our ads.</span><span lang="pt">Usamos cookies da Meta para medir nossos anúncios.</span><span lang="fr">Nous utilisons des cookies de Meta pour mesurer nos publicités.</span><span lang="de">Wir verwenden Cookies von Meta, um unsere Werbung zu messen.</span> ' +
      '<a href="privacidad.html"><span lang="es">Privacidad</span><span lang="en">Privacy</span><span lang="pt">Privacidade</span><span lang="fr">Confidentialité</span><span lang="de">Datenschutz</span></a></p>' +
      '<div class="consent-btns"><button type="button" class="btn small" data-consent="no"><span lang="es">Rechazar</span><span lang="en">Decline</span><span lang="pt">Recusar</span><span lang="fr">Refuser</span><span lang="de">Ablehnen</span></button>' +
      '<button type="button" class="btn small primary" data-consent="yes"><span lang="es">Aceptar</span><span lang="en">Accept</span><span lang="pt">Aceitar</span><span lang="fr">Accepter</span><span lang="de">Akzeptieren</span></button></div>';
    box.querySelectorAll('[data-consent]').forEach(b => b.addEventListener('click', () => {
      try { localStorage.setItem(KEY, b.dataset.consent); } catch (e) {}
      box.remove();
      if (b.dataset.consent === 'yes') load();
    }));
    document.body.appendChild(box);
  }
  if (on) {
    if (saved === 'yes' || (!inEurope && saved !== 'no')) load();
    else if (saved !== 'no') banner();
  }
  return {
    on,
    track: (name, data) => send('track', name, data),
    custom: (name, data) => send('trackCustom', name, data),
  };
})();
