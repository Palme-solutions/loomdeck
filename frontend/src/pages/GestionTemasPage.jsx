import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  BookOpen,
} from 'lucide-react';
import {
  getTemas,
  crearTema,
  actualizarTema,
  eliminarTema,
} from '../api';
import { ICONOS, ICON_MAP, PALETA_PASTEL } from '../constants/temaConfig';
import { ICON_MODES } from '../constants/iconModes';

const CLAVE_MODOS_TEMA = 'loomdeck:modos-tema';

const leerModosTema = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(CLAVE_MODOS_TEMA) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
};

const guardarModoTema = (temaId, modo) => {
  if (!temaId) return;
  const actuales = leerModosTema();
  actuales[temaId] = modo || 'default';
  try {
    localStorage.setItem(CLAVE_MODOS_TEMA, JSON.stringify(actuales));
  } catch {
    /* ignorar */
  }
};

export default function GestionTemasPage() {
  const navigate = useNavigate();
  const [temas, setTemas] = useState([]);
  const [modosPorTema, setModosPorTema] = useState(leerModosTema);
  const [ordenIds, setOrdenIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('loomdeck_orden_temas') || '[]');
    } catch {
      return [];
    }
  });
  const [editandoId, setEditandoId] = useState(null);
  const [formTema, setFormTema] = useState({
    titulo: '',
    descripcion: '',
    color_acento: '#8b5cf6',
    icono: 'book',
    modo: 'default',
  });
  const [guardando, setGuardando] = useState(false);

  const cargarTemas = async () => {
    try {
      const res = await getTemas();
      setTemas(res.data);
      setModosPorTema(leerModosTema());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    cargarTemas();
  }, []);

  useEffect(() => {
    localStorage.setItem('loomdeck_orden_temas', JSON.stringify(ordenIds));
  }, [ordenIds]);

  const temasOrdenados = useMemo(() => {
    if (!ordenIds.length) return temas;
    const mapa = new Map(temas.map((t) => [t.id, t]));
    const ordenados = ordenIds.map((id) => mapa.get(id)).filter(Boolean);
    const faltantes = temas.filter((t) => !ordenIds.includes(t.id));
    return [...ordenados, ...faltantes];
  }, [temas, ordenIds]);

  const reordenar = (idxActual, dir) => {
    const lista = temasOrdenados.map((t) => t.id);
    const nuevoIdx = idxActual + dir;
    if (nuevoIdx < 0 || nuevoIdx >= lista.length) return;
    [lista[idxActual], lista[nuevoIdx]] = [lista[nuevoIdx], lista[idxActual]];
    setOrdenIds(lista);
  };

  const resetForm = () => {
    setEditandoId(null);
    setFormTema({
      titulo: '',
      descripcion: '',
      color_acento: '#8b5cf6',
      icono: 'book',
      modo: 'default',
    });
  };

  const iniciarEdicion = (tema) => {
    setEditandoId(tema.id);
    setFormTema({
      titulo: tema.titulo,
      descripcion: tema.descripcion || '',
      color_acento: tema.color_acento || '#8b5cf6',
      icono: tema.icono || 'book',
      modo: modosPorTema[tema.id] || tema.modo || 'default',
    });
  };

  const guardarTema = async (e) => {
    e.preventDefault();
    if (!formTema.titulo.trim()) return;
    setGuardando(true);
    const { modo, ...payload } = formTema;
    try {
      if (editandoId) {
        await actualizarTema(editandoId, payload);
        guardarModoTema(editandoId, modo);
      } else {
        const res = await crearTema(payload);
        if (res?.data?.id) {
          guardarModoTema(res.data.id, modo);
        }
      }
      await cargarTemas();
      resetForm();
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar el tema.');
    } finally {
      setGuardando(false);
    }
  };

  const borrarTema = async (id, titulo) => {
    if (!window.confirm(`¿Eliminar el tema "${titulo}" y sus entradas?`)) return;
    try {
      await eliminarTema(id);
      setOrdenIds((prev) => prev.filter((item) => item !== id));
      const actuales = leerModosTema();
      delete actuales[id];
      localStorage.setItem(CLAVE_MODOS_TEMA, JSON.stringify(actuales));
      await cargarTemas();
    } catch (err) {
      console.error(err);
    }
  };

  const modosLista = Object.values(ICON_MODES);

  return (
    <main className="relative z-10 max-w-5xl w-full mx-auto px-6 py-8 flex-1 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Gestionar temas</h2>
          <p className="text-sm text-slate-600">
            Crea, edita, borra, elige las funciones y define el orden exacto de tu anillo.
          </p>
        </div>

        <button
          onClick={() => navigate('/anillo')}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/85 hover:bg-white border border-violet-200 text-xs font-semibold text-slate-700 shadow-sm transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al anillo
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={guardarTema}
          className="lg:col-span-5 p-6 rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">
              {editandoId ? 'Editar tema' : 'Crear nuevo tema'}
            </h3>
            {editandoId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
            )}
          </div>

          <input
            type="text"
            placeholder="Título (ej. Crimen y castigo)"
            value={formTema.titulo}
            onChange={(e) =>
              setFormTema((f) => ({ ...f, titulo: e.target.value }))
            }
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-violet-200/70 focus:outline-none focus:border-violet-400 text-sm"
          />

          <textarea
            rows={2}
            placeholder="Descripción breve..."
            value={formTema.descripcion}
            onChange={(e) =>
              setFormTema((f) => ({ ...f, descripcion: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-violet-200/70 focus:outline-none focus:border-violet-400 text-sm resize-none"
          />

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              Color del tema
            </p>
            <div className="flex flex-wrap gap-2.5">
              {PALETA_PASTEL.map((c) => {
                const activo =
                  formTema.color_acento.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() =>
                      setFormTema((f) => ({ ...f, color_acento: c.hex }))
                    }
                    title={c.nombre}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                      activo
                        ? 'ring-2 ring-offset-2 ring-violet-400 scale-110'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {activo && <Check className="w-4 h-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">Icono</p>
            <div className="grid grid-cols-4 gap-2">
              {ICONOS.map(({ id, label, comp: Icono }) => {
                const activo = formTema.icono === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFormTema((f) => ({ ...f, icono: id }))}
                    title={label}
                    className={`p-2.5 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                      activo
                        ? 'bg-violet-500 text-white border-violet-500 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    <Icono className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              Modo / funciones del tema
            </p>
            <div className="grid grid-cols-2 gap-2">
              {modosLista.map((m) => {
                const activo = formTema.modo === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFormTema((f) => ({ ...f, modo: m.id }))}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium text-left transition cursor-pointer truncate ${
                      activo
                        ? 'bg-violet-500 text-white border-violet-500 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={guardando}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-400 hover:brightness-105 text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            {guardando
              ? 'Guardando...'
              : editandoId
              ? 'Guardar cambios'
              : 'Agregar al carrusel'}
          </button>
        </form>

        <div className="lg:col-span-7 p-6 rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-sm space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Orden en el carrusel ({temasOrdenados.length})
          </h4>
          {temasOrdenados.map((tema, idx) => {
            const Icono = ICON_MAP[tema.icono] || BookOpen;
            const modoId = modosPorTema[tema.id] || tema.modo || 'default';
            const modoLabel = ICON_MODES[modoId]?.label || 'Normal';
            return (
              <div
                key={tema.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-100 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${tema.color_acento}22` }}
                  >
                    <Icono
                      className="w-4 h-4"
                      style={{ color: tema.color_acento }}
                    />
                  </span>
                  <div className="truncate">
                    <p className="text-sm font-semibold text-slate-800 truncate">
                      {tema.titulo}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{tema.total_entradas} entradas</span>
                      {modoId !== 'default' && (
                        <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 text-[10px] font-semibold">
                          {modoLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => reordenar(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                    title="Subir"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => reordenar(idx, 1)}
                    disabled={idx === temasOrdenados.length - 1}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-30 cursor-pointer"
                    title="Bajar"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => iniciarEdicion(tema)}
                    className="p-1.5 rounded-lg hover:bg-violet-50 text-violet-600 cursor-pointer"
                    title="Editar"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => borrarTema(tema.id, tema.titulo)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}