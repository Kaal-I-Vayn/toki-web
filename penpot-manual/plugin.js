// Plugin de Penpot: genera el Manual de Identidad Corporativa de Toki Producción Audiovisual.
// Dibuja tableros de 1920x1080 en la página actual y registra colores y tipografías en la biblioteca local.

const BASE = (typeof TOKI_BASE !== 'undefined') ? TOKI_BASE : 'https://cdn.jsdelivr.net/gh/kaal-i-vayn/toki-web@40807f5cf4d9d5e85649ae56e41434024c6b5e07/penpot-manual/';

const C = {
  red: '#FF131D', redDeep: '#B5141A', black: '#0B0B0C', ink: '#151517',
  gray: '#8A8A90', bone: '#F5F4F2', white: '#FFFFFF', line: '#2A2A2E'
};
const W = 1920, H = 1080, GAP = 200, COLS = 3;

const log = (...a) => console.log('[toki]', ...a);
const fontCache = {};
function findFont(name) {
  if (!(name in fontCache)) {
    try { fontCache[name] = penpot.fonts.findByName(name); } catch (e) { fontCache[name] = null; }
  }
  return fontCache[name];
}
function applyFont(t, family, weight) {
  const f = findFont(family);
  if (f) {
    const v = f.variants.find(x => String(x.fontWeight) === String(weight) && x.fontStyle === 'normal')
      || f.variants.find(x => String(x.fontWeight) === String(weight)) || f.variants[0];
    try { f.applyToText(t, v); return; } catch (e) { log('applyToText', e); }
  }
  try { t.fontFamily = family; t.fontId = 'gfont-' + family.toLowerCase(); t.fontWeight = String(weight); } catch (e) {}
}

let board = null;
function add(shape) {
  board.appendChild(shape);
  // appendChild deja la forma al fondo del tablero; la subimos para respetar el orden de dibujo.
  try { shape.bringToFront(); } catch (e) {}
  return shape;
}
function pos(s, x, y) { s.x = board.x + x; s.y = board.y + y; return s; }

function rect(x, y, w, h, color, opts = {}) {
  const r = penpot.createRectangle();
  add(r); r.resize(w, h); pos(r, x, y);
  r.fills = color ? [{ fillColor: color, fillOpacity: opts.opacity ?? 1 }] : [];
  if (opts.radius) r.borderRadius = opts.radius;
  if (opts.stroke) r.strokes = [{ strokeColor: opts.stroke, strokeWidth: opts.strokeWidth || 2, strokeAlignment: 'inner', strokeStyle: opts.dashed ? 'dashed' : 'solid', strokeOpacity: 1 }];
  if (opts.name) r.name = opts.name;
  return r;
}
function circle(x, y, d, color, opts = {}) {
  const e = penpot.createEllipse();
  add(e); e.resize(d, d); pos(e, x, y);
  e.fills = color ? [{ fillColor: color, fillOpacity: 1 }] : [];
  if (opts.stroke) e.strokes = [{ strokeColor: opts.stroke, strokeWidth: opts.strokeWidth || 2, strokeAlignment: 'inner', strokeStyle: 'solid', strokeOpacity: 1 }];
  if (opts.name) e.name = opts.name;
  return e;
}
function text(str, x, y, o = {}) {
  const t = penpot.createText(str);
  if (!t) return null;
  add(t);
  applyFont(t, o.font || 'Poppins', o.weight || 400);
  t.fontSize = String(o.size || 26);
  t.lineHeight = String(o.lh || 1.4);
  if (o.ls) t.letterSpacing = String(o.ls);
  if (o.upper) t.textTransform = 'uppercase';
  t.fills = [{ fillColor: o.color || C.ink, fillOpacity: o.opacity ?? 1 }];
  if (o.align) t.align = o.align;
  if (o.w) { t.growType = 'auto-height'; t.resize(o.w, t.height || 40); t.growType = 'auto-height'; }
  else t.growType = 'auto-width';
  pos(t, x, y);
  if (o.name) t.name = o.name;
  return t;
}

const imgCache = {};
async function img(file) {
  if (!imgCache[file]) imgCache[file] = await penpot.uploadMediaUrl(file, BASE + file);
  return imgCache[file];
}
async function image(file, x, y, w, h, o = {}) {
  const data = await img(file);
  if (!h) h = Math.round(w * data.height / data.width);
  const r = penpot.createRectangle();
  add(r); r.resize(w, h); pos(r, x, y);
  r.fills = [{ fillOpacity: o.opacity ?? 1, fillImage: Object.assign({}, data, { keepAspectRatio: o.keep !== false }) }];
  r.name = o.name || file.split('/').pop();
  if (o.radius) r.borderRadius = o.radius;
  return r;
}

