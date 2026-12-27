import { useMemo, useState } from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import { quitarEtiquetasHtml } from '../../utils/htmlBloques';

const LENGUAJES = ['Auto', 'JS', 'PY', 'SQL', 'HTML', 'CSS', 'BASH'];

export default function CodeToolsWidget({ html = '' }) {
  const [lenguaje, setLenguaje] = useState('Auto');
  const [copiado, setCopiado] = useState(false);

  const textoPlano = useMemo(() => quitarEtiquetasHtml(html || ''), [html]);
  const lineas = useMemo(
    () => (textoPlano ? textoPlano.split(/\r?\n/).length : 0),
    [textoPlano]
  );

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoPlano);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* ignorar */
    }
  };

  if (!textoPlano.trim()) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 text-slate-200 px-3 py-2">
      <div className="flex items-center gap-2 text-[11px] font-mono">
        <Code2 className="w-3.5 h-3.5 text-emerald-400" />
        <select
          value={lenguaje}
          onChange={(e) => setLenguaje(e.target.value)}
          aria-label="Lenguaje del snippet"
          className="bg-slate-800 text-slate-200 border border-slate-700 rounded-md px-1.5 py-0.5 text-[11px] focus:outline-none cursor-pointer"
        >
          {LENGUAJES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <span className="text-slate-400">{lineas} líneas</span>
      </div>

      <button
        type="button"
        onClick={copiar}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white transition cursor-pointer"
      >
        {copiado ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
        {copiado ? 'Copiado' : 'Copiar código'}
      </button>
    </div>
  );
}