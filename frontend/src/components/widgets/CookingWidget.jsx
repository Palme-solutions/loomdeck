import { useMemo, useState } from 'react';
import { Utensils } from 'lucide-react';
import { extraerItemsLista } from '../../utils/extraerItemsLista';

const FACTORES = [0.5, 1, 2, 3];

function formatearCantidad(num) {
  const redondeado = Math.round(num * 100) / 100;
  return Number.isInteger(redondeado)
    ? String(redondeado)
    : redondeado.toFixed(1).replace(/\.0$/, '');
}

function escalarTexto(texto, factor) {
  if (factor === 1) return texto;
  return texto.replace(
    /^(\d+(?:[.,]\d+)?)\s*(.*)$/,
    (_, numStr, resto) =>
      `${formatearCantidad(parseFloat(numStr.replace(',', '.')) * factor)} ${resto}`
  );
}

export default function CookingWidget({ html = '' }) {
  const [factor, setFactor] = useState(1);
  const items = useMemo(() => extraerItemsLista(html), [html]);

  const itemsConCantidad = useMemo(
    () => items.filter((item) => /^\d+(?:[.,]\d+)?\s+/.test(item.texto)),
    [items]
  );

  if (itemsConCantidad.length === 0) return null;

  return (
    <div className="space-y-2 rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
          <Utensils className="w-3.5 h-3.5" />
          Escalador de porciones
        </div>
        <div className="flex items-center gap-1">
          {FACTORES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFactor(f)}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                factor === f
                  ? 'bg-amber-600 text-white'
                  : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              ×{f}
            </button>
          ))}
        </div>
      </div>

      {factor !== 1 && (
        <ul className="space-y-1 text-xs text-slate-700">
          {itemsConCantidad.map((item) => (
            <li key={item.id} className="font-medium">
              • {escalarTexto(item.texto, factor)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}