let index = 0;
function newBoard(name, bg) {
  const b = penpot.createBoard();
  b.name = String(index + 1).padStart(2, '0') + ' · ' + name;
  b.resize(W, H);
  b.x = (index % COLS) * (W + GAP);
  b.y = Math.floor(index / COLS) * (H + GAP);
  b.fills = [{ fillColor: bg || C.white, fillOpacity: 1 }];
  try { b.clipContent = true; } catch (e) {}
  index++;
  board = b;
  return b;
}
// Encabezado común: número de sección, etiqueta con punto rojo, título y pie.
function header(num, eyebrow, title, dark) {
  const fg = dark ? C.white : C.ink;
  circle(120, 128, 14, C.red);
  text(eyebrow, 148, 116, { size: 20, weight: 600, ls: 4, upper: true, color: C.red });
  text(title, 120, 160, { size: 72, weight: 700, lh: 1.1, color: fg, ls: -1.5 });
  text(num, 1500, 96, { size: 120, weight: 800, color: dark ? '#26262A' : '#EDEDED', align: 'right', w: 300 });
  rect(120, 990, 1680, 1, dark ? C.line : '#E2E2E2');
  text('Toki Producción Audiovisual · Manual de Identidad Corporativa', 120, 1010, { size: 16, weight: 400, color: C.gray });
  text('2026', 1700, 1010, { size: 16, weight: 600, color: C.gray, align: 'right', w: 100 });
}

// ------------------------------------------------------------------ Tableros
async function portada() {
  newBoard('Portada', C.black);
  circle(1180, -260, 1100, '#141416');
  circle(1460, 640, 140, C.red);
  await image('img/logo-color-oscuro.png', 120, 300, 760);
  text('Manual de Identidad Corporativa', 120, 720, { size: 64, weight: 700, color: C.white, ls: -1 });
  text('Producción audiovisual donde estés.', 120, 810, { size: 30, weight: 300, color: '#BDBDC2' });
  rect(120, 960, 80, 4, C.red);
  text('Versión 1.0 · Diciembre 2026 · La Paz y El Alto, Bolivia', 120, 990, { size: 20, weight: 400, color: C.gray });
}

function indice() {
  newBoard('Índice', C.white);
  header('02', 'Contenido', 'Índice');
  const items = [
    ['01', 'Quiénes somos'], ['02', 'Misión y visión'], ['03', 'El logotipo'], ['04', 'Construcción'],
    ['05', 'Versiones del logo'], ['06', 'Área de seguridad'], ['07', 'Tamaños mínimos'], ['08', 'Usos incorrectos'],
    ['09', 'Paleta de color'], ['10', 'Tipografía'], ['11', 'Elementos gráficos'], ['12', 'Aplicaciones']
  ];
  items.forEach(([n, t], i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const x = 120 + col * 860, y = 340 + row * 104;
    text(n, x, y, { size: 40, weight: 800, color: C.red });
    text(t, x + 110, y + 4, { size: 36, weight: 500, color: C.ink });
    rect(x, y + 78, 760, 1, '#E6E6E6');
  });
}

async function quienes() {
  newBoard('Quiénes somos', C.white);
  header('03', 'Quiénes somos', 'Capturamos la esencia\nreal de tu marca');
  text('Capturamos la esencia real de tu marca y de tus momentos en foto y video. En Toki, cada producción está pensada para impulsar tus ventas y tu visibilidad, respetando siempre la imagen, el estilo y el profesionalismo que tu negocio merece.',
    120, 420, { size: 30, weight: 300, w: 860, lh: 1.55 });
  const tags = ['Eventos', 'Bienes raíces', 'Campañas digitales', 'Contenido orgánico', 'Pauta publicitaria'];
  let tx = 120, ty = 800;
  tags.forEach(t => {
    const w = t.length * 15 + 60;
    if (tx + w > 1000) { tx = 120; ty += 70; }
    rect(tx, ty, w, 52, null, { radius: 26, stroke: C.ink, strokeWidth: 2 });
    text(t, tx + 30, ty + 11, { size: 20, weight: 500 });
    tx += w + 16;
  });
  await image('img/foto-boda.jpg', 1100, 300, 700, 640, { radius: 24, keep: true, name: 'Foto' });
  circle(1730, 270, 90, C.red);
}

