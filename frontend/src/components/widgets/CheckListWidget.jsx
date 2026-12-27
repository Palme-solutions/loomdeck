import { Check, RotateCcw } from 'lucide-react';

export default function ChecklistWidget({
  items = [],
  marcados = {},
  onToggle,
  onReiniciar,
  mostrarProgreso = false,
  resettable = false,
  resetLabel = 'Reiniciar',
  colorAcento = '#7c3aed',
}) {
  if (!items.length) return null;

  const completados = items.filter((item) => Boolean(marcados[item.id])).length;
  const total = items.length;
  const porcentaje = Math.round((completados / total) * 100);

  return (
    <div className="space-y-2.5">
      {(mostrarProgreso || resettable) && (
        <div className="flex items-center justify-between gap-3">
          {mostrarProgreso ? (
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                <span>
                  {completados}/{total} completado
                </span>
                <span className="text-slate-400">{porcentaje}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${porcentaje}%`, backgroundColor: colorAcento }}
                />
              </div>
            </div>
          ) : (
            <span className="text-[11px] font-semibold text-slate-500">
              {completados}/{total} series
            </span>
          )}

          {resettable && completados > 0 && (
            <button
              type="button"
              onClick={onReiniciar}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-600 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              {resetLabel}
            </button>
          )}
        </div>
      )}

      <ul className="space-y-1.5">
        {items.map((item) => {
          const checked = Boolean(marcados[item.id]);
          return (
            <li key={item.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggle(item.id)}
                className="w-full flex items-start gap-2.5 text-left px-2.5 py-1.5 rounded-xl hover:bg-violet-50/70 transition cursor-pointer"
              >
                <span
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition"
                  style={{
                    backgroundColor: checked ? colorAcento : '#ffffff',
                    borderColor: checked ? colorAcento : '#cbd5e1',
                  }}
                >
                  {checked && <Check className="w-3 h-3 text-white stroke-[3]" />}
                </span>
                <span
                  className={`text-sm leading-snug ${
                    checked ? 'line-through text-slate-400' : 'text-slate-800'
                  }`}
                >
                  {item.texto}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}