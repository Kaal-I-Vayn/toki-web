// ===== Medición de visitas y clics (Google Analytics 4 + Microsoft Clarity) =====
// Pega aquí los IDs. Mientras estén vacíos, no se carga nada ni se muestra el aviso de cookies.
const GA_ID = 'G-YTDLEB0JZX';       // Google Analytics 4, formato "G-XXXXXXXXXX"
const CLARITY_ID = 'zq297g05qa';  // Microsoft Clarity, formato de ~10 letras/números

(function () {
  const enabled = Boolean(GA_ID || CLARITY_ID);
  const KEY = 'toki-cookies';
  let loaded = false;

  // API pública para el resto de la web: track('nombre_evento', {param: valor})
  window.track = function (name, params = {}) {
    if (!loaded) return;
    if (window.gtag) gtag('event', name, params);
    if (window.clarity) {
      clarity('event', name);
      Object.entries(params).forEach(([k, v]) => clarity('set', k, String(v)));
    }
  };
  if (!enabled) return;

  function load() {
    if (loaded) return;
    loaded = true;
    if (GA_ID) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      gtag('config', GA_ID);
    }
    if (CLARITY_ID) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CLARITY_ID);
    }
  }

  // ----- Aviso de cookies -----
  const choice = localStorage.getItem(KEY);
  if (choice === 'si') load();
  else if (!choice) {
    const bar = document.createElement('div');
    bar.className = 'cookies';
    bar.innerHTML = `<p>Usamos cookies para saber cómo se usa la web y mejorarla. No guardamos tus datos personales.</p>
      <div><button class="btn btn--sm cookies__no">Rechazar</button><button class="btn btn--red btn--sm cookies__ok">Aceptar</button></div>`;
    document.body.appendChild(bar);
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add('is-in')));
    const close = v => { localStorage.setItem(KEY, v); bar.classList.remove('is-in'); setTimeout(() => bar.remove(), 600); if (v === 'si') load(); };
    bar.querySelector('.cookies__ok').onclick = () => close('si');
    bar.querySelector('.cookies__no').onclick = () => close('no');
  }

  // ----- Clics que medimos -----
  const sectionOf = el => {
    const s = el.closest('section, header, footer');
    if (!s) return 'flotante';
    if (s.tagName === 'HEADER') return 'menu';
    if (s.tagName === 'FOOTER') return 'pie';
    return s.id || 'pagina';
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('a, button, img[data-zoom]');
    if (!el) return;
    const href = el.getAttribute('href') || '';
    if (href.includes('wa.me')) return track('click_whatsapp', { ubicacion: el.classList.contains('wa-float') ? 'boton_flotante' : sectionOf(el) });
    if (href.includes('tiktok.com')) return track('click_red_social', { red: 'tiktok', ubicacion: sectionOf(el) });
    if (href.includes('facebook.com')) return track('click_red_social', { red: 'facebook', ubicacion: sectionOf(el) });
    if (href === '#contacto') return track('click_cotizar', { ubicacion: sectionOf(el) });
    if (el.classList.contains('tab')) return track('ver_categoria_paquetes', { categoria: el.textContent.trim() });
    if (el.matches('img[data-zoom]')) return track('ver_afiche_paquete', { paquete: el.closest('.pk')?.querySelector('h3')?.textContent.trim() || el.alt });
    if (el.classList.contains('album')) return track('abrir_galeria', { galeria: el.querySelector('h3')?.textContent.trim() });
    if (el.classList.contains('service')) return track('click_servicio', { servicio: el.querySelector('h3')?.textContent.trim() });
  }, true);
})();
