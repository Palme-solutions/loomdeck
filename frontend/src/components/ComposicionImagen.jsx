import ImagenEntrada from './ImagenEntrada';
import { clamp, estiloFiltro } from '../constants/imagenLayouts';
import { dividirHtml } from '../utils/htmlBloques';

const MUESTRA =
  '<p>Así se verá tu texto junto a la imagen. Cambia la posición, el tamaño o la forma y mira cómo se acomoda todo.</p>' +
  '<p>Prueba “Entre párrafos” para meter la imagen justo donde la necesites, o “Portada” para escribir sobre ella.</p>';

/**
 * Coloca una imagen y un texto según `cfg.posicion`.
 *
 * - renderTexto(html, { sobreImagen }) -> nodo React con el texto (o el bloque de código).
 * - html: contenido de la entrada (para código es el código en bruto).
 * - conMuestra: si no hay texto, usa un párrafo de ejemplo (vista previa del editor).
 * - onColocarPin: activa el modo "poner notas" en la imagen.
 */
export default function ComposicionImagen({
  src,
  cfg,
  html = '',
  renderTexto,
  esCodigo = false,
  conMuestra = false,
  onColocarPin,
}) {
  let pos = cfg.posicion;
  // "Entre párrafos" y "Portada" necesitan HTML; en código se reemplazan por "abajo".
  if (esCodigo && (pos === 'dentro' || pos === 'fondo')) pos = 'abajo';

  const hayTexto = Boolean(html && html.trim());
  const texto = hayTexto ? html : conMuestra && !esCodigo ? MUESTRA : html;
  const ancho = clamp(cfg.ancho, 30, 100);
  const col = clamp(cfg.ancho, 30, 65);
  const imagen = <ImagenEntrada src={src} cfg={cfg} alt={cfg.alt} onColocarPin={onColocarPin} />;

  if (pos === 'abajo') {
    return (
      <div className="flex flex-col gap-3">
        {renderTexto(texto)}
        <div className="mx-auto w-[var(--w)] py-1" style={{ '--w': `${ancho}%` }}>
          {imagen}
        </div>
      </div>
    );
  }

  if (pos === 'izquierda' || pos === 'derecha') {
    const lado = pos === 'izquierda' ? 'sm:float-left sm:mr-5' : 'sm:float-right sm:ml-5';
    return (
      <div className="flow-root">
        <div
          className={`mb-3 w-full py-1 sm:w-[var(--w)] ${lado}`}
          style={{ '--w': `${ancho}%` }}
        >
          {imagen}
        </div>
        {renderTexto(texto)}
      </div>
    );
  }

  if (pos === 'columna-izq') {
    return (
      <div className="grid items-center gap-4 sm:grid-cols-[var(--col)_1fr]" style={{ '--col': `${col}%` }}>
        <div className="py-1">{imagen}</div>
        <div>{renderTexto(texto)}</div>
      </div>
    );
  }

  if (pos === 'columna-der') {
    return (
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_var(--col)]" style={{ '--col': `${col}%` }}>
        <div>{renderTexto(texto)}</div>
        <div className="py-1">{imagen}</div>
      </div>
    );
  }

  if (pos === 'dentro') {
    const [antes, despues] = dividirHtml(texto, cfg.parrafo);
    return (
      <div className="flex flex-col gap-3">
        {antes && renderTexto(antes)}
        <div className="mx-auto w-[var(--w)] py-1" style={{ '--w': `${ancho}%` }}>
          {imagen}
        </div>
        {despues && renderTexto(despues)}
      </div>
    );
  }

  if (pos === 'fondo') {
    const filtro = estiloFiltro(cfg.filtro);
    return (
      <div className="relative isolate flex min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl">
        <img
          src={src}
          alt={cfg.alt || cfg.pie || 'Imagen de portada'}
          draggable={false}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          style={{ filter: filtro.css }}
        />
        {filtro.overlay && (
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{ background: filtro.overlay, mixBlendMode: 'soft-light' }}
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-900/80 via-slate-900/40 to-slate-900/5"
        />
        <div className="relative p-5 pt-28">
          {renderTexto(texto, { sobreImagen: true })}
          {cfg.pie && <p className="mt-3 text-[11px] italic text-white/80">{cfg.pie}</p>}
        </div>
      </div>
    );
  }

  // 'arriba' (por defecto)
  return (
    <div className="flex flex-col gap-3">
      <div className="mx-auto w-[var(--w)] py-1" style={{ '--w': `${ancho}%` }}>
        {imagen}
      </div>
      {renderTexto(texto)}
    </div>
  );
}