function mision() {
  newBoard('Misión y visión', C.black);
  header('04', 'Propósito', 'Misión y visión', true);
  const cards = [
    ['01', 'Misión', 'Transformar las necesidades comerciales y los momentos más importantes de nuestros clientes en piezas audiovisuales de alto impacto. Combinamos excelencia técnica, creatividad y visión estratégica: entendemos el objetivo detrás de cada proyecto para producir contenido, orgánico y de pauta publicitaria, que aumente la visibilidad, atraiga clientes y potencie las ventas de cada negocio.'],
    ['02', 'Visión', 'Consolidarnos como la productora audiovisual de referencia en Bolivia, el aliado estratégico donde la calidad cinematográfica se une con la inteligencia de negocios. Aspiramos a liderar la creación de contenido versátil, desde eventos y bienes raíces hasta campañas digitales, impulsando el crecimiento y el posicionamiento de las marcas y personas que confían en nosotros.']
  ];
  cards.forEach(([n, t, p], i) => {
    const x = 120 + i * 860;
    rect(x, 330, 820, 600, C.ink, { radius: 24 });
    text(n, x + 60, 380, { size: 64, weight: 800, color: C.red });
    text(t, x + 60, 480, { size: 44, weight: 700, color: C.white });
    text(p, x + 60, 560, { size: 23, weight: 300, color: '#CFCFD4', w: 700, lh: 1.6 });
  });
}

async function logotipo() {
  newBoard('El logotipo', C.white);
  header('05', 'Marca', 'El logotipo');
  rect(120, 320, 1000, 620, C.bone, { radius: 24 });
  await image('img/logo-color-claro.png', 220, 440, 800);
  const parts = [
    ['Los corchetes', 'Representan el encuadre de la cámara: todo lo que Toki enfoca se convierte en contenido con propósito.'],
    ['El punto rojo', 'Es el botón de grabación (REC) que reemplaza la "o". Simboliza acción, energía y el momento exacto en que capturamos.'],
    ['La palabra toki', 'En minúsculas y con formas redondas: una marca cercana, joven y fácil de recordar.'],
    ['El descriptor', '"Producción audiovisual" aclara el servicio y acompaña al logo en su versión completa.']
  ];
  parts.forEach(([t, p], i) => {
    const y = 330 + i * 152;
    circle(1200, y + 10, 18, C.red);
    text(t, 1240, y, { size: 28, weight: 700 });
    text(p, 1240, y + 44, { size: 20, weight: 400, color: '#55555B', w: 560, lh: 1.5 });
  });
}

async function construccion() {
  newBoard('Construcción', C.white);
  header('06', 'Anatomía', 'Construcción del logo');
  // Retícula con unidad x = diámetro del punto rojo
  const X0 = 360, Y0 = 330, LW = 1200, LH = Math.round(1200 * 350 / 762);
  for (let i = 0; i <= 12; i++) rect(X0 + i * 100, Y0 - 20, 1, LH + 40, '#E9E9EC');
  for (let j = 0; j <= 6; j++) rect(X0 - 20, Y0 + j * 100, LW + 40, 1, '#E9E9EC');
  await image('img/logo-color-claro.png', X0, Y0, LW);
  const k = LW / 762;
  // marca la unidad x sobre el punto rojo
  const dx = X0 + 226 * k, dy = Y0 + 114 * k, dd = 170 * k;
  rect(dx, dy, dd, dd, null, { stroke: C.red, strokeWidth: 3, dashed: true, name: 'Unidad x' });
  rect(dx, dy + dd + 16, dd, 2, C.red);
  text('x', dx + dd / 2 - 8, dy + dd + 22, { size: 28, weight: 700, color: C.red });
  text('La unidad de medida "x" es el diámetro del punto rojo. Con ella se definen el área de seguridad y las proporciones del logo. Proporción del logotipo completo: 2,18 : 1 (ancho : alto).',
    120, 900, { size: 22, weight: 400, color: '#55555B', w: 1500 });
}

