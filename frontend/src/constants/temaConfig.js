import {
  Brain,
  Code2,
  BookOpen,
  Languages,
  Sparkles,
  Target,
  Music,
  Compass,
  Dumbbell,
  ChefHat,
  Gamepad2,
  ListChecks,
} from 'lucide-react';

export const ICONOS = [
  { id: 'book', label: 'Apuntes', comp: BookOpen },
  { id: 'dumbbell', label: 'Ejercicio', comp: Dumbbell },
  { id: 'chef', label: 'Cocina', comp: ChefHat },
  { id: 'code', label: 'Código', comp: Code2 },
  { id: 'languages', label: 'Idiomas', comp: Languages },
  { id: 'gamepad', label: 'Juegos', comp: Gamepad2 },
  { id: 'checklist', label: 'Checklist', comp: ListChecks },
  { id: 'brain', label: 'Ideas', comp: Brain },
  { id: 'target', label: 'Metas', comp: Target },
  { id: 'sparkles', label: 'Favoritos', comp: Sparkles },
  { id: 'music', label: 'Música', comp: Music },
  { id: 'compass', label: 'Explorar', comp: Compass },
];

export const ICON_MAP = Object.fromEntries(ICONOS.map((i) => [i.id, i.comp]));

export const PALETA_PASTEL = [
  { nombre: 'Violeta', hex: '#8b5cf6' },
  { nombre: 'Azul', hex: '#3b82f6' },
  { nombre: 'Esmeralda', hex: '#10b981' },
  { nombre: 'Ámbar', hex: '#f59e0b' },
  { nombre: 'Rojo', hex: '#ef4444' },
  { nombre: 'Rosa', hex: '#ec4899' },
  { nombre: 'Cian', hex: '#06b6d4' },
  { nombre: 'Pizarra', hex: '#64748b' },
];