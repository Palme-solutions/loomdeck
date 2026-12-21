import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { ICON_MAP, COLOR_SOFT_MAP } from '../constants/temaConfig';

export default function CarruselTemas({
  temasOrdenados,
  indice,
  indiceSeguro,
  vistaArriba,
  onMover,
  onEntrarTema,
}) {
  const total = temasOrdenados.length;
  const temaActual = temasOrdenados[indiceSeguro];
  const [esMovil, setEsMovil] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const touchStartX = useRef(null);

  useEffect(() => {
    const onResize = () => setEsMovil(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 40) {
      onMover(diff < 0 ? 1 : -1);
    }
  };

  return (
    <div className="w-full flex flex-col items-center overflow-x-clip">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-5xl h-[360px] sm:h-[470px] flex items-center justify-center touch-pan-y"
        style={{ perspective: esMovil ? '950px' : '1300px' }}
      >
        {temasOrdenados.map((tema, idx) => {
          const anguloRad = ((idx - indice) * (2 * Math.PI)) / total;
          const radioActualX = esMovil
            ? Math.min(165, Math.max(125, total * 24))
            : vistaArriba
              ? Math.min(340, Math.max(220, total * 54))
              : Math.min(320, Math.max(220, total * 50));
          const radioActualY = esMovil
            ? vistaArriba
              ? 65
              : 32
            : vistaArriba
              ? 105
              : 55;
          const radioActualZ = esMovil ? 130 : 180;

          const x = Math.sin(anguloRad) * radioActualX;
          const z = Math.cos(anguloRad) * radioActualZ;
          const y =
            Math.cos(anguloRad) * radioActualY -
            (esMovil ? 16 : vistaArriba ? 35 : 30);
          const profundidad = (z + radioActualZ) / (2 * radioActualZ);
          const escala = vistaArriba
            ? 0.56 + profundidad * 0.36
            : esMovil
              ? 0.6 + profundidad * 0.4
              : 0.62 + profundidad * 0.36;
          const opacidad = 0.52 + profundidad * 0.48;
          const esActivo = idx === indiceSeguro;
          const Icono = ICON_MAP[tema.icono] || BookOpen;
          const colorSoft =
            COLOR_SOFT_MAP[tema.color_acento?.toLowerCase()] || '#e9d5ff';

          return (
            <motion.div
              key={tema.id}
              onClick={() => {
                if (esActivo) return;
                let diff = idx - indiceSeguro;
                if (diff > total / 2) diff -= total;
                if (diff < -total / 2) diff += total;
                onMover(diff);
              }}
              onDoubleClick={() => onEntrarTema(tema)}
              animate={{
                x,
                y,
                scale: escala,
                opacity: opacidad,
                rotateX: vistaArriba ? -14 : -4,
                rotateY: -Math.sin(anguloRad) * (vistaArriba ? 14 : 22),
              }}
              transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              className="group absolute w-56 h-60 sm:w-64 sm:h-68 rounded-[24px] sm:rounded-[26px] p-4 sm:p-5 flex flex-col justify-between cursor-pointer select-none border-2 backdrop-blur-md"
              style={{
                zIndex: Math.round(profundidad * 100),
                background: `linear-gradient(155deg, ${colorSoft} 0%, ${tema.color_acento}42 100%)`,
                borderColor: esActivo
                  ? tema.color_acento
                  : `${tema.color_acento}66`,
                boxShadow: esActivo
                  ? `0 24px 48px -12px ${tema.color_acento}66, 0 8px 20px -6px rgba(88,28,135,0.22)`
                  : '0 14px 26px -12px rgba(71,85,105,0.28)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shadow-sm bg-white/80 shrink-0">
                  <Icono
                    className="w-5 h-5"
                    style={{ color: tema.color_acento }}
                  />
                </div>
                <span
                  className="text-[11px] sm:text-xs font-semibold px-2.5 py-1 rounded-full bg-white/80 whitespace-nowrap"
                  style={{ color: tema.color_acento }}
                >
                  {tema.total_entradas} entradas
                </span>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-1 truncate">
                  {tema.titulo}
                </h2>
                <p className="text-xs text-slate-700 line-clamp-3 leading-relaxed">
                  {tema.descripcion || 'Sin descripción todavía.'}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[11px] text-slate-600">
                  {esActivo ? 'Al frente' : esMovil ? 'Toca para girar' : 'Clic para girar'}
                </span>
                <span
                  className="w-3 h-3 rounded-full ring-2 ring-white/80 ml-auto"
                  style={{ backgroundColor: tema.color_acento }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Controles cómodos y estables (flechas siempre en la misma posición) */}
      <div className="relative z-20 flex items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-8 px-4 w-full max-w-md">
        <button
          onClick={() => onMover(-1)}
          className="p-3 rounded-full bg-white/85 hover:bg-white border border-violet-200 shadow-sm text-slate-700 transition cursor-pointer shrink-0 active:scale-95"
          aria-label="Girar a la izquierda"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => onEntrarTema(temaActual)}
          title={`Entrar a ${temaActual?.titulo || ''}`}
          className="w-56 sm:w-64 shrink-0 px-4 py-3 rounded-2xl font-semibold text-sm text-white transition cursor-pointer shadow-lg hover:brightness-105 active:scale-[0.98] truncate text-center"
          style={{
            background: `linear-gradient(135deg, ${
              temaActual?.color_acento || '#8b5cf6'
            }, #a855f7)`,
          }}
        >
          Entrar a {temaActual?.titulo}
        </button>

        <button
          onClick={() => onMover(1)}
          className="p-3 rounded-full bg-white/85 hover:bg-white border border-violet-200 shadow-sm text-slate-700 transition cursor-pointer shrink-0 active:scale-95"
          aria-label="Girar a la derecha"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}