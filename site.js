'use strict';
// ------------------------------------------------------------------ CONFIGURACIÓN
const CONFIG = {
  // Windows se descarga desde la Microsoft Store: allí Microsoft firma la app y no sale el aviso de SmartScreen.
  descarga: 'https://apps.microsoft.com/detail/9PJQSJ71M9B9?mode=direct',
  descarga_windows: 'https://apps.microsoft.com/detail/9PJQSJ71M9B9?mode=direct',
  descarga_exe: 'https://github.com/gamefer2/fvediting/releases/latest/download/FVEditingStudio-Setup.exe',
  descarga_mac_arm: 'https://github.com/gamefer2/fvediting/releases/latest/download/FVEditingStudio-mac-arm64.dmg',
  descarga_mac_intel: 'https://github.com/gamefer2/fvediting/releases/latest/download/FVEditingStudio-mac-x86_64.dmg',
  compra_sencilla: 'https://checkout.dodopayments.com/buy/pdt_0Nts9TmxBeWRkSrnNYqBx?quantity=1',
  compra_pro: 'https://checkout.dodopayments.com/buy/pdt_0Nts9NXWxeeROIST8RWas?quantity=1',
  compra_siempre: 'https://checkout.dodopayments.com/buy/pdt_0Nts9TZDmhBE5NMv7mBFs?quantity=1',
  // Formularios de Brevo para el correo con el enlace de descarga (uno por idioma).
  // Pega la dirección del formulario, la que empieza por https://... y lleva "sibforms.com/serve/".
  // Mientras estén vacíos, el botón abre el programa de correo del celular con el enlace ya escrito.
  correo_form_es: '',
  correo_form_en: '',
};
const SITE = 'https://fveditingstudio.com/';
const PRECIO = {sencilla: 5, pro: 10, siempre: 150};   // para medir el valor de cada compra
const FVM = window.FVM || {on: false, track() {}, custom() {}};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ idioma
const LANGS = ['en', 'es', 'pt', 'fr', 'de'];
const saved = (() => { try { return localStorage.getItem('fves-site-lang'); } catch (e) { return null; } })();
const asked = new URLSearchParams(location.search).get('lang');
const guess = (navigator.language || 'en').slice(0, 2);
let lang = LANGS.includes(asked) ? asked : LANGS.includes(saved) ? saved : LANGS.includes(guess) ? guess : 'en';
function setLang(next) {
  lang = next;
  document.documentElement.dataset.lang = next;
  document.documentElement.lang = next;
  document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === next)));
  const pickEl = document.getElementById('langPick'); if (pickEl) pickEl.value = next;
  const t = document.querySelector(`meta[name="title-${next}"]`);
  if (t) document.title = t.content;
  // videos: el del idioma elegido; si no existe, el de inglés
  document.querySelectorAll('video.langvid').forEach(el => {
    const v = el.dataset[next] ? next : 'en', src = el.dataset[v], poster = el.dataset['poster' + v.toUpperCase()[0] + v.slice(1)];
    if (poster) el.poster = poster;
    if (!el.getAttribute('src') || !el.src.endsWith(src)) {
      const auto = el.autoplay;
      if (el.preload === 'none' && !el.getAttribute('src')) el.dataset.pending = src; else { el.src = src; if (auto) el.play().catch(() => {}); }
    }
  });
  caption.words = WORDS[next] || WORDS.en;
  document.querySelectorAll('input[data-ph]').forEach(i => { i.placeholder = PH[next] || PH.en; });
  try { localStorage.setItem('fves-site-lang', next); } catch (e) {}
  document.dispatchEvent(new Event('fv-lang'));
}
const WORDS = {
  es: 'Hoy les cuento cómo pasé de cero a diez mil suscriptores',
  en: 'Today I tell you how I went from zero to ten thousand subscribers',
  pt: 'Hoje eu conto como passei de zero a dez mil inscritos',
  fr: 'Je vous raconte comment je suis passé de zéro à dix mille abonnés',
  de: 'Heute erzähle ich, wie ich von null auf zehntausend Abonnenten kam',
};
const caption = {words: WORDS.en};
const PH = {es: 'tu@correo.com', en: 'you@email.com', pt: 'voce@email.com', fr: 'vous@email.com', de: 'du@email.de'};
document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
document.getElementById('langPick')?.addEventListener('change', e => setLang(e.target.value));

