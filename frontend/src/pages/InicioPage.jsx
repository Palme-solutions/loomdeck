import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  BookOpen,
  SlidersHorizontal,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { getTemas } from '../api';
import { ICON_MAP } from '../constants/temaConfig';

export default function InicioPage({ perfil }) {
  const navigate = useNavigate();
  const [temas, setTemas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    getTemas()
      .then((res) => setTemas(res.data))
      .catch((err) => console.error(err))
      .finally(() => setCargando(false));
  }, []);

  const totalEntradas = temas.reduce(
    (acc, t) => acc + (t.total_entradas || 0),
    0
  );
  const publicos = temas.filter((t) => t.es_publico).length;
  const temaDestacado =
    [...temas].sort((a, b) => (b.total_entradas || 0) - (a.total_entradas || 0))[0] ||
    null;

  return (
    <main className="relative z-10 max-w-5xl w-full mx-auto px-6 py-8 flex-1 space-y-6">
      {/* Cabecera de bienvenida */}
      <section className="p-7 rounded-3xl bg-white/80 backdrop-blur-xl border border-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

      {/* Métricas rápidas */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Temas activos</p>
          <p className="text-3xl font-extrabold text-violet-600 mt-1">
            {cargando ? '—' : temas.length}
          </p>
        </div>
        <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Entradas totales</p>
          <p className="text-3xl font-extrabold text-fuchsia-500 mt-1">
            {cargando ? '—' : totalEntradas}
          </p>
        </div>
        <div className="p-5 rounded-3xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Hilos públicos</p>
          <p className="text-3xl font-extrabold text-emerald-500 mt-1">
            {cargando ? '—' : publicos}
          </p>
        </div>
      </section>

      {/* Continuar donde lo dejaste */}
      {temaDestacado && (() => {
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
    </main>
  );
}