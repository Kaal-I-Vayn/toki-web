// ===== Toki: interacciones =====
document.getElementById('year').textContent = new Date().getFullYear();

// Nav sólido al hacer scroll + menú móvil
const nav = document.querySelector('.nav');
addEventListener('scroll', () => nav.classList.toggle('is-solid', scrollY > 40));
const toggle = document.querySelector('.nav__toggle');
const links = document.querySelector('.nav__links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('is-open')));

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
  document.getElementById('paquetes').scrollIntoView();
}));

// ----- Lightbox genérico -----
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
const lbCount = lb.querySelector('.lightbox__count');
let lbList = [], lbIdx = 0;
function openLightbox(list, i) { lbList = list; lbIdx = i; renderLb(); lb.hidden = false; }
function renderLb() {
  lbImg.src = lbList[lbIdx];
  lbCount.textContent = lbList.length > 1 ? `${lbIdx + 1} / ${lbList.length}` : '';
  lb.querySelector('.lightbox__prev').hidden = lb.querySelector('.lightbox__next').hidden = lbList.length < 2;
}
function step(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; renderLb(); }
lb.querySelector('.lightbox__close').onclick = () => (lb.hidden = true);
lb.querySelector('.lightbox__prev').onclick = () => step(-1);
lb.querySelector('.lightbox__next').onclick = () => step(1);
lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
addEventListener('keydown', e => {
  if (!lb.hidden) {
    if (e.key === 'Escape') lb.hidden = true;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  } else if (!gallery.hidden && e.key === 'Escape') closeGallery();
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
  gallery.hidden = false;
  gallery.scrollTop = 0;
  document.body.style.overflow = 'hidden';
}
function closeGallery() {
  history.pushState('', '', location.pathname + '#portafolio');
  gallery.hidden = true;
  document.body.style.overflow = '';
  document.getElementById('portafolio').scrollIntoView();
}
document.getElementById('gView').onclick = () =>
  gallery.scrollTo({ top: innerHeight, behavior: 'smooth' });
document.getElementById('gClose').onclick = closeGallery;
document.getElementById('gTop').onclick = () => gallery.scrollTo({ top: 0, behavior: 'smooth' });

function route() {
  const m = location.hash.match(/^#galeria\/(.+)$/);
  if (m) openGallery(m[1]);
  else if (!gallery.hidden) { gallery.hidden = true; document.body.style.overflow = ''; }
}
addEventListener('hashchange', route);
route();
