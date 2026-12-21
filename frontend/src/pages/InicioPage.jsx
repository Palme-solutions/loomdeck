import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  BookOpen,
  SlidersHorizontal,
  MessageSquareText,
  Sparkles,
  FileEdit,
  Globe,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { getTemas } from '../api';
import { ICON_MAP } from '../constants/temaConfig';

function leerBorradoresLocales() {
  const encontrados = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const clave = localStorage.key(i);
      if (!clave || !clave.startsWith('loomdeck:borrador:')) continue;
      const slug = clave.replace('loomdeck:borrador:', '');
      const raw = JSON.parse(localStorage.getItem(clave) || 'null');
      const texto = (raw?.contenido || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (texto) {
        encontrados.push({ slug, preview: texto.slice(0, 90) });
      }
    }
  } catch {
    /* ignorar */
  }
  return encontrados;
}

export default function InicioPage({ perfil }) {
  const navigate = useNavigate();
  const [temas, setTemas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [borradores] = useState(() => leerBorradoresLocales());

  const cargarTemas = useCallback(() => {
    setCargando(true);
    setError('');
    getTemas()
      .then((res) => setTemas(res.data))
      .catch((err) => {
        console.error(err);
        setError(
          err.response?.status === 401
            ? 'Tu sesión expiró. Vuelve a iniciar sesión.'
            : 'No se pudieron cargar tus datos. Revisa tu conexión.'
        );
      })
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    cargarTemas();
  }, [cargarTemas]);

  const { totalEntradas, publicos, temaDestacado, temasRecientes } = useMemo(() => {
    const total = temas.reduce((acc, t) => acc + (t.total_entradas || 0), 0);
    const pub = temas.filter((t) => t.es_publico).length;
    const ordenados = [...temas].sort(
      (a, b) => (b.total_entradas || 0) - (a.total_entradas || 0)
    );
    return {
      totalEntradas: total,
      publicos: pub,
      temaDestacado: ordenados[0] || null,
      temasRecientes: ordenados.slice(0, 6),
    };
  }, [temas]);

  const resolverTituloTema = (slugOrId) => {
    const t = temas.find(
      (item) => item.slug === slugOrId || String(item.id) === String(slugOrId)
    );
    return t?.titulo || `Tema #${slugOrId}`;
  };

  return (
    <main className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-6">
      {/* Cabecera de bienvenida */}
      <section className="p-6 sm:p-7 rounded-3xl bg-white/80 backdrop-blur-xl border border-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Panel principal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Hola, {perfil.nombre} {perfil.emoji}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{perfil.bio}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('/anillo')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-sm font-semibold shadow-md transition hover:brightness-105 cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            Abrir anillo
          </button>
          <button
            onClick={() => navigate('/temas/gestionar')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-violet-50 border border-violet-200 text-violet-700 text-sm font-semibold transition cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Gestionar temas
          </button>
        </div>
      </section>

      {/* Error de carga */}
      {error && (
        <section className="p-5 rounded-3xl bg-white/85 border border-rose-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm font-medium text-rose-600">{error}</p>
          <button
            onClick={cargarTemas}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reintentar
          </button>
        </section>
      )}

      {/* Métricas rápidas con skeleton */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Temas activos</p>
          {cargando ? (
            <div className="h-9 w-16 rounded-xl bg-slate-200/80 animate-pulse mt-1" />
          ) : (
            <p className="text-3xl font-extrabold text-violet-600 mt-1">
              {temas.length}
            </p>
          )}
        </div>
        <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Entradas totales</p>
          {cargando ? (
            <div className="h-9 w-16 rounded-xl bg-slate-200/80 animate-pulse mt-1" />
          ) : (
            <p className="text-3xl font-extrabold text-fuchsia-500 mt-1">
              {totalEntradas}
            </p>
          )}
        </div>
        <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Hilos públicos</p>
          {cargando ? (
            <div className="h-9 w-16 rounded-xl bg-slate-200/80 animate-pulse mt-1" />
          ) : (
            <p className="text-3xl font-extrabold text-emerald-500 mt-1">
              {publicos}
            </p>
          )}
        </div>
      </section>

      {/* Borradores sin publicar (solo si hay) */}
      {borradores.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Borradores sin publicar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {borradores.map((b) => (
              <button
                key={b.slug}
                onClick={() => navigate(`/tema/${b.slug}`)}
                className="text-left p-4 rounded-2xl bg-amber-50/80 hover:bg-amber-50 border border-amber-200/80 shadow-sm transition cursor-pointer flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                    <FileEdit className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{resolverTituloTema(b.slug)}</span>
                  </p>
                  <p className="text-xs text-amber-700/90 mt-1 line-clamp-2">
                    {b.preview}…
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Continuar donde lo dejaste */}
      {!cargando &&
        temaDestacado &&
        (() => {
          const Icono = ICON_MAP[temaDestacado.icono] || BookOpen;
          return (
            <section className="p-6 rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${temaDestacado.color_acento}22` }}
                >
                  <Icono
                    className="w-6 h-6"
                    style={{ color: temaDestacado.color_acento }}
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Hilo con más actividad
                  </p>
                  <h2 className="text-lg font-bold text-slate-900">
                    {temaDestacado.titulo}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <MessageSquareText className="w-3.5 h-3.5" />
                    {temaDestacado.total_entradas} entradas guardadas
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  navigate(`/tema/${temaDestacado.slug || temaDestacado.id}`)
                }
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white shadow-sm transition hover:brightness-105 cursor-pointer"
                style={{ backgroundColor: temaDestacado.color_acento }}
              >
                Continuar hilo
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>
          );
        })()}

      {/* Accesos rápidos a tus temas */}
      {!cargando && !error && temasRecientes.length > 0 && (
        <section className="space-y-3 pb-6">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Accesos rápidos
            </h2>
            <button
              onClick={() => navigate('/temas/gestionar')}
              className="text-xs font-semibold text-violet-600 hover:underline cursor-pointer"
            >
              Ver todos
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {temasRecientes.map((t) => {
              const Icono = ICON_MAP[t.icono] || BookOpen;
              return (
                <button
                  key={t.id}
                  onClick={() => navigate(`/tema/${t.slug || t.id}`)}
                  className="text-left p-4 rounded-2xl bg-white/80 hover:bg-white border border-white shadow-sm transition cursor-pointer flex items-start gap-3 group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${t.color_acento}20` }}
                  >
                    <Icono
                      className="w-5 h-5"
                      style={{ color: t.color_acento }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-800 truncate group-hover:text-violet-700 transition">
                        {t.titulo}
                      </h3>
                      {t.es_publico ? (
                        <Globe className="w-3 h-3 text-emerald-500 shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t.total_entradas || 0}{' '}
                      {(t.total_entradas || 0) === 1 ? 'entrada' : 'entradas'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}