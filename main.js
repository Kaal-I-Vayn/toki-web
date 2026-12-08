// ===== Toki: interacciones =====
document.getElementById('year').textContent = new Date().getFullYear();

// ----- Desplazamiento suave (Lenis, si cargó) -----
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), anchors: { offset: -70 } });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
const scrollToEl = el => (lenis ? lenis.scrollTo(el, { offset: -70 }) : el.scrollIntoView({ behavior: 'smooth' }));
const lockScroll = on => {
  document.body.style.overflow = on ? 'hidden' : '';
  if (lenis) on ? lenis.stop() : lenis.start();
};

// ----- Nav: fondo al bajar, se esconde al bajar y aparece al subir -----
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav__toggle');
const links = document.querySelector('.nav__links');
let lastY = 0;
function onScroll() {
  const y = Math.max(0, scrollY);
  nav.classList.toggle('is-solid', y > 40);
  const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
  if (!links.classList.contains('is-open')) {
    if (goingDown && y > 300) nav.classList.add('is-hidden');
    else if (goingUp || y < 300) nav.classList.remove('is-hidden');
  }
  if (goingDown || goingUp) lastY = y;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  links.classList.toggle('is-open', open);
  nav.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  if (open) nav.classList.remove('is-hidden');
  lockScroll(open);
}
toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
  const target = document.querySelector(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  setMenu(false);
  scrollToEl(target);
}));

// ----- Aparición de secciones al hacer scroll -----
const revealSel = '.section h2, .section .eyebrow, .lead, .muted, .badges li, .mv__card, .service, .tabs, .album, .wa-card, .contact__list';
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
}), { rootMargin: '0px 0px -8% 0px' });
function observeReveal(root = document) {
  root.querySelectorAll(revealSel).forEach(el => {
    if (el.classList.contains('reveal')) return;
    const sibs = [...el.parentElement.children].filter(s => s.matches(revealSel));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 0.08 + 's');
    el.classList.add('reveal');
    io.observe(el);
  });
}

// Pestañas de paquetes
function showTab(id) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab === id));
  document.querySelectorAll('.pk-group').forEach(g => g.classList.toggle('is-active', g.id === id));
}
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
// Las tarjetas de servicios abren la pestaña correspondiente
document.querySelectorAll('.service').forEach(s => s.addEventListener('click', e => {
  e.preventDefault();
  showTab(s.getAttribute('href').slice(1));
  scrollToEl(document.getElementById('paquetes'));
}));

// ----- Lightbox genérico -----
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
const lbCount = lb.querySelector('.lightbox__count');
let lbList = [], lbIdx = 0;
function fadeIn(el) { el.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open'))); }
function fadeOut(el, done) {
  el.classList.remove('is-open');
  setTimeout(() => { if (!el.classList.contains('is-open')) { el.hidden = true; done && done(); } }, reduce ? 0 : 450);
}
function openLightbox(list, i) { lbList = list; lbIdx = i; renderLb(true); fadeIn(lb); if (gallery.hidden) lockScroll(true); }
function closeLightbox() { fadeOut(lb, () => { if (gallery.hidden) lockScroll(false); }); }
function renderLb(instant) {
  const src = lbList[lbIdx];
  if (instant || reduce) lbImg.src = src;
  else {
    lbImg.classList.add('is-swapping');
    const pre = new Image();
    pre.onload = pre.onerror = () => setTimeout(() => { lbImg.src = src; lbImg.classList.remove('is-swapping'); }, 180);
    pre.src = src;
  }
  lbCount.textContent = lbList.length > 1 ? `${lbIdx + 1} / ${lbList.length}` : '';
  lb.querySelector('.lightbox__prev').hidden = lb.querySelector('.lightbox__next').hidden = lbList.length < 2;
}
function step(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; renderLb(); }
lb.querySelector('.lightbox__close').onclick = closeLightbox;
lb.querySelector('.lightbox__prev').onclick = () => step(-1);
lb.querySelector('.lightbox__next').onclick = () => step(1);
lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
// Deslizar con el dedo en el visor
let tx = null;
lb.addEventListener('touchstart', e => (tx = e.touches[0].clientX), { passive: true });
lb.addEventListener('touchend', e => {
  if (tx === null || lbList.length < 2) return;
  const dx = e.changedTouches[0].clientX - tx; tx = null;
  if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
});
addEventListener('keydown', e => {
  if (!lb.hidden) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  } else if (links.classList.contains('is-open') && e.key === 'Escape') setMenu(false);
  else if (!gallery.hidden && e.key === 'Escape') closeGallery();
});
// Afiches de paquetes ampliables
document.querySelectorAll('[data-zoom]').forEach(img => img.addEventListener('click', () =>
  openLightbox([img.src, ...(img.dataset.extra ? img.dataset.extra.split('|') : [])], 0)));

// ----- Portafolio -----
const albums = document.getElementById('albums');
const gallery = document.getElementById('gallery');
const G = window.GALERIAS || [];

G.forEach(g => {
  const b = document.createElement('button');
  b.className = 'album';
  b.innerHTML = `<div class="album__img"><img src="${g.portada.replace(/\.jpg$/, '-m.jpg')}" alt="${g.titulo}" loading="lazy"></div>
    <h3>${g.titulo}${g.subtitulo ? ' · ' + g.subtitulo : ''}</h3><p>${g.fecha} · ${g.fotos.length} fotos</p>`;
  b.onclick = () => (location.hash = 'galeria/' + g.slug);
  albums.appendChild(b);
});

function openGallery(slug) {
  const g = G.find(x => x.slug === slug);
  if (!g) return;
  document.getElementById('gCover').style.backgroundImage = `url('${g.portada}')`;
  document.getElementById('gTitle').textContent = g.titulo + (g.subtitulo ? ' - ' + g.subtitulo : '');
  document.getElementById('gBarTitle').textContent = g.titulo;
  document.getElementById('gDate').textContent = g.fecha;
  const grid = document.getElementById('gGrid');
  grid.innerHTML = '';
  const big = g.fotos.map(f => f.grande);
  g.fotos.forEach((f, i) => {
    const im = new Image();
    im.loading = 'lazy';
    im.alt = `${g.titulo} - foto ${i + 1}`;
    im.onload = () => im.classList.add('is-loaded');
    im.src = f.mini;
    im.onclick = () => openLightbox(big, i);
    grid.appendChild(im);
  });
  gallery.scrollTop = 0;
  fadeIn(gallery);
  lockScroll(true);
}
function closeGallery() {
  history.pushState('', '', location.pathname + '#portafolio');
  fadeOut(gallery, () => lockScroll(false));
}
document.getElementById('gView').onclick = () =>
  gallery.scrollTo({ top: innerHeight, behavior: 'smooth' });
document.getElementById('gClose').onclick = closeGallery;
document.getElementById('gTop').onclick = () => gallery.scrollTo({ top: 0, behavior: 'smooth' });

function route() {
  const m = location.hash.match(/^#galeria\/(.+)$/);
  if (m) openGallery(m[1]);
  else if (!gallery.hidden) fadeOut(gallery, () => lockScroll(false));
}
addEventListener('hashchange', route);
route();
observeReveal();
