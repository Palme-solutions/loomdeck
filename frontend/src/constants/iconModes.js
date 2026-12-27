export const ICON_MODES = {
  default: {
    id: 'default',
    label: 'Normal',
    widgets: [],
    collapsible: false,
    checklist: false,
    resettable: false,
  },
  workout: {
    id: 'workout',
    label: 'Ejercicio / Rutinas',
    widgets: ['progress', 'timer'],
    collapsible: true,
    checklist: true,
    resettable: true,
    resetLabel: 'Reiniciar',
    timerLabel: 'Descanso',
    timerPresets: [
      { label: '30s', seconds: 30 },
      { label: '60s', seconds: 60 },
      { label: '90s', seconds: 90 },
      { label: '5 min', seconds: 300 },
    ],
  },
  language: {
    id: 'language',
    label: 'Texto / Estudio / Lenguajes',
    widgets: ['readingStats', 'flashcards', 'tts'],
    collapsible: true,
    checklist: false,
    resettable: false,
  },
  code: {
    id: 'code',
    label: 'Código / Programación',
    widgets: ['codeTools'],
    collapsible: true,
    checklist: true,
    resettable: false,
  },
  cooking: {
    id: 'cooking',
    label: 'Cocina / Recetas',
    widgets: ['progress', 'servings', 'timer'],
    collapsible: true,
    checklist: true,
    resettable: true,
    resetLabel: 'Limpiar',
    timerLabel: 'Cocción',
    timerPresets: [
      { label: '2 min', seconds: 120 },
      { label: '5 min', seconds: 300 },
      { label: '10 min', seconds: 600 },
      { label: '20 min', seconds: 1200 },
    ],
  },
  games: {
    id: 'games',
    label: 'Juegos / Marcador',
    widgets: ['games'],
    collapsible: true,
    checklist: false,
    resettable: false,
  },
  checklist: {
    id: 'checklist',
    label: 'Checklist',
    widgets: ['progress'],
    collapsible: false,
    checklist: true,
    resettable: false,
  },
};

export const ICON_TO_MODE = {
  // Ejercicio
  Timer: 'workout',
  Zap: 'workout',
  Flame: 'workout',
  Dumbbell: 'workout',
  // Texto / Estudio / Lenguajes
  Languages: 'language',
  BookOpen: 'language',
  GraduationCap: 'language',
  Type: 'language',
  // Código
  Code2: 'code',
  Terminal: 'code',
  Braces: 'code',
  // Cocina
  Utensils: 'cooking',
  ChefHat: 'cooking',
  // Juegos
  Gamepad2: 'games',
  Dices: 'games',
  Trophy: 'games',
  Coins: 'games',
  // Checklist
  ListChecks: 'checklist',
  CheckSquare: 'checklist',
  Target: 'checklist',
};

export function resolverModoIcono({ mode, iconType, icono } = {}) {
  const candidato = mode || iconType;
  if (candidato && ICON_MODES[candidato]) return candidato;
  if (icono && ICON_TO_MODE[icono]) return ICON_TO_MODE[icono];
  return 'default';
}