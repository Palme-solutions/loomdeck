import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { ESTILO_FORMA, estiloFiltro, marcoEfectivo } from '../constants/imagenLayouts';

const SOMBRA_RECORTE = 'drop-shadow(0 4px 10px rgba(15,23,42,.18))';
// En Chromium/Brave, 4+ drop-shadow encadenados sobre clip-path colapsan la imagen.
// Con 2 sombras (borde blanco suave + profundidad) funciona en todas las formas.
const CONTORNO_PEGATINA =
  'drop-shadow(0 0 3px #fff) drop-shadow(0 6px 12px rgba(15,23,42,.24))';

/** Define el recorte en forma de corazón. Renderízalo UNA vez (en TemaPage). */
export function DefsFormasImagen() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', width: 0, height: 0 }}
    >
      <defs>
        <clipPath id="loom-corazon" clipPathUnits="objectBoundingBox">
          <path d="M0.5,0.93 C0.08,0.64 0,0.38 0.1,0.2 C0.2,0.03 0.42,0.06 0.5,0.24 C0.58,0.06 0.8,0.03 0.9,0.2 C1,0.38 0.92,0.64 0.5,0.93 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

/** Nota numerada sobre la imagen. Se abre con hover, foco de teclado o toque. */
function Pin({ n, pin }) {
  const lado =
    pin.x < 28 ? 'left-0' : pin.x > 72 ? 'right-0' : 'left-1/2 -translate-x-1/2';
  const vertical = pin.y < 30 ? 'top-full mt-4' : 'bottom-full mb-4';
  return (
    <span
      className="group absolute z-10"
      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
    >
      <button
        type="button"
        aria-label={pin.t ? `Nota ${n}: ${pin.t}` : `Nota ${n}`}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-violet-600 text-white text-[11px] font-bold ring-2 ring-white shadow-md flex items-center justify-center transition hover:scale-110 focus:scale-110 focus:outline-none focus-visible:ring-violet-300 cursor-help"
      >
        {n}
      </button>
      {pin.t && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-20 w-max max-w-[190px] rounded-xl bg-slate-900/95 px-2.5 py-1.5 text-[11px] leading-snug text-white shadow-lg opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 ${lado} ${vertical}`}
        >
          {pin.t}
        </span>
      )}
    </span>
  );
}

function Ampliada({ src, cfg, alt, onCerrar }) {
  const filtro = estiloFiltro(cfg.filtro);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCerrar]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Imagen ampliada"
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center gap-4 p-4 bg-slate-900/80 backdrop-blur-sm"
      onClick={onCerrar}
    >
      <button
        type="button"
        onClick={onCerrar}
        aria-label="Cerrar"
        className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
        <img
          src={src}
          alt={alt || cfg.pie || 'Imagen de la nota'}
          className="block max-h-[72vh] max-w-full rounded-2xl shadow-2xl"
          style={{ filter: filtro.css }}
        />
        {filtro.overlay && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ background: filtro.overlay, mixBlendMode: 'soft-light' }}
          />
        )}
        {cfg.pines.map((p, i) => (
          <Pin key={i} n={i + 1} pin={p} />
        ))}
      </div>

      {(cfg.pie || cfg.pines.length > 0) && (
        <div
          className="max-w-md w-full text-center text-sm text-white/90 space-y-2"
          onClick={(e) => e.stopPropagation()}
        >
          {cfg.pie && <p className="italic">{cfg.pie}</p>}
          {cfg.pines.length > 0 && (
            <ol className="text-left text-xs space-y-1 bg-white/10 rounded-2xl p-3">
              {cfg.pines.map((p, i) => (
                <li key={i}>
                  <span className="font-bold text-violet-200">{i + 1}.</span>{' '}
                  {p.t || 'Nota sin texto'}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>,
    document.body
  );
}

/**
 * Una imagen "con carácter": forma, marco, filtro, giro, pie y notas.
 */
export default function ImagenEntrada({ src, cfg, alt, onColocarPin }) {
  const reducir = useReducedMotion();
  const [ampliada, setAmpliada] = useState(false);

  const colocando = typeof onColocarPin === 'function';
  const forma = ESTILO_FORMA[cfg.forma] || ESTILO_FORMA.redondeada;
  const marco = marcoEfectivo(cfg);
  const filtro = estiloFiltro(cfg.filtro);
  const polaroid = marco === 'polaroid';
  const pastel = marco === 'pastel';
  const pegatina = marco === 'sticker';
  const aspectoFijo = Boolean(forma.style.aspectRatio);
  const giro = colocando ? 0 : cfg.giro || 0;

  const filtroMarco = pegatina ? CONTORNO_PEGATINA : forma.recorte ? SOMBRA_RECORTE : undefined;
  const borde =
    forma.recorte || pegatina || polaroid || marco === 'ninguno' || pastel
      ? ''
      : 'border border-slate-200/80 shadow-sm';

  const alClic = (e) => {
    if (colocando) {
      const r = e.currentTarget.getBoundingClientRect();
      onColocarPin(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    } else {
      setAmpliada(true);
    }
  };

  const alTeclado = (e) => {
    if (!colocando && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setAmpliada(true);
    }
  };

  const caja = (
    <div className="relative">
      <div style={{ filter: filtroMarco }}>
        <div
          role="button"
          tabIndex={0}
          aria-label={colocando ? 'Haz clic para colocar una nota' : 'Ampliar imagen'}
          onClick={alClic}
          onKeyDown={alTeclado}
          className={`relative overflow-hidden ${polaroid ? 'rounded-sm' : forma.className} ${borde} ${
            cfg.ajuste === 'contain' ? 'bg-slate-100/70' : ''
          } ${colocando ? 'cursor-crosshair' : 'cursor-zoom-in'}`}
          style={forma.style}
        >
          <img
            src={src}
            alt={alt || cfg.pie || 'Imagen de la nota'}
            draggable={false}
            className={`${
              aspectoFijo ? 'absolute inset-0 h-full w-full' : 'block w-full max-h-[420px]'
            } ${cfg.ajuste === 'contain' ? 'object-contain' : 'object-cover'}`}
            style={{ filter: filtro.css }}
          />
          {filtro.overlay && (
            <span
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{ background: filtro.overlay, mixBlendMode: 'soft-light' }}
            />
          )}
        </div>
      </div>
      {cfg.pines.map((p, i) => (
        <Pin key={i} n={i + 1} pin={p} />
      ))}
    </div>
  );

  let cuerpo = caja;
  if (polaroid) {
    cuerpo = (
      <div className="bg-white p-2 pb-2 rounded-md shadow-md border border-slate-100">
        {caja}
        <p className="pt-2 pb-1 text-center text-[13px] text-slate-600 font-serif italic min-h-[1.9rem]">
          {cfg.pie || '\u00A0'}
        </p>
      </div>
    );
  } else if (pastel) {
    cuerpo = (
      <div className="p-1.5 rounded-[1.4rem] bg-gradient-to-br from-violet-300 via-fuchsia-200 to-amber-200 shadow-sm">
        {caja}
      </div>
    );
  }

  return (
    <>
      <motion.figure
        className="relative m-0"
        initial={false}
        animate={{ rotate: giro }}
        whileHover={reducir || !giro ? undefined : { rotate: 0, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {marco === 'cinta' && (
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 -rotate-3 border-x border-dashed border-amber-300/70 bg-amber-200/75 shadow-sm"
          />
        )}
        {cuerpo}
        {!polaroid && cfg.pie && (
          <figcaption className="mt-1.5 text-center text-xs italic text-slate-500">
            {cfg.pie}
          </figcaption>
        )}
      </motion.figure>

      {ampliada && (
        <Ampliada src={src} cfg={cfg} alt={alt} onCerrar={() => setAmpliada(false)} />
      )}
    </>
  );
}