import { useCallback, useEffect, useState } from 'react';

function fechaHoyClave() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function leerEstado(clave, resetDiario) {
  try {
    const raw = JSON.parse(localStorage.getItem(clave) || 'null');
    if (!raw || typeof raw !== 'object') return {};
    if (resetDiario && raw.fecha !== fechaHoyClave()) {
      return {};
    }
    return raw.marcados && typeof raw.marcados === 'object' ? raw.marcados : {};
  } catch {
    return {};
  }
}

export default function useChecklistState(entradaId, { resetDiario = false } = {}) {
  const clave = `loomdeck:checks:${entradaId ?? 'temp'}`;
  const [marcados, setMarcados] = useState(() => leerEstado(clave, resetDiario));

  useEffect(() => {
    setMarcados(leerEstado(clave, resetDiario));
  }, [clave, resetDiario]);

  const persistir = useCallback(
    (siguiente) => {
      try {
        localStorage.setItem(
          clave,
          JSON.stringify({ fecha: fechaHoyClave(), marcados: siguiente })
        );
      } catch {
        /* ignorar cuota o privacidad */
      }
    },
    [clave]
  );

  const toggleItem = useCallback(
    (itemId) => {
      setMarcados((prev) => {
        const siguiente = { ...prev, [itemId]: !prev[itemId] };
        persistir(siguiente);
        return siguiente;
      });
    },
    [persistir]
  );

  const reiniciar = useCallback(() => {
    setMarcados({});
    try {
      localStorage.removeItem(clave);
    } catch {
      /* ignorar */
    }
  }, [clave]);

  return { marcados, toggleItem, reiniciar };
}