// el tutorial carga solo cuando se va a ver
document.querySelectorAll('video.langvid[preload="none"]').forEach(el => {
  const load = () => { if (el.dataset.pending) { el.src = el.dataset.pending; delete el.dataset.pending; } };
  el.addEventListener('play', load, {once: true});
  el.addEventListener('pointerdown', load, {once: true});
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(); o.disconnect(); } }, {rootMargin: '400px'}).observe(el);
});

// ------------------------------------------------------------------ enlaces
document.querySelectorAll('[data-link]').forEach(a => {
  let url = CONFIG[a.dataset.link];
  if (!url) return;
  // tras pagar, Dodo regresa a la página de gracias (allí se cuenta la compra)
  if (a.dataset.link.startsWith('compra_')) url += '&redirect_url=' + encodeURIComponent(SITE + 'gracias.html?plan=' + a.dataset.link.slice(7));
  a.href = url;
  if (url.startsWith('https://apps.microsoft.com/')) { a.target = '_blank'; a.rel = 'noopener'; }
});

// ------------------------------------------------------------------ código FV2027 (1 mes de Pro gratis)
// Dodo no acepta el código dentro del enlace: el botón de Pro lo copia para pegarlo en la página de pago.
if (document.documentElement.classList.contains('promo-on')) {
  document.querySelectorAll('a[data-promo]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector('.plan[data-plan="pro"]').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'});
  }));
  document.querySelectorAll('a[data-link="compra_pro"]').forEach(b => b.addEventListener('click', () => {
    try { navigator.clipboard.writeText('FV2027').catch(() => {}); } catch (e) {}
  }));
}