async function versiones() {
  newBoard('Versiones del logo', C.white);
  header('07', 'Versiones', 'Versiones del logo');
  const cells = [
    ['Principal · fondos claros', C.bone, 'img/logo-color-claro.png', C.ink],
    ['Principal · fondos oscuros', C.black, 'img/logo-color-oscuro.png', C.white],
    ['Sobre rojo', C.red, 'img/logo-mono-blanco.png', C.white],
    ['Monocromo negro', C.white, 'img/logo-mono-negro.png', C.ink, true],
    ['Monocromo blanco', C.ink, 'img/logo-mono-blanco.png', C.white],
    ['Isotipo (visor)', C.bone, 'img/isotipo-claro.png', C.ink]
  ];
  for (let i = 0; i < cells.length; i++) {
    const [label, bg, file, fg, border] = cells[i];
    const col = i % 3, row = Math.floor(i / 3);
    const x = 120 + col * 570, y = 320 + row * 330;
    rect(x, y, 540, 300, bg, { radius: 18, stroke: border ? '#E2E2E2' : null });
    const iso = file.includes('isotipo');
    await image(file, iso ? x + 205 : x + 110, iso ? y + 60 : y + 55, iso ? 130 : 320);
    text(label, x + 24, y + 252, { size: 17, weight: 500, color: fg, opacity: 0.85 });
  }
}

async function seguridad() {
  newBoard('Área de seguridad', C.white);
  header('08', 'Protección', 'Área de seguridad');
  const LW = 760, k = LW / 762, LH = 350 * k, x0 = 420, y0 = 420, m = 170 * k * 0.5; // margen = x/2
  rect(x0 - m, y0 - m, LW + 2 * m, LH + 2 * m, '#FFF1F1', { stroke: C.red, strokeWidth: 2, dashed: true, name: 'Área de seguridad' });
  rect(x0, y0, LW, LH, null, { stroke: '#F3A2A5', strokeWidth: 1 });
  await image('img/logo-color-claro.png', x0, y0, LW);
  [[x0 - m, y0 + LH / 2 - 20], [x0 + LW + 6, y0 + LH / 2 - 20], [x0 + LW / 2 - 20, y0 - m + 2], [x0 + LW / 2 - 20, y0 + LH + 4]]
    .forEach(([x, y]) => text('½x', x + 4, y, { size: 22, weight: 700, color: C.red }));
  text('Alrededor del logotipo se reserva un espacio libre igual a la mitad de la unidad x (½ del diámetro del punto rojo). Ningún texto, imagen o borde puede invadir esta zona.',
    1340, 420, { size: 24, weight: 400, color: '#55555B', w: 460, lh: 1.6 });
  text('En el isotipo, el área de seguridad es igual a ¼ de su ancho.', 1340, 700, { size: 22, weight: 600, color: C.ink, w: 460 });
}

async function minimos() {
  newBoard('Tamaños mínimos', C.white);
  header('09', 'Legibilidad', 'Tamaños mínimos');
  const items = [
    ['Logo completo · impreso', '30 mm de ancho', 'img/logo-color-claro.png', 300],
    ['Logo completo · digital', '120 px de ancho', 'img/logo-color-claro.png', 180],
    ['Isotipo · impreso', '10 mm de ancho', 'img/isotipo-claro.png', 100],
    ['Isotipo · digital', '32 px de ancho', 'img/isotipo-claro.png', 48]
  ];
  for (let i = 0; i < items.length; i++) {
    const [t, v, file, w] = items[i];
    const x = 120 + i * 430;
    rect(x, 330, 400, 380, C.bone, { radius: 18 });
    await image(file, x + (400 - w) / 2, 520 - (file.includes('isotipo') ? w * 344 / 394 : w * 350 / 762) / 2, w);
    text(t, x, 740, { size: 22, weight: 600 });
    text(v, x, 780, { size: 40, weight: 800, color: C.red });
  }
  text('Por debajo de estas medidas el descriptor "Producción audiovisual" deja de leerse: en ese caso usa el logo sin descriptor o el isotipo.',
    120, 880, { size: 22, weight: 400, color: '#55555B', w: 1500 });
}

