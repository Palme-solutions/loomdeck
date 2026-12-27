import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { BookOpen, Globe, ArrowLeft } from 'lucide-react';
import { getTemaPublico } from '../api';
import { ICON_MAP } from '../constants/temaConfig';
import { cfgDesdeEntrada } from '../constants/imagenLayouts';
import ComposicionImagen from '../components/ComposicionImagen';
import { DefsFormasImagen } from '../components/ImagenEntrada';
import SmartWidgetHost from '../components/widgets/SmartWidgetHost';

const fechaLocal = (f) => new Date(f).toLocaleString('es-CL');

function TextoPublico({ html, estilo, color, sobreImagen = false }) {
  const limpio = useMemo(() => DOMPurify.sanitize(html || ''), [html]);
  if (!limpio) return null;

  const comun =
    '[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_a]:underline-offset-2';

  if (estilo === 'cita') {
    return (
      <blockquote
        className={`flow-root pl-4 py-1.5 pr-3 border-l-4 italic rounded-r-xl text-sm leading-relaxed ${comun} ${
          sobreImagen ? 'bg-white/10 text-white' : 'bg-violet-50/40 text-slate-700'
        }`}
        style={{ borderColor: sobreImagen ? 'rgba(255,255,255,.7)' : color }}
        dangerouslySetInnerHTML={{ __html: limpio }}
      />
    );
  }

  return (
    <div
      className={`text-sm sm:text-[15px] leading-relaxed [&_p]:mb-1.5 [&_p:last-child]:mb-0 ${comun} ${
        sobreImagen ? 'text-white' : 'text-slate-800'
      }`}
      dangerouslySetInnerHTML={{ __html: limpio }}
    />
  );
}

export default function TemaPublicoPage() {
  const { slug } = useParams();
  const [tema, setTema] = useState(null);
  const [entradas, setEntradas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');
    getTemaPublico(slug)
      .then((res) => {
        if (!activo) return;
        setTema(res.data.tema);
        setEntradas(res.data.entradas || []);
      })
      .catch(() => {
        if (!activo) return;
        setError('Este hilo no existe o es privado.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [slug]);

  const { principales, respuestasPor } = useMemo(() => {
    const propias = entradas.filter((e) => !e.es_comentario);
    const porPadre = new Map();
    propias.forEach((e) => {
      if (e.padre) porPadre.set(e.padre, [...(porPadre.get(e.padre) || []), e]);
    });
    return {
      principales: propias.filter((e) => !e.padre),
      respuestasPor: porPadre,
    };
  }, [entradas]);

  if (cargando) {
    return (
      <p className="text-center text-sm text-slate-600 mt-20">Cargando hilo público...</p>
    );
  }

  if (error || !tema) {
    return (
      <div className="max-w-md mx-auto mt-20 px-4 text-center space-y-4">
        <div className="p-6 rounded-3xl bg-white/90 border border-slate-200 shadow-sm space-y-3">
          <p className="text-sm font-medium text-slate-700">{error || 'Hilo no disponible.'}</p>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-violet-600 text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ir a LoomDeck
          </Link>
        </div>
      </div>
    );
  }

  const Icono = ICON_MAP[tema.icono] || BookOpen;

  const renderContenido = (entrada) => {
    const esCodigo = entrada.estilo_tarjeta === 'codigo';
    const renderTexto = (h, o) =>
      esCodigo ? (
        <pre className="p-3 rounded-2xl bg-[#0f172a] text-slate-100 text-xs font-mono overflow-x-auto">
          <code>{h}</code>
        </pre>
      ) : (
        <TextoPublico
          estilo={entrada.estilo_tarjeta}
          html={h}
          color={tema.color_acento}
          {...o}
        />
      );

    return (
      <>
        {entrada.imagen ? (
          <ComposicionImagen
            src={entrada.imagen}
            cfg={cfgDesdeEntrada(entrada)}
            html={entrada.contenido || ''}
            esCodigo={esCodigo}
            renderTexto={renderTexto}
          />
        ) : (
          renderTexto(entrada.contenido || '')
        )}
        <SmartWidgetHost
          entradaId={`pub-${entrada.id}`}
          html={entrada.contenido || ''}
          mode={entrada.mode || entrada.icon_type}
          icono={tema.icono}
          colorAcento={tema.color_acento}
        />
      </>
    );
  };

  return (
    <main className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-5">
      <DefsFormasImagen />

      <header className="p-4 sm:p-5 rounded-3xl bg-white/90 border border-white shadow-sm flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${tema.color_acento}22` }}
          >
            <Icono className="w-5 h-5" style={{ color: tema.color_acento }} />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 break-words">
              {tema.titulo}
            </h1>
            {tema.descripcion && (
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{tema.descripcion}</p>
            )}
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 shrink-0">
          <Globe className="w-3 h-3" />
          Público
        </span>
      </header>

      <div className="space-y-4 pb-10">
        {principales.length === 0 && (
          <div className="text-center py-10 rounded-3xl bg-white/70 border border-dashed border-violet-200 text-sm text-slate-500">
            Este hilo aún no tiene entradas publicadas.
          </div>
        )}

        {principales.map((entrada) => {
          const respuestas = respuestasPor.get(entrada.id) || [];
          return (
            <div key={entrada.id} className="space-y-2.5">
              <article className="p-4 sm:p-5 rounded-3xl bg-white/95 border border-white shadow-sm">
                {renderContenido(entrada)}
                <p className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  {fechaLocal(entrada.fecha_creacion)}
                </p>
              </article>

              {respuestas.length > 0 && (
                <div className="ml-3 sm:ml-6 pl-3 sm:pl-5 border-l-2 border-violet-200/90 space-y-2.5">
                  {respuestas.map((resp) => (
                    <article
                      key={resp.id}
                      className="p-3.5 sm:p-4 rounded-2xl bg-white/90 border border-violet-100/80 shadow-sm"
                    >
                      {renderContenido(resp)}
                      <p className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                        {fechaLocal(resp.fecha_creacion)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}