// ------------------------------------------------------------------ descarga segun el equipo
const ua = navigator.userAgent || '';
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);  // los iPad dicen "Macintosh"
const isMac = /Macintosh|Mac OS X/.test(ua) && !isMobile;
const macDlg = document.getElementById('macDialog');
const mobDlg = document.getElementById('mobDialog');
function openDlg(d) { if (d && d.showModal) { if (!d.open) d.showModal(); return true; } return false; }
[macDlg, mobDlg].forEach(d => d && d.addEventListener('click', e => { if (e.target === d) d.close(); }));
document.querySelectorAll('a[data-link="descarga"]').forEach(a => a.addEventListener('click', e => {
  if (isMobile) { e.preventDefault(); location.href = 'app/'; return; }
  if (isMac ? openDlg(macDlg) : false) e.preventDefault();
}));
// app movil: videos por idioma, pasos por telefono y barra fija
document.querySelectorAll('[data-pc]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openDlg(mobDlg); }));
const mvVids = document.querySelectorAll('.mv-vid');
function mvPick() { mvVids.forEach(v => { const b = 'app/v/' + v.dataset.mv + '_' + lang; if (v.dataset.now === b) return; v.dataset.now = b; v.poster = b + '.jpg?v=3'; v.src = b + '.mp4?v=3'; }); }
document.addEventListener('fv-lang', mvPick); mvPick();
mvVids.forEach(v => v.addEventListener('play', () => mvVids.forEach(o => { if (o !== v) o.pause(); })));
function mvOs(os) { document.querySelectorAll('[data-mvos]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mvos === os))); document.querySelectorAll('[data-mvp]').forEach(p => { p.hidden = p.dataset.mvp !== os; }); }
document.querySelectorAll('[data-mvos]').forEach(b => b.addEventListener('click', () => mvOs(b.dataset.mvos)));
if (/iPhone|iPad|iPod/.test(ua) || (isMobile && /Macintosh/.test(ua))) mvOs('ios');
const mobBar = document.getElementById('mobBar');
if (mobBar && isMobile) { const f = () => mobBar.classList.toggle('on', scrollY > innerHeight * .8); addEventListener('scroll', f, { passive: true }); f(); }
document.querySelectorAll('[data-app]').forEach(a => a.addEventListener('click', () => FVM.track('StartTrial', { content_name: 'app_movil_' + a.dataset.app, value: 0, currency: 'USD' })));
// "Tambien para Mac / Windows" debajo de los botones
document.querySelectorAll('.alt-dl').forEach(p => {
  if (isMobile) { p.hidden = true; return; }
  p.querySelector('[data-alt="mac"]').hidden = isMac;
  p.querySelector('[data-alt="win"]').hidden = !isMac;
  const exe = p.querySelector('[data-alt="exe"]');
  if (exe) exe.hidden = isMac;
});
document.querySelectorAll('[data-alt="mac"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  if (mobDlg && mobDlg.open) mobDlg.close();
  openDlg(macDlg);
}));
// Chrome y Edge dicen la arquitectura real; Safari siempre dice Intel, asi que alli se recomienda chip Apple.
if (macDlg && navigator.userAgentData && navigator.userAgentData.getHighEntropyValues && isMac) {
  navigator.userAgentData.getHighEntropyValues(['architecture']).then(v => {
    const arch = v.architecture === 'arm' ? 'arm' : v.architecture === 'x86' ? 'intel' : 'arm';
    macDlg.querySelectorAll('[data-arch]').forEach(b => b.classList.toggle('primary', b.dataset.arch === arch));
  }).catch(() => {});
}
// celular: enviarse el enlace para descargar en la computadora
const MAIL = {
  es: ['FVEditing Studio: descargar en mi computadora', 'Descarga FVEditing Studio en tu computadora (Windows o Mac): '],
  en: ['FVEditing Studio: download on my computer', 'Download FVEditing Studio on your computer (Windows or Mac): '],
  pt: ['FVEditing Studio: baixar no meu computador', 'Baixe o FVEditing Studio no seu computador (Windows ou Mac): '],
  fr: ['FVEditing Studio : télécharger sur mon ordinateur', 'Téléchargez FVEditing Studio sur votre ordinateur (Windows ou Mac) : '],
  de: ['FVEditing Studio: am Computer herunterladen', 'Lade FVEditing Studio am Computer herunter (Windows oder Mac): '],
};
async function copyLink(btn) {
  try { await navigator.clipboard.writeText(SITE); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = SITE; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove(); }
  if (btn) { const old = btn.innerHTML; btn.textContent = '✓ ' + SITE.replace('https://', ''); setTimeout(() => { btn.innerHTML = old; }, 2200); }
}
if (mobDlg) {
  // formulario: la persona deja su correo y le llega el enlace (y queda en la lista de Brevo)
  const form = mobDlg.querySelector('.mob-mail');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]'), btn = form.querySelector('button[type="submit"]');
    const email = input.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    form.classList.toggle('bad', !ok);
    if (!ok) { input.focus(); return; }
    const endpoint = lang === 'es' ? CONFIG.correo_form_es : (CONFIG.correo_form_en || CONFIG.correo_form_es);
    btn.disabled = true;
    if (endpoint) {
      const fd = new FormData();
      fd.append('EMAIL', email); fd.append('email_address_check', ''); fd.append('locale', lang === 'es' ? 'es' : 'en');
      try { await fetch(endpoint, {method: 'POST', mode: 'no-cors', body: fd}); } catch (err) {}
      form.classList.add('sent');
    } else {
      const m = MAIL[lang] || MAIL.en;
      location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(m[0]) + '&body=' + encodeURIComponent(m[1] + SITE);
    }
    FVM.track('Lead', {content_name: 'enlace_pc'});
    btn.disabled = false;
  });
  mobDlg.querySelector('[data-mob="share"]').addEventListener('click', async e => {
    const m = MAIL[lang] || MAIL.en;
    if (navigator.share) { try { await navigator.share({ title: 'FVEditing Studio', text: m[1], url: SITE }); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
    copyLink(e.currentTarget);
  });
  mobDlg.querySelector('[data-mob="copy"]').addEventListener('click', e => copyLink(e.currentTarget));
}

// ------------------------------------------------------------------ medición de anuncios
FVM.track('ViewContent', {content_name: 'inicio'});
document.querySelectorAll('a[data-link^="descarga"]').forEach(a => a.addEventListener('click', () => {
  const k = a.dataset.link;
  if (k === 'descarga' && (isMobile || isMac)) return;   // ahí solo se abre una ventana, todavía no descarga
  FVM.track('StartTrial', {content_name: k === 'descarga' ? 'descarga_windows' : k, value: 0, currency: 'USD'});
}));
document.querySelectorAll('a[data-link^="compra_"]').forEach(a => a.addEventListener('click', () => {
  const plan = a.dataset.link.slice(7);
  FVM.track('InitiateCheckout', {content_name: plan, value: PRECIO[plan] || 0, currency: 'USD'});
}));

// ------------------------------------------------------------------ barra superior
const topBar = document.querySelector('.top');
const onScrollTop = () => topBar.classList.toggle('solid', scrollY > innerHeight * 0.75 && !inStory());
const storyEl = document.querySelector('.story');
function inStory() { return false; }   // la demo ya no se fija a la pantalla

// ------------------------------------------------------------------ héroe: rejilla en perspectiva
const cv = document.querySelector('.hero-grid'), hero = document.querySelector('.hero');
let heroOn = true;
if (cv && !reduce) {
  const g = cv.getContext('2d');
  let w = 0, h = 0, dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const dots = Array.from({length: 70}, () => ({x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + .4, v: Math.random() * .0006 + .0002}));
  let last = 0;
  const draw = now => {
    if (heroOn) {
      if (now - last > 33) {
        last = now; g.clearRect(0, 0, w, h);
        const hz = h * .58, t = (now / 1000) % 1;
        g.lineWidth = 1;
        for (let i = 0; i < 16; i++) {                         // líneas horizontales que se acercan
          const k = (i + t) / 16, y = hz + (h - hz) * k * k;
          g.strokeStyle = `rgba(80,150,255,${0.05 + k * 0.22})`; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
        }
        for (let i = -14; i <= 14; i++) {                      // líneas hacia el horizonte
          g.strokeStyle = 'rgba(80,150,255,.13)'; g.beginPath(); g.moveTo(w / 2 + i * w * .012, hz); g.lineTo(w / 2 + i * w * .16, h); g.stroke();
        }
        const fade = g.createLinearGradient(0, hz - 40, 0, hz + 120);
        fade.addColorStop(0, 'rgba(6,15,36,1)'); fade.addColorStop(1, 'rgba(6,15,36,0)');
        g.fillStyle = fade; g.fillRect(0, hz - 40, w, 160);
        for (const d of dots) {                               // polvo de luz
          d.y -= d.v; if (d.y < 0) d.y = 1;
          g.fillStyle = `rgba(150,200,255,${0.25 + 0.5 * Math.sin(now / 900 + d.x * 9) ** 2})`;
          g.beginPath(); g.arc(d.x * w, d.y * hz, d.s, 0, 7); g.fill();
        }
      }
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  new IntersectionObserver(es => { heroOn = es[0].isIntersecting; }).observe(hero);
}
// inclinación del equipo con el ratón
const device = document.querySelector('.device');
if (device && !reduce && matchMedia('(pointer:fine)').matches) {
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    device.style.transform = `rotateY(${-14 + x * 10}deg) rotateX(${6 - y * 8}deg) rotateZ(.6deg)`;
  });
  hero.addEventListener('pointerleave', () => { device.style.transform = ''; });
}

// ------------------------------------------------------------------ historia: el video se edita al bajar
const frame = document.querySelector('.frame'), clip = document.querySelector('.clip'), tl = document.querySelector('.timeline');
const clipV = document.querySelector('.clip-v'); let lastWho = -1;
const steps = [...document.querySelectorAll('.step')], railDots = [...document.querySelectorAll('.readout .rail i')];
const tAfter = document.querySelector('.t-after'), capEl = document.querySelector('.cap span'), head = document.querySelector('.tl-head');
// línea de tiempo con huecos de silencio
const plan = [9, 2, 6, 1.4, 11, 3, 5, 1, 8, 2.6, 7, 1.2, 10, 2, 6, 1.8, 9];
let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const track = tl.querySelector('.tl-track');
plan.forEach((w, i) => {
  const el = document.createElement('span'); el.className = i % 2 ? 'gap' : 'seg'; el.style.setProperty('--w', w);
  if (!(i % 2)) for (let k = 0; k < Math.round(w * 2.2); k++) { const b = document.createElement('i'); b.style.setProperty('--h', `${20 + Math.round(rnd() * 72)}%`); el.append(b); }
  track.append(el);
});
const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
track.querySelectorAll('.seg i').forEach((b, i) => b.style.setProperty('--d', (i * 0.137) % 1.1));
// la demo avanza sola mientras se ve; cada paso se puede elegir; los silencios se cortan al pasar por encima del video
const STEP_MS = 4800, stageEl = document.querySelector('.stage');
let cur = 0, t0 = performance.now(), visible = false, holdUntil = 0, lastStep = -1, lastNow = performance.now();
steps.forEach((el, i) => {
  el.tabIndex = 0; el.setAttribute('role', 'button');
  const bar = document.createElement('i'); bar.className = 'prog'; el.append(bar);
  const go = () => { cur = i; t0 = performance.now(); holdUntil = t0 + 9000; render(0); };
  el.addEventListener('click', go);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});
// corte de silencios: contador animado de 9:50 a 7:54
let cutOn = false, shown = 590, tween = 0;
function setCut(on) {
  if (on === cutOn) return;
  cutOn = on; frame.classList.toggle('cutting', on);
  tl.classList.remove('cut'); void tl.offsetWidth;          // reinicia la animación del recorte
  tl.classList.toggle('cut', on);
  const from = shown, to = on ? 474 : 590, start = performance.now(), id = ++tween;
  const anim = now => {
    if (id !== tween) return;
    const k = Math.min(1, (now - start) / 1100), e = 1 - Math.pow(1 - k, 3);
    shown = from + (to - from) * e; tAfter.textContent = fmt(shown);
    if (k < 1) requestAnimationFrame(anim);
  };
  requestAnimationFrame(anim);
}
let lastType = 'mouse';
frame.addEventListener('pointerdown', e => { lastType = e.pointerType; });
frame.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setCut(true); });
frame.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') setCut(false); });
frame.addEventListener('pointermove', e => {
  const r = frame.getBoundingClientRect();
  frame.style.setProperty('--mx', `${e.clientX - r.left}px`); frame.style.setProperty('--my', `${e.clientY - r.top}px`);
});
frame.addEventListener('click', () => { if (lastType !== 'mouse') setCut(!cutOn); });     // en el celular se toca
frame.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCut(!cutOn); } });

