import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Timer, BellRing } from 'lucide-react';

const PRESETS_DEFECTO = [
  { label: '30s', seconds: 30 },
  { label: '60s', seconds: 60 },
  { label: '90s', seconds: 90 },
  { label: '5 min', seconds: 300 },
];

function formatearTiempo(seg) {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    /* ignorar */
  }
}

export default function MiniTimerWidget({
  presets = PRESETS_DEFECTO,
  label = 'Temporizador',
}) {
  const inicial = presets[1]?.seconds ?? 60;
  const [duracion, setDuracion] = useState(inicial);
  const [restante, setRestante] = useState(inicial);
  const [corriendo, setCorriendo] = useState(false);
  const [terminado, setTerminado] = useState(false);

  useEffect(() => {
    if (!corriendo) return undefined;
    const id = setInterval(() => {
      setRestante((prev) => {
        if (prev <= 1) {
          setCorriendo(false);
          setTerminado(true);
          playBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const seleccionarPreset = (segundos) => {
    setCorriendo(false);
    setTerminado(false);
    setDuracion(segundos);
    setRestante(segundos);
  };

  const toggle = () => {
    if (restante === 0) {
      setRestante(duracion);
      setTerminado(false);
    }
    setCorriendo((v) => !v);
  };

  const reiniciar = () => {
    setCorriendo(false);
    setTerminado(false);
    setRestante(duracion);
  };

  return (
    <div
      className={`rounded-2xl border px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 transition ${
        terminado
          ? 'border-emerald-300 bg-emerald-50/90'
          : 'border-violet-200/80 bg-violet-50/70'
      }`}
    >
      <div className="flex items-center gap-2">
        {terminado ? (
          <BellRing className="w-4 h-4 text-emerald-600 shrink-0 animate-bounce" />
        ) : (
          <Timer className="w-4 h-4 text-violet-600 shrink-0" />
        )}
        <span className="font-mono text-sm font-bold text-slate-800 tabular-nums">
          {formatearTiempo(restante)}
        </span>
        {terminado && (
          <span className="text-[11px] font-bold text-emerald-700">
            ¡Ya está listo! ({label})
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {presets.map((p) => {
          const activo = duracion === p.seconds;
          return (
            <button
              key={p.seconds}
              type="button"
              onClick={() => seleccionarPreset(p.seconds)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                activo
                  ? 'bg-violet-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-violet-300'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={toggle}
          aria-label={corriendo ? 'Pausar temporizador' : 'Iniciar temporizador'}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold transition cursor-pointer"
        >
          {corriendo ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {corriendo ? 'Pausar' : 'Iniciar'}
        </button>
        <button
          type="button"
          onClick={reiniciar}
          aria-label="Reiniciar temporizador"
          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}