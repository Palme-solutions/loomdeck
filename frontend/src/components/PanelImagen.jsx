import { useState } from 'react';
import { ChevronDown, Crop, X } from 'lucide-react';
import ComposicionImagen from './ComposicionImagen';
import {
  POSICIONES,
  FORMAS,
  MARCOS,
  FILTROS,
  PLANTILLAS,
  MAX_PINES,
  marcoEfectivo,
} from '../constants/imagenLayouts';
import { contarBloques } from '../utils/htmlBloques';

const MINI = {
  arriba: { img: [20, 8, 60, 34], lineas: [[10, 52, 80], [10, 66, 55]] },
  abajo: { img: [20, 54, 60, 34], lineas: [[10, 10, 80], [10, 24, 55]] },
  izquierda: { img: [8, 10, 34, 36], lineas: [[48, 12, 44], [48, 26, 44], [10, 58, 80], [10, 72, 50]] },
  derecha: { img: [58, 10, 34, 36], lineas: [[8, 12, 44], [8, 26, 44], [8, 58, 80], [8, 72, 50]] },
  'columna-izq': { img: [8, 12, 40, 76], lineas: [[56, 28, 36], [56, 44, 36], [56, 60, 24]] },
  'columna-der': { img: [52, 12, 40, 76], lineas: [[8, 28, 36], [8, 44, 36], [8, 60, 24]] },
  dentro: { img: [18, 36, 64, 28], lineas: [[10, 12, 80], [10, 24, 60], [10, 72, 80], [10, 84, 50]] },
  fondo: { img: [6, 8, 88, 84], lineas: [[16, 58, 68], [16, 72, 46]], sobre: true },
};

function MiniDiseno({ id }) {
  const { img, lineas, sobre } = MINI[id];
  return (
    <span className="relative block h-9 w-full rounded-md bg-white border border-slate-200 overflow-hidden" aria-hidden="true">
      <span
        className="absolute rounded-[3px] bg-violet-300"
        style={{ left: `${img[0]}%`, top: `${img[1]}%`, width: `${img[2]}%`, height: `${img[3]}%` }}
      />
      {lineas.map(([x, y, w], i) => (
        <span
          key={i}
          className={`absolute rounded-full ${sobre ? 'bg-white/90' : 'bg-slate-300'}`}
          style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: '7%' }}
        />
      ))}
    </span>
  );
}