function render(sub) {
  const s = cur, n = steps.length;
  if (s !== lastStep) {
    steps.forEach((el, i) => el.classList.toggle('on', i === s));
    railDots.forEach((el, i) => el.classList.toggle('on', i <= s));
    lastStep = s;
  }
  steps[s].style.setProperty('--sp', sub.toFixed(3));
  head.style.setProperty('--p', `${((s + sub) / n) * 99}%`);
  // zoom alternado entre las dos personas: se marca la zona y luego la cámara entra
  const zooming = s === 1, A = sub < .5, inZoom = zooming && (sub % .5) > .22;
  frame.classList.toggle('boxed', zooming && !inZoom);
  if (zooming) {
    frame.style.setProperty('--bx', A ? '6%' : '42%'); frame.style.setProperty('--by', '14%');
    frame.style.setProperty('--bw', '52%'); frame.style.setProperty('--bh', '74%');
    frame.querySelector('.zoombox b').textContent = (A ? 'A' : 'B') + ' · 125 %';
  }
  clip.style.setProperty('--z', inZoom ? 1.32 : 1);
  clip.style.setProperty('--ox', inZoom ? (A ? '22%' : '78%') : '50%');
  clip.style.setProperty('--oy', '48%');
  // subtítulos palabra a palabra
  frame.classList.toggle('subs', s === 2 || s === 3);
  if (s === 2 || s === 3) {
    const words = caption.words.split(' '), q = s === 2 ? sub : 1, i = Math.min(words.length - 1, Math.floor(q * words.length));
    const start = Math.floor(i / 3) * 3, chunk = words.slice(start, start + 3);
    capEl.innerHTML = chunk.map((w, j) => start + j === i ? `<b>${w}</b>` : w).join(' ');
  }
  // vertical con el encuadre siguiendo a quien habla
  frame.classList.toggle('tall', s >= 3);
  const who = s < 3 ? -1 : sub < .5 || s === 4 ? 0 : 1;       // la toma vertical: primero habla una persona y luego la otra
  if (who !== lastWho) {
    if (who < 0) clipV.pause();
    else { clipV.currentTime = who ? 9.6 : 1.2; clipV.play().catch(() => {}); }
    lastWho = who;
  }
  frame.classList.toggle('finished', s === 4 && sub > .35);
}
function tick(now) {
  if (visible && !document.hidden) {
    let sub = (now - t0) / STEP_MS;
    if (sub >= 1) {
      if (reduce || now < holdUntil) sub = 1;                 // tras elegir un paso, se queda un rato en él
      else { cur = (cur + 1) % steps.length; t0 = now; sub = 0; }
    }
    render(Math.min(1, sub));
  } else { t0 += now - lastNow; holdUntil += now - lastNow; }       // en pausa mientras no se ve
  lastNow = now;
  requestAnimationFrame(tick);
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(es => es.forEach(e => {
    visible = e.isIntersecting;
    if (visible) { stageEl.classList.add('in'); clip.play().catch(() => {}); }
    else { clip.pause(); clipV.pause(); lastWho = -2; }
  }), {threshold: .3}).observe(stageEl);
} else { visible = true; stageEl.classList.add('in'); }
addEventListener('scroll', () => requestAnimationFrame(onScrollTop), {passive: true});
setLang(lang);
render(0);
requestAnimationFrame(tick);

