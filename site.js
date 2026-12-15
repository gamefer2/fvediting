'use strict';
// ------------------------------------------------------------------ CONFIGURACIÓN
// Rellena estos enlaces cuando los tengas. Mientras estén vacíos, los botones avisan de que llega pronto.
const CONFIG = {
  descarga: 'https://github.com/gamefer2/fvediting/releases/latest/download/FVEditingStudio-Setup.exe',   // instalador (GitHub Releases)
  compra_sencilla: 'https://checkout.dodopayments.com/buy/pdt_0Nts9TmxBeWRkSrnNYqBx?quantity=1',  // enlaces de compra de Dodo Payments (modo real) de cada plan
  compra_pro: 'https://checkout.dodopayments.com/buy/pdt_0Nts9NXWxeeROIST8RWas?quantity=1',
  compra_siempre: 'https://checkout.dodopayments.com/buy/pdt_0Nts9TZDmhBE5NMv7mBFs?quantity=1',
};

// ------------------------------------------------------------------ idioma
const LANGS = ['en', 'es', 'pt', 'fr', 'de'];
const saved = (() => { try { return localStorage.getItem('fves-site-lang'); } catch (e) { return null; } })();
const asked = new URLSearchParams(location.search).get('lang');
let lang = LANGS.includes(asked) ? asked : LANGS.includes(saved) ? saved : 'en';
function setLang(next) {
  lang = next;
  // Las paginas legales solo estan en espanol e ingles: en los demas idiomas se muestran en ingles.
  const shown = document.querySelector(`[lang="${next}"]:not(html)`) ? next : 'en';
  document.documentElement.dataset.lang = shown;
  document.documentElement.dataset.img = shown === 'es' ? 'es' : 'en';
  document.documentElement.lang = next;
  document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === next)));
  const t = document.querySelector(`meta[name="title-${shown}"]`);
  if (t) document.title = t.content;
  try { localStorage.setItem('fves-site-lang', next); } catch (e) {}
}
setLang(lang);
document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));

// ------------------------------------------------------------------ enlaces
document.querySelectorAll('[data-link]').forEach(a => {
  const url = CONFIG[a.dataset.link];
  if (url) { a.href = url; return; }
  a.href = '#precio';
  a.addEventListener('click', () => document.querySelectorAll('.soon').forEach(s => s.classList.add('on')));
});
if (!CONFIG.descarga && !CONFIG.compra_pro) document.querySelectorAll('.soon').forEach(s => s.classList.add('on'));

// ------------------------------------------------------------------ tira de la línea de tiempo
// Un video real de 9:50 que la app dejó en 7:54. Los huecos (silencios) se cierran una vez al verla.
const strip = document.querySelector('.strip');
if (strip) {
  const track = strip.querySelector('.track');
  const plan = [9, 2, 6, 1.4, 11, 3, 5, 1, 8, 2.6, 7, 1.2, 10, 2, 6, 1.8, 9];
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  plan.forEach((w, i) => {
    const el = document.createElement('span');
    el.className = i % 2 ? 'gap' : 'seg';
    el.style.setProperty('--w', w);
    if (!(i % 2)) for (let k = 0; k < Math.round(w * 2.4); k++) {
      const bar = document.createElement('i');
      bar.style.setProperty('--h', `${22 + Math.round(rnd() * 70)}%`);
      el.append(bar);
    }
    track.append(el);
  });
  const after = strip.querySelector('.after .n');
  const run = () => {
    strip.classList.add('done');
    const from = 590, to = 474, t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / 900), v = Math.round(from - (from - to) * (1 - Math.pow(1 - p, 3)));
      after.textContent = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { strip.classList.add('done'); after.textContent = '7:54'; }
  else new IntersectionObserver((entries, obs) => {
    if (entries.some(e => e.isIntersecting)) { obs.disconnect(); setTimeout(run, 500); }
  }, {threshold: 0.6}).observe(strip);
}
document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());

// ------------------------------------------------------------------ aparición suave al bajar
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: 0.12});
  document.querySelectorAll('.step-list li, .feat, .minis li, .kind-grid figure, .nc-card, .plan').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
