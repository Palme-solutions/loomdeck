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
  { id: 'book', label: 'Libro', comp: BookOpen },
  { id: 'dumbbell', label: 'Ejercicio', comp: Dumbbell },
  { id: 'chef', label: 'Cocina', comp: ChefHat },
  { id: 'code', label: 'Código', comp: Code2 },
  { id: 'languages', label: 'Idiomas', comp: Languages },
  { id: 'gamepad', label: 'Juegos', comp: Gamepad2 },
  { id: 'checklist', label: 'Checklist', comp: ListChecks },
  { id: 'brain', label: 'Mente', comp: Brain },
  { id: 'sparkles', label: 'Ideas', comp: Sparkles },
  { id: 'target', label: 'Metas', comp: Target },
  { id: 'music', label: 'Música', comp: Music },
  { id: 'compass', label: 'Diario', comp: Compass },
];

export const ICON_MAP = Object.fromEntries(ICONOS.map((i) => [i.id, i.comp]));

export const PALETA_PASTEL = [
  { hex: '#8b5cf6', soft: '#e9d5ff', nombre: 'Lavanda' },
  { hex: '#3b82f6', soft: '#dbeafe', nombre: 'Cielo' },
  { hex: '#10b981', soft: '#d1fae5', nombre: 'Menta' },
  { hex: '#f59e0b', soft: '#fef3c7', nombre: 'Atardecer' },
  { hex: '#ef4444', soft: '#ffe4e6', nombre: 'Coral' },
  { hex: '#ec4899', soft: '#fce7f3', nombre: 'Rosa' },
  { hex: '#06b6d4', soft: '#cffafe', nombre: 'Brisa' },
  { hex: '#64748b', soft: '#e2e8f0', nombre: 'Nube' },
];

export const COLOR_SOFT_MAP = Object.fromEntries(
  PALETA_PASTEL.map((c) => [c.hex.toLowerCase(), c.soft])
);