// ------------------------------------------------------------------ anuncio de 30 s: vertical en el celular, horizontal en computadora
document.querySelectorAll('.ad-player').forEach(box => {
  const base = box.dataset.base || 'anuncio';
  const v = box.querySelector('video');
  const bPlay = box.querySelector('[data-ad="play"]'), bSound = box.querySelector('[data-ad="sound"]');
  const narrow = matchMedia('(max-width: 760px)');
  const WORD = {es: ['Reproducir', 'Pausar'], en: ['Play', 'Pause'], pt: ['Reproduzir', 'Pausar'], fr: ['Lire', 'Pause'], de: ['Abspielen', 'Pause']};
  let near = false, inView = false, held = reduce;   // held: lo pausó la persona, o pidió menos movimiento
  const AD_LANGS = ['es', 'en', 'pt', 'fr', 'de'], only = box.dataset.langs && box.dataset.langs.split(' ');   // data-langs: idiomas en los que ya existe el video
  function pick() {                                   // elige el archivo según el ancho de la pantalla y el idioma
    if (!near) return;
    if (only) { box.hidden = !only.includes(lang); if (box.hidden) { v.pause(); return; } }
    const k = narrow.matches ? 'v' : 'h';
    const l = AD_LANGS.includes(lang) ? lang : 'en', tail = l === 'es' ? '' : '_' + l;   // español: anuncio_h.mp4; los demás: anuncio_h_en.mp4…
    box.dataset.shape = k;
    v.poster = `media/${base}_${k}${tail}.jpg?v=6`;
    if (v.dataset.now !== k + l) { v.dataset.now = k + l; v.src = `media/${base}_${k}${tail}.mp4?v=6`; run(); }
  }
  function run() { if (inView && !held && v.dataset.now) v.play().catch(() => {}); else v.pause(); }
  function paint() {
    box.classList.toggle('playing', !v.paused);
    box.classList.toggle('sound', !v.muted);
    bPlay.setAttribute('aria-label', (WORD[lang] || WORD.en)[v.paused ? 0 : 1]);
    bSound.setAttribute('aria-pressed', String(!v.muted));
  }
  function toggle() {
    held = !v.paused;
    near = true; pick();
    if (held) v.pause(); else v.play().catch(() => {});
  }
  v.addEventListener('click', toggle);
  bPlay.addEventListener('click', toggle);
  bSound.addEventListener('click', () => {
    v.muted = !v.muted;
    if (!v.muted && v.paused) { held = false; near = true; pick(); v.play().catch(() => {}); }
    paint();
  });
  ['play', 'pause', 'volumechange'].forEach(n => v.addEventListener(n, paint));
  narrow.addEventListener('change', pick);
  document.addEventListener('fv-lang', () => { pick(); paint(); });   // al cambiar de idioma, el anuncio pasa a ese idioma
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { near = true; pick(); o.disconnect(); } }, {rootMargin: '600px'}).observe(box);
    new IntersectionObserver(es => { inView = es[0].intersectionRatio >= .5; run(); }, {threshold: [0, .5]}).observe(box);
  } else { near = true; inView = true; pick(); }
  paint();
});