async function incorrectos() {
  newBoard('Usos incorrectos', C.white);
  header('10', 'Evitar', 'Usos incorrectos');
  const cells = [
    ['No deformar ni estirar', async (x, y) => { await image('img/logo-color-claro.png', x + 60, y + 80, 420, 120, { keep: false }); }],
    ['No rotar', async (x, y) => { const r = await image('img/logo-color-claro.png', x + 120, y + 50, 300); r.rotate(-18); }],
    ['No cambiar los colores', async (x, y) => { await image('img/logo-colores-incorrectos.png', x + 120, y + 45, 300); }],
    ['No usar sobre fondos sin contraste', async (x, y) => { rect(x, y, 540, 280, '#2B2B30', { radius: 18 }); await image('img/logo-mono-negro.png', x + 120, y + 45, 300); }],
    ['No agregar sombras ni efectos', async (x, y) => { const r = await image('img/logo-color-claro.png', x + 120, y + 45, 300); r.shadows = [{ style: 'drop-shadow', offsetX: 14, offsetY: 14, blur: 12, spread: 0, color: { color: '#000000', opacity: 0.55 }, hidden: false }]; }],
    ['No colocar sobre fotos recargadas', async (x, y) => { await image('img/foto-entrenamiento.jpg', x, y, 540, 280, { radius: 18 }); await image('img/logo-color-claro.png', x + 120, y + 45, 300); }]
  ];
  for (let i = 0; i < cells.length; i++) {
    const [label, draw] = cells[i];
    const col = i % 3, row = Math.floor(i / 3);
    const x = 120 + col * 570, y = 310 + row * 335;
    rect(x, y, 540, 280, C.bone, { radius: 18 });
    try { await draw(x, y); } catch (e) { log('incorrecto', label, e); }
    circle(x + 490, y + 14, 36, C.red);
    text('✕', x + 499, y + 15, { size: 22, weight: 700, color: C.white });
    text(label, x, y + 290, { size: 19, weight: 500, color: C.ink });
  }
}

function paleta() {
  newBoard('Paleta de color', C.white);
  header('11', 'Color', 'Paleta de color');
  const colors = [
    ['Rojo Toki', C.red, '255 · 19 · 29', '0 · 93 · 89 · 0', 'Principal. Punto del logo, botones y acentos.', true],
    ['Negro Toki', C.black, '11 · 11 · 12', '60 · 40 · 40 · 100', 'Principal. Textos y fondos de alto impacto.', true],
    ['Blanco', C.white, '255 · 255 · 255', '0 · 0 · 0 · 0', 'Principal. Fondos y logo sobre oscuro.', true],
    ['Rojo profundo', C.redDeep, '181 · 20 · 26', '0 · 89 · 86 · 29', 'Secundario. Estados hover y sombras de color.'],
    ['Gris medio', C.gray, '138 · 138 · 144', '4 · 4 · 0 · 44', 'Secundario. Textos de apoyo y pies.'],
    ['Hueso', C.bone, '245 · 244 · 242', '0 · 0 · 1 · 4', 'Secundario. Fondos suaves y tarjetas.']
  ];
  colors.forEach(([n, hex, rgb, cmyk, use, main], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 120 + col * 570, y = 300 + row * 345;
    rect(x, y, 540, 180, hex, { radius: 18, stroke: (hex === C.white || hex === C.bone) ? '#E2E2E2' : null, name: n });
    text(n + (main ? '' : ''), x, y + 196, { size: 26, weight: 700 });
    text('HEX ' + hex + '    RGB ' + rgb + '    CMYK ' + cmyk, x, y + 236, { size: 15, weight: 500, color: '#55555B' });
    text(use, x, y + 262, { size: 15, weight: 400, color: C.gray, w: 520 });
  });
  text('Proporción recomendada: 60 % negro o blanco · 30 % el contrario · 10 % rojo. El rojo es un acento: no lo uses en grandes bloques de texto.',
    120, 950, { size: 18, weight: 500, color: C.ink, w: 1680 });
}

