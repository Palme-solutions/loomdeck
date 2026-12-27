import { useEffect, useState } from 'react';
import {
  Trophy,
  Plus,
  Minus,
  RotateCcw,
  Coins,
  Dices,
  Trash2,
  UserPlus,
  Flag,
} from 'lucide-react';

export default function GamesWidget({ entradaId, colorAcento = '#7c3aed' }) {
  const clave = `loomdeck:games:${entradaId ?? 'temp'}`;

  const [estado, setEstado] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(clave) || 'null');
      return {
        jugadores: Array.isArray(saved?.jugadores) ? saved.jugadores : [],
        historial: Array.isArray(saved?.historial) ? saved.historial : [],
      };
    } catch {
      return { jugadores: [], historial: [] };
    }
  });

  const [nuevoNombre, setNuevoNombre] = useState('');
  const [moneda, setMoneda] = useState(null);
  const [girando, setGirando] = useState(false);
  const [dado, setDado] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(estado));
    } catch {
      /* ignorar */
    }
  }, [clave, estado]);

  const agregarJugador = (e) => {
    e.preventDefault();
    const nombre = nuevoNombre.trim();
    if (!nombre) return;
    setEstado((prev) => ({
      ...prev,
      jugadores: [
        ...prev.jugadores,
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, nombre, puntos: 0 },
      ],
    }));
    setNuevoNombre('');
  };

  const cambiarPuntos = (id, delta) => {
    setEstado((prev) => ({
      ...prev,
      jugadores: prev.jugadores.map((j) =>
        j.id === id ? { ...j, puntos: j.puntos + delta } : j
      ),
    }));
  };

  const eliminarJugador = (id) => {
    setEstado((prev) => ({
      ...prev,
      jugadores: prev.jugadores.filter((j) => j.id !== id),
    }));
  };

  const reiniciarMarcador = () => {
    setEstado((prev) => ({
      ...prev,
      jugadores: prev.jugadores.map((j) => ({ ...j, puntos: 0 })),
    }));
  };

  const cerrarPartida = () => {
    if (estado.jugadores.length === 0) return;
    const ordenados = [...estado.jugadores].sort((a, b) => b.puntos - a.puntos);
    const ganador = ordenados[0];
    setEstado((prev) => ({
      jugadores: prev.jugadores.map((j) => ({ ...j, puntos: 0 })),
      historial: [
        {
          id: Date.now(),
          ganador: ganador.nombre,
          puntos: ganador.puntos,
          fecha: new Date().toLocaleDateString('es-CL'),
        },
        ...prev.historial,
      ].slice(0, 8),
    }));
  };

  const lanzarMoneda = () => {
    if (girando) return;
    setGirando(true);
    setTimeout(() => {
      setMoneda(Math.random() < 0.5 ? 'Cara' : 'Sello');
      setGirando(false);
    }, 450);
  };

  const lanzarDado = (caras) => {
    setDado({ caras, valor: Math.floor(Math.random() * caras) + 1 });
  };

  const maxPuntos =
    estado.jugadores.length > 0
      ? Math.max(...estado.jugadores.map((j) => j.puntos))
      : 0;

  return (
    <div className="space-y-3">
      {/* Azar rápido: Moneda + Dados */}
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-3 py-2">
          <div className="flex items-center gap-2">
            <Coins
              className={`w-4 h-4 text-amber-600 shrink-0 ${girando ? 'animate-spin' : ''}`}
            />
            <span className="text-xs font-bold text-slate-800">
              {girando ? 'Girando...' : moneda ? moneda : '¿Cara o Sello?'}
            </span>
          </div>
          <button
            type="button"
            onClick={lanzarMoneda}
            disabled={girando}
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500 hover:bg-amber-600 text-white cursor-pointer disabled:opacity-60"
          >
            Lanzar
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-3 py-2">
          <div className="flex items-center gap-2">
            <Dices className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="text-xs font-bold text-slate-800">
              {dado ? `d${dado.caras}: ${dado.valor}` : 'Dados'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => lanzarDado(6)}
              className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
            >
              d6
            </button>
            <button
              type="button"
              onClick={() => lanzarDado(20)}
              className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-white border border-sky-200 text-sky-700 hover:bg-sky-100 cursor-pointer"
            >
              d20
            </button>
          </div>
        </div>
      </div>

      {/* Marcador de jugadores */}
      <div className="rounded-2xl border border-violet-200/80 bg-violet-50/50 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-violet-800">
            <Trophy className="w-3.5 h-3.5" />
            Marcador
          </div>
          {estado.jugadores.length > 0 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cerrarPartida}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[11px] font-semibold text-white cursor-pointer"
              >
                <Flag className="w-3 h-3" />
                Cerrar partida
              </button>
              <button
                type="button"
                onClick={reiniciarMarcador}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Cero
              </button>
            </div>
          )}
        </div>

        <form onSubmit={agregarJugador} className="flex gap-1.5">
          <input
            type="text"
            value={nuevoNombre}
            onChange={(e) => setNuevoNombre(e.target.value)}
            placeholder="Agregar jugador..."
            className="flex-1 px-2.5 py-1.5 rounded-xl bg-white border border-violet-200/80 text-xs focus:outline-none focus:border-violet-400"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: colorAcento }}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Sumar
          </button>
        </form>

        {estado.jugadores.length > 0 && (
          <ul className="space-y-1.5">
            {estado.jugadores.map((j) => {
              const lider = j.puntos === maxPuntos && maxPuntos > 0;
              return (
                <li
                  key={j.id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-slate-100"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {lider && <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {j.nombre}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => cambiarPuntos(j.id, -1)}
                      className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {j.puntos}
                    </span>
                    <button
                      type="button"
                      onClick={() => cambiarPuntos(j.id, 1)}
                      className="p-1 rounded-lg text-white cursor-pointer"
                      style={{ backgroundColor: colorAcento }}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cambiarPuntos(j.id, 5)}
                      className="px-1.5 py-0.5 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-700 text-[10px] font-bold cursor-pointer"
                    >
                      +5
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarJugador(j.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {estado.historial.length > 0 && (
          <div className="pt-2 border-t border-violet-200/60 space-y-1">
            <p className="text-[11px] font-bold text-slate-500">Últimos ganadores</p>
            <ul className="space-y-0.5 text-[11px] text-slate-600">
              {estado.historial.map((h) => (
                <li key={h.id} className="flex items-center justify-between">
                  <span>
                    🏆 <strong>{h.ganador}</strong> ({h.puntos} pts)
                  </span>
                  <span className="text-slate-400">{h.fecha}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}