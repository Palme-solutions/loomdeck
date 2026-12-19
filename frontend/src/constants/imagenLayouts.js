// Catálogo del sistema de imágenes de LoomDeck.
// Todo lo "nuevo" viaja en un único campo JSON (`imagen_extra`) para no tocar
// los campos existentes: imagen_ancho, imagen_alineacion, imagen_ajuste.

export const POSICIONES = [
  { id: 'arriba', label: 'Arriba', ayuda: 'Imagen arriba y el texto debajo' },
  { id: 'abajo', label: 'Abajo', ayuda: 'El texto primero y la imagen al final' },
  { id: 'izquierda', label: 'Izquierda', ayuda: 'Flota a la izquierda y el texto la rodea' },
  { id: 'derecha', label: 'Derecha', ayuda: 'Flota a la derecha y el texto la rodea' },
  { id: 'columna-izq', label: 'Columna izq.', ayuda: 'Dos columnas: imagen | texto' },
  { id: 'columna-der', label: 'Columna der.', ayuda: 'Dos columnas: texto | imagen' },
  { id: 'dentro', label: 'Entre párrafos', ayuda: 'Se inserta justo donde tú elijas' },
  { id: 'fondo', label: 'Portada', ayuda: 'El texto va escrito sobre la imagen' },
];
export const POS_IDS = POSICIONES.map((p) => p.id);

export const FORMAS = [
  { id: 'redondeada', label: 'Suave' },
  { id: 'cuadrada', label: 'Recta' },
  { id: 'circulo', label: 'Círculo' },
  { id: 'arco', label: 'Arco' },
  { id: 'blob', label: 'Blob' },
  { id: 'hexagono', label: 'Hexágono' },
  { id: 'corazon', label: 'Corazón' },
  { id: 'estrella', label: 'Estrella' },
];

// `recorte: true` = usa clip-path (no admite borde; se le pone sombra con drop-shadow).
export const ESTILO_FORMA = {
  redondeada: { className: 'rounded-2xl', style: {} },
  cuadrada: { className: 'rounded-md', style: {} },
  circulo: { className: 'rounded-full', style: { aspectRatio: '1 / 1' } },
  arco: {
    className: '',
    style: { borderRadius: '9999px 9999px 1rem 1rem', aspectRatio: '3 / 4' },
  },
  blob: {
    className: '',
    style: { borderRadius: '60% 40% 55% 45% / 50% 60% 40% 50%', aspectRatio: '1 / 1' },
  },
  hexagono: {
    className: '',
    recorte: true,
    style: {
      clipPath: 'polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)',
      aspectRatio: '1 / 1',
    },
  },
  corazon: {
    className: '',
    recorte: true,
    style: { clipPath: 'url(#loom-corazon)', aspectRatio: '1 / 1' }, // ver <DefsFormasImagen />
  },
  estrella: {
    className: '',
    recorte: true,
    style: {
      clipPath:
        'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
      aspectRatio: '1 / 1',
    },
  },
};

export const MARCOS = [
  { id: 'simple', label: 'Suave' },
  { id: 'ninguno', label: 'Sin marco' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'cinta', label: 'Cinta' },
  { id: 'sticker', label: 'Pegatina' },
];

export const FILTROS = [
  { id: 'ninguno', label: 'Natural', css: 'none' },
  { id: 'suave', label: 'Suave', css: 'brightness(1.06) contrast(0.92) saturate(0.9)' },
  { id: 'calido', label: 'Cálido', css: 'sepia(0.25) saturate(1.25) hue-rotate(-8deg)' },
  {
    id: 'atardecer',
    label: 'Atardecer',
    css: 'saturate(1.1) contrast(1.02)',
    overlay: 'linear-gradient(135deg, rgba(167,139,250,.55), rgba(253,186,116,.5))',
  },
  { id: 'byn', label: 'B/N', css: 'grayscale(1) contrast(1.05)' },
  { id: 'sepia', label: 'Sepia', css: 'sepia(0.8)' },
  { id: 'vivo', label: 'Vivo', css: 'saturate(1.5) contrast(1.06)' },
];

export const MAX_PINES = 8;

export const CFG_BASE = {
  ancho: 100,
  ajuste: 'cover',
  posicion: 'arriba',
  forma: 'redondeada',
  marco: 'simple',
  filtro: 'ninguno',
  giro: 0,
  pie: '',
  alt: '',
  parrafo: 1,
  pines: [],
};

