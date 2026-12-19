import React, { useState, useEffect, useMemo } from 'react';
import { Difficulty, EraFilter, GameMode, Monarch, RoundRecord, Score } from '../types';
import { isTopScore, saveScore } from '../services/scoreService';
import { useTranslation } from 'react-i18next';
import { BookOpen, CheckCircle2, Clock, Crown, Landmark, RotateCcw, XCircle } from 'lucide-react';
import { getMonarchName } from '../services/monarchLocalization';

interface EndScreenProps {
  score: number;
  totalRounds: number;
  totalTimeLeft: number;
  mode: GameMode;
  difficulty: Difficulty;
  era: EraFilter;
  roundHistory: RoundRecord[];
  gameBestStreak: number;
  newlyMasteredCount: number;
  isNewPersonalBest: boolean;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  onViewHallOfFame: () => void;
  onLearnMore: (monarch: Monarch) => void;
  onOpenFamilyTree: (monarch: Monarch) => void;
}

const EndScreen: React.FC<EndScreenProps> = ({
  score,
  totalRounds,
  totalTimeLeft,
  mode,
  difficulty,
  era,
  roundHistory,
  gameBestStreak,
  newlyMasteredCount,
  isNewPersonalBest,
  onPlayAgain,
  onBackToMenu,
  onViewHallOfFame,
  onLearnMore,
  onOpenFamilyTree,
}) => {
  const { t, i18n } = useTranslation();
  const [displayScore, setDisplayScore] = useState(0);
  const [playerName, setPlayerName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSubmission, setShowSubmission] = useState(false);
  const [isCheckingScore, setIsCheckingScore] = useState(true);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed'>('all');

  const isHallOfFameEligible = era === 'all' && difficulty !== 'easy';

  useEffect(() => {
    let active = true;
    const checkScore = async () => {
      if (!isHallOfFameEligible) {
        setShowSubmission(false);
        setIsCheckingScore(false);
        return;
      }
      setIsCheckingScore(true);
      const isTop = await isTopScore(mode, score, totalTimeLeft);
      if (active) {
        setShowSubmission(isTop);
        setIsCheckingScore(false);
      }
    };
    checkScore();
    return () => {
      active = false;
    };
  }, [mode, score, totalTimeLeft, isHallOfFameEligible]);

  const safeTotalRounds = Math.max(1, totalRounds);
  const percentage = Math.round((score / safeTotalRounds) * 100);

  const getTitleAndMessage = () => {
    if (percentage === 100) return { title: t('rankPerfect', 'A Royal Historian!'), message: t('msgPerfect', 'Perfect score! Your command of French history is truly impeccable.') };
    if (percentage >= 80) return { title: t('rankHigh', 'Noble Scholar!'), message: t('msgHigh', 'An impressive performance across the eras of France.') };
    if (percentage >= 50) return { title: t('rankMid', 'Court Contender'), message: t('msgMid', 'A solid run. Review the rounds below to sharpen your timeline.') };
    if (percentage >= 20) return { title: t('rankLow', 'Village Commoner'), message: t('msgLow', 'A good start—explore the round review below to master more rulers.') };
    return { title: t('rankStart', 'A Humble Subject'), message: t('msgStart', "Don't be discouraged! History is a vast timeline to explore. Try again!") };
  };

  const { title, message } = getTitleAndMessage();

  useEffect(() => {
    if (score === 0) {
      setDisplayScore(0);
      return;
    }
    let currentScore = 0;
    const timer = setInterval(() => {
      currentScore += 1;
      if (currentScore >= score) {
        clearInterval(timer);
        setDisplayScore(score);
      } else {
        setDisplayScore(currentScore);
      }
    }, 80);
    return () => clearInterval(timer);
  }, [score]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return;

    const newScore: Score = {
      name: playerName.trim(),
      score,
      timeLeft: totalTimeLeft,
      mode,
      date: new Date().toISOString(),
    };

    await saveScore(newScore);
    setIsSubmitted(true);
  };

  const missedCount = useMemo(
    () => roundHistory.filter(r => !r.guess.isCorrect).length,
    [roundHistory]
  );

  const visibleRounds = useMemo(() => {
    if (reviewFilter === 'missed') {
      return roundHistory.filter(r => !r.guess.isCorrect);
    }
    return roundHistory;
  }, [roundHistory, reviewFilter]);

  const formatEraLabel = (e: EraFilter) => {
    if (e === 'all') return t('allEras', 'All Eras');
    return t(`period_${e.replace(' & ', 'And')}`, e);
  };

  const formatDifficultyLabel = (d: Difficulty) => {
    if (d === 'easy') return t('difficulty_easy', 'Easy');
    if (d === 'historian') return t('difficulty_historian', 'Historian');
    return t('difficulty_standard', 'Standard');
  };

  const formatModeLabel = (m: GameMode) => {
    if (m === 'ruler') return t('guessRuler');
    if (m === 'year') return t('guessYear');
    return t('guessSuccessor');
  };

  const renderRoundDetail = (record: RoundRecord) => {
    const { guess } = record;
    if (guess.type === 'year') {
      if (guess.timedOut) {
        return (
          <span className="text-slate-400">
            {t('timesUp')} · {t('actualYear', 'Actual')}: <span className="text-slate-200 font-semibold tabular-nums">{guess.correctYear}</span>
          </span>
        );
      }
      const diff = Math.abs(guess.guessedYear - guess.correctYear);
      if (diff === 0) {
        return (
          <span className="text-emerald-300 font-medium tabular-nums">
            {t('exactYear', 'Exact match')} ({guess.correctYear})
          </span>
        );
      }
      return (
        <span className="text-slate-300 tabular-nums">
          {t('youGuessed')}: <span className="text-white font-medium">{guess.guessedYear}</span>
          <span className="text-slate-500 mx-1.5">·</span>
          {t('yearsOff', { count: diff, defaultValue: `${diff} yrs off` })}
          <span className="text-slate-500 mx-1.5">·</span>
          {t('actualYear', 'Actual')}: <span className="text-white font-semibold">{guess.correctYear}</span>
        </span>
      );
    }

    if (guess.type === 'monarch') {
      const successorName = record.correctSuccessor
        ? getMonarchName(record.correctSuccessor, i18n.language)
        : t('unknown');
      if (guess.isCorrect) {
        return (
          <span className="text-emerald-300">
            {t('succeededBy', 'Succeeded by')}: <span className="font-semibold text-white">{successorName}</span>
          </span>
        );
      }
      return (
        <span className="text-slate-300">
          {guess.timedOut ? (
            <span>{t('timesUp')}</span>
          ) : (
            <span>
              {t('youGuessed')}: <span className="text-red-300">{record.guessedMonarch ? getMonarchName(record.guessedMonarch, i18n.language) : t('unknown')}</span>
            </span>
          )}
          <span className="text-slate-500 mx-1.5">·</span>
          {t('succeededBy', 'Succeeded by')}: <span className="text-white font-semibold">{successorName}</span>
        </span>
      );
    }

    // ruler mode
    if (guess.isCorrect) {
      return <span className="text-emerald-300">{t('identifiedCorrectly', 'Correctly identified')}</span>;
    }
    if (guess.timedOut) {
      return <span className="text-slate-400">{t('timesUp')}</span>;
    }
    return (
      <span className="text-slate-300">
        {t('youGuessed')}: <span className="text-red-300">{record.guessedMonarch ? getMonarchName(record.guessedMonarch, i18n.language) : t('unknown')}</span>
      </span>
    );
  };

  return (
    <div className="w-full min-h-[100dvh] bg-slate-900 px-3 sm:px-6 py-5 sm:py-8 relative">
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-900/25 via-slate-900 to-slate-900 pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto space-y-5 sm:space-y-6 pb-8">
        {/* Main Summary Card */}
        <section className="text-center p-5 sm:p-7 bg-slate-800/90 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-700/80 animate-fade-in-up">
          <p className="text-xs sm:text-sm text-slate-400 font-medium mb-1">
            <span>{formatModeLabel(mode)}</span>
            <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
            <span>{formatDifficultyLabel(difficulty)}</span>
            <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
            <span>{formatEraLabel(era)}</span>
          </p>

          <h2 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-500 mb-1">
            {t('gameOver')}
          </h2>
          <h3 className="text-lg sm:text-2xl font-bold text-slate-100 mb-1.5">{title}</h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">{message}</p>

          {/* Metrics Row (unboxed cells with hairline dividers) */}
          <div className="w-full mt-5 pt-4 pb-1 border-t border-slate-700/70 grid grid-cols-3 divide-x divide-slate-700/70 text-center tabular-nums">
            <div className="px-2">
              <p className="text-2xl sm:text-4xl font-bold text-green-400">
                {displayScore}
                <span className="text-base sm:text-xl text-slate-400 font-semibold">/{safeTotalRounds}</span>
              </p>
              <p className="text-slate-400 mt-0.5 text-[11px] sm:text-xs">{t('correct')} ({percentage}%)</p>
            </div>
            <div className="px-2">
              <p className="text-2xl sm:text-4xl font-bold text-yellow-400">{totalTimeLeft}s</p>
              <p className="text-slate-400 mt-0.5 text-[11px] sm:text-xs">{t('timeBonus')}</p>
            </div>
            <div className="px-2">
              <p className="text-2xl sm:text-4xl font-bold text-amber-300">{gameBestStreak}</p>
              <p className="text-slate-400 mt-0.5 text-[11px] sm:text-xs">{t('bestStreak', 'Best Streak')}</p>
            </div>
          </div>

          {/* Quiet milestone line (new personal best / newly mastered rulers) */}
          {(isNewPersonalBest || newlyMasteredCount > 0) && (
            <div className="mt-3 pt-3 border-t border-slate-700/50 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm">
              {isNewPersonalBest && (
                <span className="text-amber-400 font-semibold">
                  {t('newPersonalBest', 'New Personal Best')}
                </span>
              )}
              {isNewPersonalBest && newlyMasteredCount > 0 && (
                <span className="text-slate-600" aria-hidden="true">·</span>
              )}
              {newlyMasteredCount > 0 && (
                <span className="text-emerald-400 font-semibold tabular-nums">
                  +{newlyMasteredCount} {t('newlyMastered', 'newly mastered')}
                </span>
              )}
            </div>
          )}

          {/* Hall of Fame Submission (for full All Eras Standard/Historian runs) */}
          {!isCheckingScore && showSubmission && !isSubmitted && (
            <div className="mt-5 p-4 bg-yellow-400/10 border border-yellow-400/30 rounded-xl animate-scale-in">
              <h4 className="text-yellow-400 font-bold text-sm sm:text-base mb-1">{t('newGlobalHighScore')}</h4>
              <p className="text-slate-300 text-xs mb-3">{t('enterName')}</p>
              <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm mx-auto">
                <input
                  type="text"
                  maxLength={20}
                  required
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={t('yourNamePlaceholder', 'Your Name')}
                  className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-xs sm:text-sm text-white flex-grow focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                <button
                  type="submit"
                  className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold px-4 py-2 text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap active:scale-95"
                >
                  {t('submitScore')}
                </button>
              </form>
            </div>
          )}

          {isSubmitted && (
            <div className="mt-5 p-3.5 bg-green-500/10 border border-green-500/30 rounded-xl animate-fade-in flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-green-400 font-bold text-xs sm:text-sm">{t('joinedLegends')}</p>
              <button
                onClick={onViewHallOfFame}
                className="w-full sm:w-auto px-4 py-2 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-600 transition-colors text-xs whitespace-nowrap"
              >
                {t('viewHallOfFame')}
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onPlayAgain}
              className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-500 transform active:scale-95 transition-all duration-200 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw size={16} />
              <span>{t('playAgain')}</span>
            </button>
            <button
              onClick={onBackToMenu}
              className="px-5 py-2.5 bg-slate-700/80 text-slate-100 font-semibold text-sm rounded-xl hover:bg-slate-700 border border-slate-600 transform active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400 whitespace-nowrap"
            >
              {t('backToMenu')}
            </button>
          </div>
        </section>

        {/* Post-Game Answer Review */}
        {roundHistory.length > 0 && (
          <section className="bg-slate-800/90 backdrop-blur-md rounded-2xl border border-slate-700/80 shadow-xl overflow-hidden animate-fade-in-up">
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {t('roundReview', 'Round Review')}
                </h3>
                <p className="text-xs text-slate-400">
                  {t('roundReviewSubtitle', 'Inspect any ruler to read their biography or explore their lineage.')}
                </p>
              </div>

              {missedCount > 0 && (
                <div className="flex items-center gap-1 p-1 bg-slate-900/80 rounded-lg border border-slate-700/80">
                  <button
                    type="button"
                    onClick={() => setReviewFilter('all')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      reviewFilter === 'all'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t('allRounds', 'All')} ({roundHistory.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilter('missed')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      reviewFilter === 'missed'
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t('missedRounds', 'Missed')} ({missedCount})
                  </button>
                </div>
              )}
            </div>

            <ul className="divide-y divide-slate-700/60">
              {visibleRounds.map((record) => {
                const rulerName = getMonarchName(record.monarch, i18n.language);
                const reignEndText = record.monarch.reignEnd ?? t('present');
                const isRepublic = record.monarch.house === 'Republic';
                const statusText = record.guess.isCorrect
                  ? t('correct')
                  : record.guess.timedOut
                  ? t('timesUp')
                  : t('incorrect');

                return (
                  <li
                    key={`${record.roundNumber}-${record.monarch.id}`}
                    className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-750/40 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span className="text-xs font-mono text-slate-500 w-5 flex-shrink-0 pt-1 sm:pt-0 tabular-nums">
                        #{record.roundNumber}
                      </span>

                      <div className="w-10 h-12 rounded-lg overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0 flex items-center justify-center">
                        {record.monarch.imageUrl ? (
                          <img
                            src={record.monarch.imageUrl}
                            alt={rulerName}
                            className="w-full h-full object-cover object-top"
                            decoding="async"
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-400">{rulerName.charAt(0)}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-bold text-sm sm:text-base text-white truncate">
                            {rulerName}
                          </span>
                          <span className="text-xs font-mono text-amber-400/90 tabular-nums">
                            {record.monarch.reignStart}–{reignEndText}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              record.guess.isCorrect
                                ? 'text-emerald-400'
                                : record.guess.timedOut
                                ? 'text-amber-400'
                                : 'text-red-400'
                            }`}
                          >
                            {record.guess.isCorrect ? (
                              <CheckCircle2 size={13} aria-hidden="true" />
                            ) : record.guess.timedOut ? (
                              <Clock size={13} aria-hidden="true" />
                            ) : (
                              <XCircle size={13} aria-hidden="true" />
                            )}
                            <span>{statusText}</span>
                          </span>
                        </div>
                        <p className="text-xs mt-0.5 leading-snug">{renderRoundDetail(record)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:flex-shrink-0 pl-8 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => onLearnMore(record.monarch)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-blue-950/80 border border-slate-700 hover:border-blue-400/60 text-blue-300 hover:text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <BookOpen size={13} aria-hidden="true" />
                        <span>{t('learnMore')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenFamilyTree(record.monarch)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-amber-950/60 border border-slate-700 hover:border-amber-400/60 text-amber-300 hover:text-amber-200 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        {isRepublic ? (
                          <Landmark size={13} aria-hidden="true" />
                        ) : (
                          <Crown size={13} aria-hidden="true" />
                        )}
                        <span>{isRepublic ? t('presidentialCareer', 'Career') : t('familyTree')}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default EndScreen;
