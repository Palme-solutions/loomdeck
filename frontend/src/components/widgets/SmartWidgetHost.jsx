import { useMemo, useState } from 'react';
import { ICON_MODES, resolverModoIcono } from '../../constants/iconModes';
import { extraerItemsLista } from '../../utils/extraerItemsLista';
import useChecklistState from '../../hooks/useCheckListState';
import ChecklistWidget from './CheckListWidget';
import MiniTimerWidget from './MiniTimerWidget';
import LanguageWidget from './LanguageWidget';
import CookingWidget from './CookingWidget';
import CodeToolsWidget from './CodeToolsWidget';
import GamesWidget from './GamesWidget';
export default function SmartWidgetHost({
  entradaId,
  html = '',
  mode,
  iconType,
  icono,
  colorAcento = '#7c3aed',
}) {
  const modoId = resolverModoIcono({ mode, iconType, icono });
  const config = ICON_MODES[modoId] || ICON_MODES.default;
  const [abierto, setAbierto] = useState(true);

  const items = useMemo(
    () => (config.checklist ? extraerItemsLista(html) : []),
    [config.checklist, html]
  );

  const { marcados, toggleItem, reiniciar } = useChecklistState(entradaId, {
    resetDiario: config.resettable,
  });

  if (modoId === 'default') return null;

  const tiene = (w) => config.widgets.includes(w);

  return (
    <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
      {config.collapsible && (
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-[11px] font-semibold text-slate-600 transition cursor-pointer"
        >
          <span>{config.label}</span>
          <span className="inline-flex items-center gap-1">
            {abierto ? 'Ocultar herramientas' : 'Desplegar herramientas'}
            {abierto ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </button>
      )}

      {abierto && (
        <div className="space-y-2.5">
          {tiene('readingStats') && (
            <LanguageWidget html={html} colorAcento={colorAcento} />
          )}

          {tiene('codeTools') && <CodeToolsWidget html={html} />}

          {tiene('servings') && <CookingWidget html={html} />}

          {config.checklist && items.length > 0 && (
            <ChecklistWidget
              items={items}
              marcados={marcados}
              onToggle={toggleItem}
              onReiniciar={reiniciar}
              mostrarProgreso={tiene('progress')}
              resettable={config.resettable}
              resetLabel={config.resetLabel}
              colorAcento={colorAcento}
            />
          )}

          {tiene('games') && (
            <GamesWidget entradaId={entradaId} colorAcento={colorAcento} />
          )}

          {tiene('timer') && (
            <MiniTimerWidget
              presets={config.timerPresets}
              label={config.timerLabel}
            />
          )}
        </div>
      )}
    </div>
  );
}