// Combos de un clic. No pisan pie, alt, notas ni el punto de inserción.
export const PLANTILLAS = [
  { id: 'clasica', nombre: 'Clásica', cfg: { posicion: 'arriba', ancho: 100 } },
  { id: 'revista', nombre: 'Revista', cfg: { posicion: 'derecha', ancho: 42 } },
  {
    id: 'polaroid',
    nombre: 'Polaroid',
    cfg: { posicion: 'izquierda', ancho: 44, forma: 'cuadrada', marco: 'polaroid', giro: -3, filtro: 'calido' },
  },
  {
    id: 'pegatina',
    nombre: 'Pegatina',
    cfg: { posicion: 'derecha', ancho: 34, forma: 'estrella', marco: 'sticker', giro: 6 },
  },
  {
    id: 'corazon',
    nombre: 'Con cariño',
    cfg: { posicion: 'izquierda', ancho: 36, forma: 'corazon', marco: 'sticker', giro: -5, filtro: 'suave' },
  },
  {
    id: 'cinta',
    nombre: 'Con cinta',
    cfg: { posicion: 'arriba', ancho: 62, forma: 'cuadrada', marco: 'cinta', giro: -2, filtro: 'suave' },
  },
  { id: 'guia', nombre: 'Guía', cfg: { posicion: 'columna-izq', ancho: 50 } },
  {
    id: 'portada',
    nombre: 'Portada',
    cfg: { posicion: 'fondo', ancho: 100, marco: 'ninguno', filtro: 'atardecer' },
  },
];

// ---------- helpers ----------
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function estiloFiltro(id) {
  return FILTROS.find((f) => f.id === id) || FILTROS[0];
}

/** Polaroid y Pastel necesitan una forma rectangular; en otras formas caen a "Suave". */
export function marcoEfectivo({ marco, forma }) {
  if ((marco === 'polaroid' || marco === 'pastel') && forma !== 'redondeada' && forma !== 'cuadrada') {
    return 'simple';
  }
  return marco;
}

export const posicionDesdeAlineacion = (al) =>
  al === 'left' ? 'izquierda' : al === 'right' ? 'derecha' : 'arriba';

export const alineacionDesdePosicion = (pos) =>
  pos === 'izquierda' || pos === 'columna-izq' ? 'left' : pos === 'derecha' || pos === 'columna-der' ? 'right' : 'center';

function parseExtra(raw) {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) || {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? raw : {};
}

function limpiarExtra(x) {
  const valido = (lista, v, def) => (lista.some((i) => i.id === v) ? v : def);
  return {
    posicion: POS_IDS.includes(x.posicion) ? x.posicion : null,
    forma: valido(FORMAS, x.forma, CFG_BASE.forma),
    marco: valido(MARCOS, x.marco, CFG_BASE.marco),
    filtro: valido(FILTROS, x.filtro, CFG_BASE.filtro),
    giro: clamp(Number(x.giro) || 0, -6, 6),
    pie: String(x.pie || '').slice(0, 140),
    alt: String(x.alt || '').slice(0, 160),
    parrafo: clamp(parseInt(x.parrafo, 10) || 1, 1, 99),
    pines: (Array.isArray(x.pines) ? x.pines : []).slice(0, MAX_PINES).map((p) => ({
      x: clamp(Number(p.x) || 0, 0, 100),
      y: clamp(Number(p.y) || 0, 0, 100),
      t: String(p.t || '').slice(0, 120),
    })),
  };
}

/** Configuración visual completa de una entrada (compatible con entradas antiguas). */
export function cfgDesdeEntrada(entrada) {
  const extra = limpiarExtra(parseExtra(entrada.imagen_extra));
  const esCodigo = entrada.estilo_tarjeta === 'codigo';
  let posicion = extra.posicion || posicionDesdeAlineacion(entrada.imagen_alineacion);
  // Antes, en las tarjetas de código la imagen siempre quedaba debajo del bloque.
  if (!extra.posicion && esCodigo && posicion === 'arriba') posicion = 'abajo';
  return {
    ...CFG_BASE,
    ...extra,
    posicion,
    ancho: clamp(Number(entrada.imagen_ancho) || 100, 30, 100),
    ajuste: entrada.imagen_ajuste === 'contain' ? 'contain' : 'cover',
  };
}

/** Campos que se envían al backend. */
export function cfgParaServidor(cfg, esCodigo = false) {
  const posicion =
    esCodigo && (cfg.posicion === 'dentro' || cfg.posicion === 'fondo') ? 'abajo' : cfg.posicion;
  return {
    imagen_ancho: String(cfg.ancho),
    imagen_alineacion: alineacionDesdePosicion(posicion),
    imagen_ajuste: cfg.ajuste,
    imagen_extra: JSON.stringify({
      posicion,
      forma: cfg.forma,
      marco: cfg.marco,
      filtro: cfg.filtro,
      giro: cfg.giro,
      pie: cfg.pie,
      alt: cfg.alt,
      parrafo: cfg.parrafo,
      pines: cfg.pines,
    }),
  };
}