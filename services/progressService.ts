import { Difficulty, EraFilter, GameMode, Monarch, PersonalBest, PlayerProgress } from '../types';
import { HISTORICAL_PERIODS } from '../constants';

const STORAGE_KEY = 'french_rulers_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  currentStreak: 0,
  bestStreak: 0,
  gamesPlayed: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  rulerStats: {},
  personalBests: {
    ruler: null,
    year: null,
    monarch: null,
  },
  lastDifficulty: 'standard',
  lastEra: 'all',
};

export const loadPlayerProgress = (): PlayerProgress => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, rulerStats: {}, personalBests: { ...DEFAULT_PROGRESS.personalBests } };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      rulerStats: parsed.rulerStats && typeof parsed.rulerStats === 'object' ? parsed.rulerStats : {},
      personalBests: {
        ruler: parsed.personalBests?.ruler ?? null,
        year: parsed.personalBests?.year ?? null,
        monarch: parsed.personalBests?.monarch ?? null,
      },
      lastDifficulty: parsed.lastDifficulty || 'standard',
      lastEra: parsed.lastEra || 'all',
    };
  } catch {
    return { ...DEFAULT_PROGRESS, rulerStats: {}, personalBests: { ...DEFAULT_PROGRESS.personalBests } };
  }
};

export const savePlayerProgress = (progress: PlayerProgress): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private browsing errors
  }
};

export const saveGamePreferences = (difficulty: Difficulty, era: EraFilter): PlayerProgress => {
  const current = loadPlayerProgress();
  const updated: PlayerProgress = {
    ...current,
    lastDifficulty: difficulty,
    lastEra: era,
  };
  savePlayerProgress(updated);
  return updated;
};

export interface RoundOutcomeUpdate {
  progress: PlayerProgress;
  newlyMastered: boolean;
}

export const recordRoundOutcome = (
  monarchId: number,
  isCorrect: boolean
): RoundOutcomeUpdate => {
  const current = loadPlayerProgress();
  const existing = current.rulerStats[monarchId];
  const wasMastered = !!existing && existing.correct > 0;

  const updatedStat = {
    correct: (existing?.correct ?? 0) + (isCorrect ? 1 : 0),
    attempts: (existing?.attempts ?? 0) + 1,
    lastSeen: new Date().toISOString(),
  };

  const nextStreak = isCorrect ? current.currentStreak + 1 : 0;
  const nextBestStreak = Math.max(current.bestStreak, nextStreak);

  const updated: PlayerProgress = {
    ...current,
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    totalAnswered: current.totalAnswered + 1,
    totalCorrect: current.totalCorrect + (isCorrect ? 1 : 0),
    rulerStats: {
      ...current.rulerStats,
      [monarchId]: updatedStat,
    },
  };

  savePlayerProgress(updated);
  return {
    progress: updated,
    newlyMastered: !wasMastered && isCorrect,
  };
};

export interface GameCompletionUpdate {
  progress: PlayerProgress;
  isNewPersonalBest: boolean;
}

export const recordGameCompletion = (
  mode: GameMode,
  score: number,
  totalRounds: number,
  timeLeft: number,
  difficulty: Difficulty,
  era: EraFilter
): GameCompletionUpdate => {
  const current = loadPlayerProgress();
  const accuracy = totalRounds > 0 ? Math.round((score / totalRounds) * 100) : 0;
  const prevBest = current.personalBests[mode];

  const isBetter =
    score > 0 &&
    (!prevBest ||
      accuracy > prevBest.accuracy ||
      (accuracy === prevBest.accuracy && score > prevBest.score) ||
      (accuracy === prevBest.accuracy && score === prevBest.score && timeLeft > prevBest.timeLeft));

  const nextBest: PersonalBest | null = isBetter
    ? {
        score,
        totalRounds,
        accuracy,
        timeLeft,
        difficulty,
        era,
        date: new Date().toISOString(),
      }
    : prevBest;

  const updated: PlayerProgress = {
    ...current,
    gamesPlayed: current.gamesPlayed + 1,
    personalBests: {
      ...current.personalBests,
      [mode]: nextBest,
    },
  };

  savePlayerProgress(updated);
  return {
    progress: updated,
    isNewPersonalBest: isBetter,
  };
};

export const resetPlayerProgress = (): PlayerProgress => {
  const current = loadPlayerProgress();
  const fresh: PlayerProgress = {
    ...DEFAULT_PROGRESS,
    rulerStats: {},
    personalBests: { ruler: null, year: null, monarch: null },
    lastDifficulty: current.lastDifficulty,
    lastEra: current.lastEra,
  };
  savePlayerProgress(fresh);
  return fresh;
};

export interface EraMasterySummary {
  eraName: Exclude<EraFilter, 'all'>;
  start: number;
  end: number;
  total: number;
  mastered: number;
  attempted: number;
  percentage: number;
  barColor: string;
  textColor: string;
}

export const computeEraMastery = (
  monarchs: Monarch[],
  progress: PlayerProgress
): EraMasterySummary[] => {
  return HISTORICAL_PERIODS.map(period => {
    const eraMonarchs = monarchs.filter(
      m => m.reignStart >= period.start && m.reignStart < period.end
    );
    let mastered = 0;
    let attempted = 0;
    for (const m of eraMonarchs) {
      const stat = progress.rulerStats[m.id];
      if (stat) {
        attempted++;
        if (stat.correct > 0) mastered++;
      }
    }
    const total = eraMonarchs.length;
    return {
      eraName: period.name as Exclude<EraFilter, 'all'>,
      start: period.start,
      end: period.end,
      total,
      mastered,
      attempted,
      percentage: total > 0 ? Math.round((mastered / total) * 100) : 0,
      barColor: period.timelineColor,
      textColor: period.textColor,
    };
  });
};

export const countMasteredRulers = (
  monarchs: Monarch[],
  progress: PlayerProgress
): number => {
  return monarchs.reduce((count, m) => {
    const stat = progress.rulerStats[m.id];
    return count + (stat && stat.correct > 0 ? 1 : 0);
  }, 0);
};