function tipografia() {
  newBoard('Tipografía', C.white);
  header('12', 'Tipografía', 'Familias tipográficas');
  // Principal
  rect(120, 310, 1000, 640, C.black, { radius: 24 });
  text('Principal', 170, 350, { size: 18, weight: 600, ls: 4, upper: true, color: C.red });
  text('Poppins', 170, 380, { size: 120, weight: 700, color: C.white, ls: -3 });
  text('Aa', 860, 380, { size: 120, weight: 300, color: C.red });
  text('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ\nabcdefghijklmnñopqrstuvwxyz\n0123456789 ¿?¡!@#&%', 170, 560, { size: 28, weight: 400, color: '#CFCFD4', lh: 1.5 });
  text('Light 300 · Regular 400 · Medium 500 · SemiBold 600 · Bold 700 · ExtraBold 800', 170, 740, { size: 18, weight: 500, color: C.gray });
  text('Títulos, botones, cifras y textos de interfaz.', 170, 870, { size: 22, weight: 400, color: C.white });
  // Secundaria y jerarquía
  text('Secundaria', 1180, 330, { size: 18, weight: 600, ls: 4, upper: true, color: C.red });
  text('Raleway', 1180, 360, { font: 'Raleway', size: 80, weight: 300, color: C.ink });
  text('Textos editoriales, citas y descripciones largas en Light 300 o Regular 400.', 1180, 470, { font: 'Raleway', size: 20, weight: 400, color: '#55555B', w: 600 });
  rect(1180, 560, 620, 1, '#E2E2E2');
  text('Jerarquía', 1180, 590, { size: 18, weight: 600, ls: 4, upper: true, color: C.red });
  text('Título · Poppins Bold 64', 1180, 630, { size: 40, weight: 700 });
  text('Subtítulo · Poppins SemiBold 32', 1180, 700, { size: 26, weight: 600 });
  text('ETIQUETA · POPPINS SEMIBOLD 14 · +22 %', 1180, 755, { size: 16, weight: 600, ls: 3, color: C.red });
  text('Cuerpo · Poppins Light 18 con interlineado 1,6 para lectura cómoda en pantalla y papel.', 1180, 800, { size: 20, weight: 300, w: 600, lh: 1.6 });
}

async function elementos() {
  newBoard('Elementos gráficos', C.black);
  header('13', 'Recursos', 'Elementos gráficos', true);
  // Punto rojo
  rect(120, 320, 520, 600, C.ink, { radius: 24 });
  circle(300, 420, 160, C.red);
  text('El punto REC', 170, 650, { size: 30, weight: 700, color: C.white });
  text('Se usa como viñeta, indicador de "en vivo" o acento junto a etiquetas.', 170, 700, { size: 20, weight: 300, color: '#BDBDC2', w: 420 });
  // Encuadre con corchetes
  rect(700, 320, 520, 600, C.ink, { radius: 24 });
  rect(790, 400, 18, 220, C.white, { radius: 9 }); rect(790, 400, 70, 18, C.white, { radius: 9 }); rect(790, 602, 70, 18, C.white, { radius: 9 });
  rect(1112, 400, 18, 220, C.white, { radius: 9 }); rect(1060, 400, 70, 18, C.white, { radius: 9 }); rect(1060, 602, 70, 18, C.white, { radius: 9 });
  text('Contenido', 880, 488, { size: 34, weight: 700, color: C.white });
  text('El encuadre', 750, 650, { size: 30, weight: 700, color: C.white });
  text('Los corchetes enmarcan títulos, fotos o cifras importantes, como el visor de una cámara.', 750, 700, { size: 20, weight: 300, color: '#BDBDC2', w: 420 });
  // Etiqueta + botón
  rect(1280, 320, 520, 600, C.ink, { radius: 24 });
  circle(1340, 432, 12, C.red);
  text('QUIÉNES SOMOS', 1364, 420, { size: 18, weight: 600, ls: 4, color: C.red });
  rect(1330, 490, 280, 64, C.red, { radius: 32 });
  text('Cotizar ahora', 1380, 507, { size: 22, weight: 600, color: C.white });
  rect(1330, 576, 280, 64, null, { radius: 32, stroke: '#FFFFFF', strokeWidth: 2 });
  text('Ver galería', 1400, 593, { size: 22, weight: 600, color: C.white });
  text('Etiquetas y botones', 1330, 650, { size: 30, weight: 700, color: C.white });
  text('Botones de forma píldora: rojo para la acción principal, contorno para la secundaria.', 1330, 700, { size: 20, weight: 300, color: '#BDBDC2', w: 420 });
}