function Chips({ opciones, valor, onElegir, apagado = () => false }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {opciones.map((o) => {
        const off = apagado(o);
        return (
          <button
            key={o.id}
            type="button"
            disabled={off}
            aria-pressed={valor === o.id}
            onClick={() => onElegir(o.id)}
            className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-xs font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              valor === o.id
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-violet-300'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Seccion({ titulo, children, abierta = false }) {
  return (
    <details open={abierta} className="rounded-xl bg-white/70 border border-violet-100 px-3 py-2">
      <summary className="cursor-pointer select-none text-xs font-semibold text-slate-700 py-0.5">
        {titulo}
      </summary>
      <div className="space-y-3 pt-3">{children}</div>
    </details>
  );
}

const Etiqueta = ({ children }) => (
  <p className="mb-1.5 text-xs font-medium text-slate-600">{children}</p>
);

export default function PanelImagen({
  src,
  cfg,
  onChange,
  onRecortar,
  onQuitar,
  esCodigo = false,
  html = '',
  renderTexto,
}) {
  const [abierto, setAbierto] = useState(false);
  const [colocando, setColocando] = useState(false);

  const totalBloques = esCodigo ? 0 : contarBloques(html);
  const esColumna = cfg.posicion.startsWith('columna');
  const esFondo = cfg.posicion === 'fondo' && !esCodigo;
  const maxParrafo = Math.max(1, totalBloques);
  const marcoActual = marcoEfectivo(cfg);
  const posicionLabel = POSICIONES.find((p) => p.id === cfg.posicion)?.label || cfg.posicion;
  const anchoVisible = esColumna ? Math.min(Math.max(cfg.ancho, 30), 65) : cfg.ancho;

  const posNoDisponible = (p) => esCodigo && (p.id === 'dentro' || p.id === 'fondo');

  const aplicarPlantilla = (p) => {
    const pos = esCodigo && ['dentro', 'fondo'].includes(p.cfg.posicion) ? 'abajo' : p.cfg.posicion;
    onChange({
      forma: 'redondeada',
      marco: 'simple',
      filtro: 'ninguno',
      giro: 0,
      ...p.cfg,
      posicion: pos,
    });
  };

  const agregarPin = (x, y) => {
    if (cfg.pines.length >= MAX_PINES) return;
    onChange({ pines: [...cfg.pines, { x: Math.round(x), y: Math.round(y), t: '' }] });
  };
  const editarPin = (i, t) =>
    onChange({ pines: cfg.pines.map((p, k) => (k === i ? { ...p, t } : p)) });
  const quitarPin = (i) => onChange({ pines: cfg.pines.filter((_, k) => k !== i) });

  const puedeColocar = colocando && !esFondo && cfg.pines.length < MAX_PINES;

  return (
    <div className="rounded-2xl border border-violet-100 bg-violet-50/50 overflow-hidden">
      {/* Barra compacta siempre visible */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5">
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          aria-expanded={abierto}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer group"
        >
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-9 w-9 shrink-0 rounded-lg border border-violet-200/80 object-cover bg-white"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-700 group-hover:text-violet-700 transition">
                Diseño de imagen
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  abierto ? 'rotate-180' : ''
                }`}
              />
            </div>
            <p className="truncate text-[11px] text-slate-500">
              {posicionLabel}
              {!esFondo ? ` · ${anchoVisible}%` : ''}
              {cfg.pines.length > 0 ? ` · ${cfg.pines.length} nota${cfg.pines.length > 1 ? 's' : ''}` : ''}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRecortar}
            className="flex items-center gap-1 rounded-lg bg-violet-100 px-2.5 py-1.5 sm:py-1 text-xs font-semibold text-violet-700 hover:bg-violet-200/70 transition cursor-pointer"
          >
            <Crop className="h-3.5 w-3.5" />
            Recortar
          </button>
          <button
            type="button"
            onClick={onQuitar}
            aria-label="Quitar foto"
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 sm:py-1 text-xs font-medium text-rose-500 hover:bg-rose-50 transition cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Quitar</span>
          </button>
        </div>
      </div>

      {/* Panel completo desplegable en 2 columnas en escritorio */}
      {abierto && (
        <div className="border-t border-violet-100/80 p-3 lg:grid lg:grid-cols-12 lg:gap-4 lg:items-start space-y-3 lg:space-y-0">
          {/* Columna izquierda: Controles */}
          <div className="space-y-2.5 lg:col-span-7">
            {/* Plantillas rápidas */}
            <div>
              <Etiqueta>Plantillas rápidas</Etiqueta>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {PLANTILLAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => aplicarPlantilla(p)}
                    className="shrink-0 rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 sm:py-1 text-xs font-medium text-violet-700 transition hover:bg-violet-100 cursor-pointer"
                  >
                    {p.nombre}
                  </button>
                ))}
              </div>
            </div>

            {/* Posición */}
            <div>
              <Etiqueta>Dónde va la imagen</Etiqueta>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {POSICIONES.map((p) => {
                  const off = posNoDisponible(p);
                  const activa = cfg.posicion === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={off}
                      title={off ? 'No disponible en bloques de código' : p.ayuda}
                      aria-pressed={activa}
                      onClick={() => onChange({ posicion: p.id })}
                      className={`flex flex-col items-stretch gap-1 rounded-xl border p-1.5 text-[10.5px] font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        activa
                          ? 'border-violet-500 bg-violet-100 text-violet-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-violet-300'
                      }`}
                    >
                      <MiniDiseno id={p.id} />
                      <span className="truncate text-center">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {cfg.posicion === 'dentro' && !esCodigo && (
              <div>
                <Etiqueta>
                  {totalBloques === 0
                    ? 'Escribe algo de texto para elegir el punto de inserción'
                    : `Después del bloque ${Math.min(cfg.parrafo, maxParrafo)} de ${totalBloques}`}
                </Etiqueta>
                <input
                  type="range"
                  min={1}
                  max={maxParrafo}
                  value={Math.min(cfg.parrafo, maxParrafo)}
                  disabled={totalBloques === 0}
                  onChange={(e) => onChange({ parrafo: Number(e.target.value) })}
                  className="w-full accent-violet-600"
                />
              </div>
            )}

            {!esFondo && (
              <div>
                <Etiqueta>
                  {esColumna ? 'Ancho de la columna' : 'Ancho'}: {anchoVisible}%
                </Etiqueta>
                <input
                  type="range"
                  min={30}
                  max={esColumna ? 65 : 100}
                  value={anchoVisible}
                  onChange={(e) => onChange({ ancho: Number(e.target.value) })}
                  className="w-full accent-violet-600"
                />
              </div>
            )}

            {/* Estilo */}
            <Seccion titulo="Estilo: forma, marco, filtro y giro">
              <div>
                <Etiqueta>Forma</Etiqueta>
                <Chips opciones={FORMAS} valor={cfg.forma} onElegir={(forma) => onChange({ forma })} />
              </div>
              <div>
                <Etiqueta>Marco</Etiqueta>
                <Chips
                  opciones={MARCOS}
                  valor={marcoActual}
                  onElegir={(marco) => onChange({ marco })}
                  apagado={(m) =>
                    (m.id === 'polaroid' || m.id === 'pastel') &&
                    cfg.forma !== 'redondeada' &&
                    cfg.forma !== 'cuadrada'
                  }
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Polaroid y Pastel solo funcionan con las formas Suave y Recta.
                </p>
              </div>
              <div>
                <Etiqueta>Filtro</Etiqueta>
                <Chips opciones={FILTROS} valor={cfg.filtro} onElegir={(filtro) => onChange({ filtro })} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Etiqueta>Giro: {cfg.giro}°</Etiqueta>
                  {cfg.giro !== 0 && (
                    <button
                      type="button"
                      onClick={() => onChange({ giro: 0 })}
                      className="mb-1.5 text-[11px] font-medium text-violet-600 hover:underline cursor-pointer"
                    >
                      Enderezar
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  min={-6}
                  max={6}
                  step={1}
                  value={cfg.giro}
                  onChange={(e) => onChange({ giro: Number(e.target.value) })}
                  className="w-full accent-violet-600"
                />
              </div>
            </Seccion>

            {/* Pie y notas */}
            <Seccion titulo="Pie de foto y notas sobre la imagen" abierta={cfg.pines.length > 0}>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600">
                  Pie de foto
                  <input
                    type="text"
                    maxLength={140}
                    value={cfg.pie}
                    onChange={(e) => onChange({ pie: e.target.value })}
                    placeholder="Ej.: Atardecer en el cerro, 2026"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-base sm:text-xs font-normal focus:border-violet-400 focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-600">
                  Texto alternativo (para lectores de pantalla)
                  <input
                    type="text"
                    maxLength={160}
                    value={cfg.alt}
                    onChange={(e) => onChange({ alt: e.target.value })}
                    placeholder="Describe lo que se ve"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-base sm:text-xs font-normal focus:border-violet-400 focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Etiqueta>
                    Notas numeradas ({cfg.pines.length}/{MAX_PINES})
                  </Etiqueta>
                  <button
                    type="button"
                    disabled={esFondo || cfg.pines.length >= MAX_PINES}
                    onClick={() => setColocando((v) => !v)}
                    className={`mb-1.5 rounded-lg px-2.5 py-1.5 sm:py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      colocando
                        ? 'bg-violet-600 text-white'
                        : 'border border-violet-200 bg-white text-violet-700 hover:bg-violet-100'
                    }`}
                  >
                    {colocando ? 'Listo' : 'Colocar notas'}
                  </button>
                </div>
                {esFondo ? (
                  <p className="text-[11px] text-slate-400">
                    En el diseño Portada no se muestran notas. Elige otra posición para usarlas.
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    {colocando
                      ? 'Toca la vista previa para marcar un punto. Luego escribe qué quieres explicar.'
                      : 'Útil para señalar partes de una captura, un diagrama o una foto. Se muestran al pasar el cursor.'}
                  </p>
                )}
                {cfg.pines.map((p, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <input
                      type="text"
                      maxLength={120}
                      value={p.t}
                      onChange={(e) => editarPin(i, e.target.value)}
                      placeholder="¿Qué quieres señalar aquí?"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-base sm:text-xs focus:border-violet-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={`Quitar nota ${i + 1}`}
                      onClick={() => quitarPin(i)}
                      className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </Seccion>

            {/* Encuadre */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ ajuste: cfg.ajuste === 'cover' ? 'contain' : 'cover' })}
                title="Cambia entre llenar el marco (recorta bordes) o mostrar la imagen completa"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 sm:py-1 text-xs font-medium text-slate-600 cursor-pointer"
              >
                Encuadre: {cfg.ajuste === 'cover' ? 'llenar' : 'completa'}
              </button>
            </div>
          </div>

          {/* Columna derecha: Vista previa fija en escritorio */}
          <div className="rounded-2xl border border-slate-100 bg-white p-3 lg:col-span-5 lg:sticky lg:top-3">
            <p className="mb-2 text-[11px] font-medium text-slate-400">Vista previa</p>
            <ComposicionImagen
              src={src}
              cfg={cfg}
              html={html}
              esCodigo={esCodigo}
              conMuestra
              renderTexto={renderTexto}
              onColocarPin={puedeColocar ? agregarPin : undefined}
            />
          </div>
        </div>
      )}
    </div>
  );
}