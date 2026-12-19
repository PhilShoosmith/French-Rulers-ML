import React, { useMemo, useState } from 'react';
import { EraFilter, GameMode, Monarch, PlayerProgress } from '../types';
import { computeEraMastery, countMasteredRulers } from '../services/progressService';
import { useTranslation } from 'react-i18next';
import { Flame, RotateCcw, Trophy, X } from 'lucide-react';

interface ProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  monarchs: Monarch[];
  progress: PlayerProgress;
  onPracticeEra: (era: EraFilter) => void;
  onResetProgress: () => void;
}

const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  onClose,
  monarchs,
  progress,
  onPracticeEra,
  onResetProgress,
}) => {
  const { t } = useTranslation();
  const [confirmReset, setConfirmReset] = useState(false);

  const eraSummaries = useMemo(
    () => computeEraMastery(monarchs, progress),
    [monarchs, progress]
  );

  const totalMastered = useMemo(
    () => countMasteredRulers(monarchs, progress),
    [monarchs, progress]
  );

  if (!isOpen) return null;

  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const masteryPercentage =
    monarchs.length > 0 ? Math.round((totalMastered / monarchs.length) * 100) : 0;

  const modes: { id: GameMode; label: string }[] = [
    { id: 'ruler', label: t('guessRuler') },
    { id: 'year', label: t('guessYear') },
    { id: 'monarch', label: t('guessSuccessor') },
  ];

  const formatEraName = (era: EraFilter) => {
    if (era === 'all') return t('allEras', 'All Eras');
    return t(`period_${era.replace(' & ', 'And')}`, era);
  };

  const formatDifficulty = (diff: string) => {
    if (diff === 'easy') return t('difficulty_easy', 'Easy');
    if (diff === 'historian') return t('difficulty_historian', 'Historian');
    return t('difficulty_standard', 'Standard');
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col animate-scale-in overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-5 py-4 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <div>
            <h2
              id="progress-modal-title"
              className="text-xl sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-yellow-500"
            >
              {t('yourProgress', 'Your Progress')}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {t('progressSubtitle', 'Saved locally on this device as you play.')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label={t('close')}
          >
            <X size={20} />
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto custom-scrollbar space-y-6">
          {/* Top Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800 border border-slate-800 rounded-xl bg-slate-950/50 tabular-nums">
            <div className="p-3.5 text-center">
              <p className="text-2xl font-bold text-amber-400">
                {totalMastered}
                <span className="text-sm text-slate-500 font-medium">/{monarchs.length}</span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('masteredRulers', 'Mastered')} ({masteryPercentage}%)
              </p>
            </div>
            <div className="p-3.5 text-center">
              <p className="text-2xl font-bold text-orange-400 flex items-center justify-center gap-1">
                <Flame size={18} aria-hidden="true" />
                <span>{progress.bestStreak}</span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('bestStreak', 'Best Streak')}
                {progress.currentStreak > 0 ? ` · ${t('currentShort', 'Now')} ${progress.currentStreak}` : ''}
              </p>
            </div>
            <div className="p-3.5 text-center">
              <p className="text-2xl font-bold text-emerald-400">{overallAccuracy}%</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {t('accuracy', 'Accuracy')} ({progress.totalCorrect}/{progress.totalAnswered})
              </p>
            </div>
            <div className="p-3.5 text-center">
              <p className="text-2xl font-bold text-blue-400">{progress.gamesPlayed}</p>
              <p className="text-xs text-slate-400 mt-0.5">{t('gamesPlayed', 'Games Played')}</p>
            </div>
          </div>

          {/* Personal Bests */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-2.5 flex items-center gap-2">
              <Trophy size={15} className="text-amber-400" aria-hidden="true" />
              <span>{t('personalBests', 'Personal Bests')}</span>
            </h3>
            <div className="border border-slate-800 rounded-xl divide-y divide-slate-800 bg-slate-950/40">
              {modes.map(m => {
                const best = progress.personalBests[m.id];
                return (
                  <div
                    key={m.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-slate-200">{m.label}</span>
                    {best ? (
                      <div className="text-right tabular-nums">
                        <span className="font-bold text-emerald-400">
                          {best.score}/{best.totalRounds} ({best.accuracy}%)
                        </span>
                        <span className="text-slate-500 mx-1.5" aria-hidden="true">·</span>
                        <span className="text-amber-300">{best.timeLeft}s</span>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatDifficulty(best.difficulty)} · {formatEraName(best.era)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-500">{t('notPlayedYet', 'Not played yet')}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mastery by Era */}
          <div>
            <div className="flex items-baseline justify-between mb-2.5">
              <h3 className="text-sm font-bold text-slate-200">
                {t('eraMastery', 'Mastery by Historical Era')}
              </h3>
              <span className="text-xs text-slate-400">
                {t('eraMasteryHint', 'Answer a ruler correctly to master them')}
              </span>
            </div>

            <div className="border border-slate-800 rounded-xl divide-y divide-slate-800 bg-slate-950/40">
              {eraSummaries.map(era => (
                <div key={era.eraName} className="px-4 py-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className={`font-semibold text-sm ${era.textColor}`}>
                        {formatEraName(era.eraName)}
                      </span>
                      <span className="text-xs text-slate-500 ml-2 font-mono tabular-nums">
                        {era.start}–{era.end}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs font-mono text-slate-300 tabular-nums">
                        {era.mastered}/{era.total} ({era.percentage}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onPracticeEra(era.eraName);
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white border border-slate-700 hover:border-blue-500 text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        {t('practiceEra', 'Select Era')}
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${era.barColor} transition-all duration-300`}
                      style={{ width: `${era.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3 flex-shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1.5"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('resetProgress', 'Reset Progress')}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-300">{t('confirmResetPrompt', 'Clear local stats?')}</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors"
              >
                {t('confirm', 'Confirm')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
              >
                {t('cancel', 'Cancel')}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            {t('close')}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default ProgressModal;
