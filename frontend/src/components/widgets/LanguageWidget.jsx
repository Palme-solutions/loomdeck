import { useMemo, useState } from 'react';
import { Volume2, Eye, EyeOff, BookOpen, Shuffle } from 'lucide-react';
import { quitarEtiquetasHtml } from '../../utils/htmlBloques';

function extraerPares(html = '') {
  const plano = quitarEtiquetasHtml(html || '');
  const lineas = plano
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lineas
    .map((l, idx) => {
      const match = l.match(/^(.+?)\s*(?:::|=>|—)\s*(.+)$/);
      if (!match) return null;
      return {
        id: `fc-${idx}`,
        frente: match[1].replace(/^[-*•]\s*/, '').trim(),
        reverso: match[2].trim(),
      };
    })
    .filter(Boolean);
}

export default function LanguageWidget({ html = '', colorAcento = '#7c3aed' }) {
  const [ocultarReverso, setOcultarReverso] = useState(true);
  const [revelados, setRevelados] = useState({});
  const [velocidad, setVelocidad] = useState(1);
  const [hablando, setHablando] = useState(false);
  const [ordenSeed, setOrdenSeed] = useState(0);

  const textoPlano = useMemo(() => quitarEtiquetasHtml(html || '').trim(), [html]);
  const palabras = useMemo(
    () => (textoPlano ? textoPlano.split(/\s+/).length : 0),
    [textoPlano]
  );
  const minutosLectura = Math.max(1, Math.ceil(palabras / 180));

  const paresBase = useMemo(() => extraerPares(html), [html]);
  const pares = useMemo(() => {
    if (ordenSeed === 0) return paresBase;
    const copia = [...paresBase];
    for (let i = copia.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }, [paresBase, ordenSeed]);

  const pronunciar = (texto) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !texto) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(texto);
    utter.lang = 'en-US';
    utter.rate = velocidad;
    utter.onstart = () => setHablando(true);
    utter.onend = () => setHablando(false);
    utter.onerror = () => setHablando(false);
    window.speechSynthesis.speak(utter);
  };

  if (!textoPlano) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
        <div className="flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-violet-500" />
          <span>{palabras} palabras</span>
          <span className="text-slate-300">•</span>
          <span>~{minutosLectura} min lectura</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {pares.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setOrdenSeed((s) => s + 1)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:border-violet-300 transition cursor-pointer"
                title="Mezclar tarjetas"
              >
                <Shuffle className="w-3 h-3" />
                Mezclar
              </button>
              <button
                type="button"
                onClick={() => {
                  setOcultarReverso((v) => !v);
                  setRevelados({});
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:border-violet-300 transition cursor-pointer"
              >
                {ocultarReverso ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {ocultarReverso ? 'Mostrar' : 'Ocultar'}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setVelocidad((v) => (v === 1 ? 0.75 : 1))}
            className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:border-violet-300 transition cursor-pointer"
            title="Velocidad de lectura"
          >
            {velocidad}x
          </button>

          <button
            type="button"
            onClick={() => pronunciar(textoPlano.slice(0, 300))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-white transition cursor-pointer"
            style={{ backgroundColor: hablando ? '#0f172a' : colorAcento }}
          >
            <Volume2 className="w-3 h-3" />
            {hablando ? 'Leyendo...' : 'Escuchar'}
          </button>
        </div>
      </div>

      {pares.length > 0 && (
        <div className="grid gap-1.5 sm:grid-cols-2">
          {pares.map((par) => {
            const visible = !ocultarReverso || Boolean(revelados[par.id]);
            return (
              <button
                key={par.id}
                type="button"
                onClick={() =>
                  setRevelados((prev) => ({ ...prev, [par.id]: !prev[par.id] }))
                }
                className="flex flex-col items-start text-left p-2.5 rounded-xl bg-violet-50/60 hover:bg-violet-50 border border-violet-100 transition cursor-pointer"
              >
                <span className="text-xs font-bold text-slate-800">{par.frente}</span>
                <span
                  className={`text-xs mt-0.5 transition ${
                    visible ? 'text-violet-700' : 'text-slate-400 italic blur-[3px] select-none'
                  }`}
                >
                  {par.reverso}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}