// ------------------------------------------------------------------ aparición suave
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .12});
  document.querySelectorAll('.sec-head, .feat-grid li, .trust li, .plan, .faq details, .player, .req table, .final h2').forEach((el, i) => {
    el.classList.add('reveal'); el.style.transitionDelay = `${(i % 3) * 70}ms`; io.observe(el);
  });
}

// ------------------------------------------------------------------ ayuda para instalar
const helpTabs = document.querySelectorAll('.help-tabs [data-tab]');
function helpShow(which) {
  helpTabs.forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === which)));
  document.querySelectorAll('.help-panel').forEach(p => {
    const on = p.dataset.panel === which;
    p.hidden = !on;
    if (!on) p.querySelectorAll('video').forEach(v => v.pause());
  });
}
helpTabs.forEach(b => b.addEventListener('click', () => helpShow(b.dataset.tab)));
if (isMac) helpShow('mac');
document.querySelectorAll('[data-help]').forEach(a => a.addEventListener('click', () => {
  helpShow(a.dataset.help);
  const d = document.getElementById('macDialog'); if (d && d.open) d.close();
}));
document.querySelectorAll('button.copy').forEach(b => b.addEventListener('click', async () => {
  const text = b.dataset.copy, label = b.innerHTML;
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  b.textContent = '✓'; setTimeout(() => { b.innerHTML = label; }, 1600);
}));

// ------------------------------------------------------------------ video de Fevi: vertical en el celular, horizontal en computadora
(() => {
  const v = document.querySelector('.fevivid'); if (!v) return;
  const box = v.closest('.fevi-player'), snd = box.querySelector('.fevi-snd');
  const mq = matchMedia('(max-width: 640px)');
  const pick = () => { const k = mq.matches ? 'v' : 'h', l = ['es', 'en', 'pt', 'fr', 'de'].includes(lang) ? lang : 'en', tail = l === 'es' ? '' : '_' + l; if (v.dataset.now === k + l) return; v.dataset.now = k + l; v.poster = `media/fevi_${k}${tail}.jpg?v=4`; v.src = `media/fevi_${k}${tail}.mp4?v=4`; v.play().catch(() => {}); };
  pick(); mq.addEventListener ? mq.addEventListener('change', pick) : mq.addListener(pick);
  document.addEventListener('fv-lang', pick);
  snd.addEventListener('click', () => { v.muted = !v.muted; box.classList.toggle('sound', !v.muted); if (v.paused) v.play().catch(() => {}); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), {threshold: 0.25}).observe(v);
})();
