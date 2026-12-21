import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, LayoutGrid, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { getTemas } from '../api';
import CarruselTemas from '../components/CarruselTemas';

export default function AnilloPage() {
  const navigate = useNavigate();
  const [temas, setTemas] = useState([]);
  const [ordenIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('loomdeck_orden_temas') || '[]');
    } catch {
      return [];
    }
  });
  const [indice, setIndice] = useState(() => {
    const guardado = Number(localStorage.getItem('loomdeck_ultimo_indice'));
    return Number.isNaN(guardado) ? 0 : guardado;
  });
  const [vistaArriba, setVistaArriba] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [es401, setEs401] = useState(false);

  const cargarTemas = useCallback(() => {
    setCargando(true);
    setError('');
    setEs401(false);

    getTemas()
      .then((res) => setTemas(res.data))
      .catch((err) => {
        console.error(err);
        if (err.response?.status === 401) {
          setEs401(true);
          setError('Tu sesión expiró. Vuelve a iniciar sesión para ver tus temas.');
        } else if (err.response) {
          setError(
            `Error del servidor (${err.response.status}) al cargar tus temas. Intenta de nuevo en un momento.`
          );
        } else {
          setError('No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.');
        }
      })
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    cargarTemas();
  }, [cargarTemas]);

  // Guardar siempre la última posición del anillo
  useEffect(() => {
    localStorage.setItem('loomdeck_ultimo_indice', String(indice));
  }, [indice]);

  const temasOrdenados = useMemo(() => {
    if (!ordenIds.length) return temas;
    const mapa = new Map(temas.map((t) => [t.id, t]));
    const ordenados = ordenIds.map((id) => mapa.get(id)).filter(Boolean);
    const faltantes = temas.filter((t) => !ordenIds.includes(t.id));
    return [...ordenados, ...faltantes];
  }, [temas, ordenIds]);

  const total = temasOrdenados.length;
  const indiceSeguro = total > 0 ? ((indice % total) + total) % total : 0;

  const mover = (dir) => {
    if (total === 0) return;
    setIndice((prev) => prev + dir);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [total]);

  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center my-4 px-4">
      <div className="max-w-5xl w-full flex items-center justify-end gap-2.5 mb-2">
        <button
          onClick={() => setVistaArriba((v) => !v)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/80 hover:bg-white border border-violet-200 shadow-sm backdrop-blur-md text-xs font-semibold text-slate-700 transition cursor-pointer"
        >
          {vistaArriba ? (
            <LayoutGrid className="w-4 h-4 text-violet-600" />
          ) : (
            <Layers className="w-4 h-4 text-violet-600" />
          )}
          {vistaArriba ? 'Vista frontal' : 'Desde arriba'}
        </button>

        <button
          onClick={() => navigate('/temas/gestionar')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/80 hover:bg-white border border-violet-200 shadow-sm backdrop-blur-md text-xs font-semibold text-violet-700 transition cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Gestionar temas
        </button>
      </div>

      {cargando && <p className="text-slate-600 text-sm">Cargando tus temas...</p>}

      {error && (
        <div className="text-center bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-rose-200 shadow-sm space-y-3 max-w-md">
          <p className="text-rose-600 text-sm font-medium">{error}</p>
          {es401 ? (
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              Iniciar sesión
            </button>
          ) : (
            <button
              onClick={cargarTemas}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          )}
        </div>
      )}

      {!cargando && !error && total === 0 && (
        <div className="text-center bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-violet-200 shadow-lg">
          <p className="text-slate-600 mb-4">
            Todavía no tienes temas en tu anillo.
          </p>
          <button
            onClick={() => navigate('/temas/gestionar')}
            className="px-5 py-2.5 rounded-2xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-medium shadow-md transition cursor-pointer"
          >
            Crear mi primer tema
          </button>
        </div>
      )}

      {!cargando && !error && total > 0 && (
        <CarruselTemas
          temasOrdenados={temasOrdenados}
          indice={indice}
          indiceSeguro={indiceSeguro}
          vistaArriba={vistaArriba}
          onMover={mover}
          onEntrarTema={(tema) => navigate(`/tema/${tema.id}`)}
        />
      )}

      <footer className="text-center text-xs text-slate-500 mt-6 pb-4">
        Usa ← → para girar · Doble clic en cualquier carta para entrar
      </footer>
    </main>
  );
}