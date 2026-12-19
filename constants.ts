import { Difficulty } from './types';

export const ROUNDS_PER_GAME = 10;
export const YEAR_TOLERANCE = 5; // Default (standard) year tolerance
export const TIMELINE_START_YEAR = 420;
export const TIMELINE_END_YEAR = 2025;
export const ROUND_DURATION_SECONDS = 30; // Default (standard) round duration

export interface DifficultyConfig {
  id: Difficulty;
  yearTolerance: number;
  roundDuration: number;
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    yearTolerance: 15,
    roundDuration: 45,
  },
  standard: {
    id: 'standard',
    yearTolerance: 5,
    roundDuration: 30,
  },
  historian: {
    id: 'historian',
    yearTolerance: 2,
    roundDuration: 15,
  },
};

export const HISTORICAL_PERIODS = [
  { name: 'Merovingian', start: 420, end: 751, color: 'bg-fuchsia-900/50', textColor: 'text-fuchsia-300', borderColor: 'border-fuchsia-700', hoverBorder: 'hover:border-fuchsia-700', timelineColor: 'bg-fuchsia-600' },
  { name: 'Carolingian', start: 751, end: 987, color: 'bg-teal-900/50', textColor: 'text-teal-300', borderColor: 'border-teal-700', hoverBorder: 'hover:border-teal-700', timelineColor: 'bg-teal-600' },
  { name: 'Capetian', start: 987, end: 1328, color: 'bg-blue-900/50', textColor: 'text-blue-300', borderColor: 'border-blue-700', hoverBorder: 'hover:border-blue-700', timelineColor: 'bg-blue-600' },
  { name: 'Valois', start: 1328, end: 1589, color: 'bg-red-900/50', textColor: 'text-red-300', borderColor: 'border-red-700', hoverBorder: 'hover:border-red-700', timelineColor: 'bg-red-600' },
  { name: 'Bourbon', start: 1589, end: 1792, color: 'bg-amber-900/50', textColor: 'text-amber-300', borderColor: 'border-amber-700', hoverBorder: 'hover:border-amber-700', timelineColor: 'bg-amber-600' },
  { name: 'Empires & Restoration', start: 1792, end: 1870, color: 'bg-indigo-900/50', textColor: 'text-indigo-300', borderColor: 'border-indigo-700', hoverBorder: 'hover:border-indigo-700', timelineColor: 'bg-indigo-600' },
  { name: 'Republics', start: 1870, end: 2025, color: 'bg-green-900/50', textColor: 'text-green-300', borderColor: 'border-green-700', hoverBorder: 'hover:border-green-700', timelineColor: 'bg-green-600' },
];

export const getHistoricalPeriodForYear = (year: number) => {
  return HISTORICAL_PERIODS.find(p => year >= p.start && year < p.end) || null;
};