async function aplicaciones() {
  newBoard('Aplicaciones · Papelería y redes', C.bone);
  header('14', 'Aplicaciones', 'Aplicaciones de la marca');
  // Tarjeta de presentación (frente y dorso) 85 x 55 mm
  rect(120, 330, 540, 350, C.black, { radius: 16, name: 'Tarjeta · frente' });
  await image('img/logo-color-oscuro.png', 210, 420, 360);
  rect(120, 710, 540, 350 - 80, C.white, { radius: 16, name: 'Tarjeta · dorso' });
  circle(160, 750, 16, C.red);
  text('Nombre Apellido', 188, 738, { size: 26, weight: 700 });
  text('Producción audiovisual', 160, 780, { size: 16, weight: 400, color: C.gray });
  text('WhatsApp +591 64023182\nTikTok @toki.media\nLa Paz · El Alto, Bolivia', 160, 830, { size: 17, weight: 400, lh: 1.6 });
  await image('img/isotipo-claro.png', 560, 860, 70);
  text('Tarjeta de presentación · 85 × 55 mm', 120, 945, { size: 16, weight: 500, color: C.gray });
  // Post 1:1
  await image('img/foto-pareja.jpg', 720, 330, 560, 560, { name: 'Post · foto' });
  rect(720, 330, 560, 560, C.black, { opacity: 0.35, name: 'Velo' });
  await image('img/logo-mono-blanco.png', 760, 360, 130);
  rect(720, 760, 560, 130, C.black, { opacity: 0.85 });
  circle(752, 793, 12, C.red);
  text('BODAS · 15 AÑOS · EVENTOS', 776, 782, { size: 15, weight: 600, ls: 3, color: C.red });
  text('Tu historia, en foto y video.', 752, 812, { size: 30, weight: 700, color: C.white });
  text('Publicación para redes · 1080 × 1080 px', 720, 945, { size: 16, weight: 500, color: C.gray });
  // Story / reel 9:16 con marca de agua
  await image('img/foto-novios.jpg', 1340, 330, 320, 570, { name: 'Story · foto' });
  rect(1340, 780, 320, 120, C.red);
  text('Agenda tu fecha', 1364, 800, { size: 26, weight: 700, color: C.white });
  text('WhatsApp 64023182', 1364, 840, { size: 18, weight: 400, color: C.white });
  await image('img/isotipo-oscuro.png', 1600, 350, 44);
  text('Historia / Reel · 1080 × 1920 px', 1340, 945, { size: 16, weight: 500, color: C.gray });
  text('Marca de agua: isotipo blanco al 80 % en una esquina superior, a ½x del borde.', 1700, 400, { size: 15, weight: 400, color: '#55555B', w: 120 });
}

async function cierre() {
  newBoard('Contacto', C.red);
  await image('img/logo-mono-blanco.png', 580, 260, 760);
  text('Producción audiovisual donde estés.', 0, 700, { size: 40, weight: 300, color: C.white, align: 'center', w: W });
  text('WhatsApp +591 64023182   ·   TikTok @toki.media   ·   kaal-i-vayn.github.io/toki-web', 0, 860, { size: 24, weight: 500, color: C.white, align: 'center', w: W });
  text('Ante cualquier duda sobre el uso de la marca, consulta con el equipo de Toki antes de publicar.', 0, 960, { size: 18, weight: 400, color: '#FFD3D5', align: 'center', w: W });
}

function biblioteca() {
  try {
    const lib = penpot.library.local;
    if (lib.colors.some(c => c.name === 'Rojo Toki')) return;
    [['Rojo Toki', C.red], ['Negro Toki', C.black], ['Blanco', C.white], ['Rojo profundo', C.redDeep], ['Gris medio', C.gray], ['Hueso', C.bone]]
      .forEach(([n, hex]) => { const c = lib.createColor(); c.name = n; c.path = 'Toki'; c.color = hex; c.opacity = 1; });
    [['Título', 64, '700'], ['Subtítulo', 32, '600'], ['Etiqueta', 14, '600'], ['Cuerpo', 18, '300']].forEach(([n, s, w]) => {
      const t = lib.createTypography(); t.name = n; t.path = 'Toki';
      const f = findFont('Poppins');
      if (f) { const v = f.variants.find(x => String(x.fontWeight) === w && x.fontStyle === 'normal') || f.variants[0]; try { t.setFont(f, v); } catch (e) {} }
      t.fontSize = String(s); t.lineHeight = n === 'Cuerpo' ? '1.6' : '1.2';
    });
  } catch (e) { log('biblioteca', e); }
}

async function main() {
  try { penpot.currentPage.name = 'Manual de identidad'; } catch (e) {}
  const steps = [portada, indice, quienes, mision, logotipo, construccion, versiones, seguridad, minimos, incorrectos, paleta, tipografia, elementos, aplicaciones, cierre];
  for (const s of steps) {
    try { await s(); } catch (e) { log('Error en', s.name, e && e.message ? e.message : e); }
  }
  biblioteca();
  log('Manual listo');
  setTimeout(() => { try { penpot.closePlugin(); } catch (e) {} }, 1500);
}
main();
