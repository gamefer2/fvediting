'use strict';
// ------------------------------------------------------------------ MEDICIÓN DE ANUNCIOS (Meta, YouTube/Google Ads y X)
// Pega aquí los ID de cada plataforma. Mientras estén vacíos no se carga nada de esa plataforma,
// y si todos están vacíos no hay aviso de cookies y la web sigue igual que antes.

// Meta: el ID del píxel (solo números, en Administrador de eventos de Meta).
const META_PIXEL_ID = '';

// YouTube / Google Ads: el ID de la cuenta (empieza por AW-) y la "etiqueta" de cada conversión
// (Google Ads > Objetivos > Conversiones > la conversión > Configuración de la etiqueta: send_to 'AW-123/ETIQUETA').
const GOOGLE_ADS_ID = 'AW-18641244093';
const GOOGLE_LABELS = {StartTrial: 'fBZwCMi75M4dEL2f67hF', InitiateCheckout: '', Purchase: 'dPszCMu75M4dEL2f67hF'};

// X (Twitter): el ID del píxel (en X Ads > Herramientas > Administrador de eventos) y el ID de cada evento (tw-XXXX-YYYY).
const X_PIXEL_ID = 'rnvjn';
const X_EVENTS = {StartTrial: 'tw-rnvjn-rnvjq', InitiateCheckout: '', Purchase: 'tw-rnvjn-rnvjt', UsaApp: 'tw-rnvjn-roamn'};

window.FVM = (() => {
  const meta = /^\d{6,20}$/.test(META_PIXEL_ID);
  const google = /^AW-\d{5,20}$/.test(GOOGLE_ADS_ID);
  const x = /^[a-z0-9]{4,12}$/i.test(X_PIXEL_ID);
  const on = meta || google || x;
  const KEY = 'fves-cookies';
  let ready = false;
  const queue = [];
  function addScript(src) { const t = document.createElement('script'); t.async = true; t.src = src; document.head.appendChild(t); }
  function run(kind, name, data) {
    data = data || {};
    if (meta) window.fbq(kind, name, data);
    if (kind !== 'track') return;                 // los eventos propios solo van a Meta
    const money = data.value > 0 ? {value: data.value, currency: data.currency || 'USD'} : {};
    if (google && GOOGLE_LABELS[name]) window.gtag('event', 'conversion', {send_to: GOOGLE_ADS_ID + '/' + GOOGLE_LABELS[name], ...money});
    if (x && X_EVENTS[name]) window.twq('event', X_EVENTS[name], money);
  }
  function send(kind, name, data) { if (!on) return; if (ready) run(kind, name, data); else queue.push([kind, name, data]); }
  function load() {
    if (!on || ready) return;
    if (meta) {
      /* código base de Meta */
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', META_PIXEL_ID);
      window.fbq('track', 'PageView');
    }
    if (google) {
      /* etiqueta de Google (gtag.js) */
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GOOGLE_ADS_ID);
      addScript('https://www.googletagmanager.com/gtag/js?id=' + GOOGLE_ADS_ID);
    }
    if (x) {
      /* píxel de X */
      !function (e, t, n, s, u, a) {
        e.twq || (s = e.twq = function () { s.exe ? s.exe.apply(s, arguments) : s.queue.push(arguments); }, s.version = '1.1', s.queue = [],
        u = t.createElement(n), u.async = !0, u.src = 'https://static.ads-twitter.com/uwt.js', a = t.getElementsByTagName(n)[0], a.parentNode.insertBefore(u, a));
      }(window, document, 'script');
      window.twq('config', X_PIXEL_ID);
    }
    ready = true;
    queue.splice(0).forEach(([k, n, d]) => run(k, n, d));
  }
  // En Europa la medición solo se activa si la persona lo acepta. Fuera de Europa se activa directamente.
  const inEurope = (() => { try { return /^(Europe|Atlantic\/(Canary|Madeira|Azores))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return false; } })();
  const saved = (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })();
  function banner() {
    const box = document.createElement('div');
    box.className = 'consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookies');
    box.innerHTML =
      '<p><span lang="es">Usamos cookies para medir nuestros anuncios.</span><span lang="en">We use cookies to measure our ads.</span><span lang="pt">Usamos cookies para medir nossos anúncios.</span><span lang="fr">Nous utilisons des cookies pour mesurer nos publicités.</span><span lang="de">Wir verwenden Cookies, um unsere Werbung zu messen.</span> ' +
      '<a href="/privacidad.html"><span lang="es">Privacidad</span><span lang="en">Privacy</span><span lang="pt">Privacidade</span><span lang="fr">Confidentialité</span><span lang="de">Datenschutz</span></a></p>' +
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
