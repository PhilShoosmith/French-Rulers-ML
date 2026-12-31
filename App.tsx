
import React, { useState, useCallback, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { Monarch, GameState, AnyLastGuess, GameMode, Difficulty, EraFilter, RoundRecord, PlayerProgress } from './types';
import { getGameMonarchs, allMonarchs, getSuccessorGameMonarchs } from './services/gameService';
import { ROUNDS_PER_GAME, YEAR_TOLERANCE, ROUND_DURATION_SECONDS, HISTORICAL_PERIODS, DIFFICULTY_CONFIGS } from './constants';
import {
  loadPlayerProgress,
  saveGamePreferences,
  recordRoundOutcome,
  recordGameCompletion,
  resetPlayerProgress,
} from './services/progressService';
import StartScreen from './components/StartScreen';
import Scoreboard from './components/Scoreboard';
import MonarchCard from './components/MonarchCard';
import Timeline from './components/Timeline';
import Feedback from './components/Feedback';
import Confetti from './components/Confetti';
import NextMonarchGuesser from './components/NextMonarchGuesser';
import RulerGuesser from './components/RulerGuesser';
import { audioService } from './services/audioService';
import { getMonarchName as localizeMonarchName, getMonarchTitle as localizeMonarchTitle } from './services/monarchLocalization';

const EndScreen = lazy(() => import('./components/EndScreen'));
const RAGModal = lazy(() => import('./components/RAGModal'));
const ReviewScreen = lazy(() => import('./components/ReviewScreen'));
const PrivacyPolicyModal = lazy(() => import('./components/PrivacyPolicyModal'));
const TermsOfServiceModal = lazy(() => import('./components/TermsOfServiceModal'));
const HallOfFameModal = lazy(() => import('./components/HallOfFameModal'));
const FamilyTreeModal = lazy(() => import('./components/FamilyTreeModal'));
const ProgressModal = lazy(() => import('./components/ProgressModal'));
const HistoricalTimelinesApps = lazy(() => import('./components/HistoricalTimelinesApps'));

const ModalLoadingFallback: React.FC = () => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[120] flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-2 border-slate-600 border-t-amber-400 animate-spin" aria-label="Loading" />
  </div>
);

const ScreenLoadingFallback: React.FC = () => (
  <div className="w-full min-h-[100dvh] flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-2 border-slate-700 border-t-blue-400 animate-spin" aria-label="Loading" />
  </div>
);

interface GroundingSource {
  uri: string;
  title: string;
}

interface CachedRagBio {
  text: string;
  sources: GroundingSource[];
  timestamp: number;
}

const RAG_CACHE_STORAGE_KEY = 'rulers_of_france_rag_cache_v1';
const RAG_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RAG_CACHE_MAX_ENTRIES = 120;
const ragMemoryCache = new Map<string, CachedRagBio>();

const readClientRagCache = (key: string): CachedRagBio | null => {
  const inMemory = ragMemoryCache.get(key);
  if (inMemory) {
    if (Date.now() - inMemory.timestamp <= RAG_CACHE_TTL_MS) {
      return inMemory;
    }
    ragMemoryCache.delete(key);
  }

  try {
    const raw = localStorage.getItem(RAG_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, CachedRagBio>;
    const entry = parsed[key];
    if (entry && entry.text && Date.now() - entry.timestamp <= RAG_CACHE_TTL_MS) {
      ragMemoryCache.set(key, entry);
      return entry;
    }
  } catch {
    // ignore storage errors
  }
  return null;
};

const writeClientRagCache = (key: string, text: string, sources: GroundingSource[]) => {
  if (!text.trim()) return;
  const entry: CachedRagBio = { text, sources, timestamp: Date.now() };
  ragMemoryCache.set(key, entry);

  try {
    const raw = localStorage.getItem(RAG_CACHE_STORAGE_KEY);
    const parsed = (raw ? JSON.parse(raw) : {}) as Record<string, CachedRagBio>;
    parsed[key] = entry;
    const keys = Object.keys(parsed);
    if (keys.length > RAG_CACHE_MAX_ENTRIES) {
      keys
        .sort((a, b) => (parsed[a]?.timestamp ?? 0) - (parsed[b]?.timestamp ?? 0))
        .slice(0, keys.length - RAG_CACHE_MAX_ENTRIES)
        .forEach((oldKey) => delete parsed[oldKey]);
    }
    localStorage.setItem(RAG_CACHE_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore quota errors
  }
};

const periodToGradientMap: { [key: string]: string } = {
  'Merovingian': 'from-fuchsia-900',
  'Carolingian': 'from-teal-800',
  'Capetian': 'from-blue-800',
  'Valois': 'from-red-800',
  'Bourbon': 'from-amber-800',
  'Empires & Restoration': 'from-indigo-800',
  'Republics': 'from-green-800',
};

const DynamicBackground: React.FC<{ period: (typeof HISTORICAL_PERIODS)[0] | null }> = ({ period }) => {
  return (
    <div className="fixed inset-0 -z-10 bg-slate-900">
      {HISTORICAL_PERIODS.map(p => (
        <div 
          key={p.name} 
          className={
            `absolute inset-0 bg-gradient-to-br ${periodToGradientMap[p.name]} to-slate-900 transition-opacity duration-1000 ease-in-out
             ${period?.name === p.name ? 'opacity-30' : 'opacity-0'}`
          } 
        />
      ))}
    </div>
  );
};

import { useTranslation } from 'react-i18next';

const InstructionsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructions-modal-title"
    >
      <div
        className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-slate-700 flex justify-between items-center flex-shrink-0">
          <h2 id="instructions-modal-title" className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            {t('howToPlayTitle')}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors text-3xl leading-none font-bold"
            aria-label={t('close')}
          >
            &times;
          </button>
        </header>
        <div className="p-6 overflow-y-auto text-slate-300 space-y-4">
           <div>
            <h3 className="font-bold text-lg text-yellow-400 mb-2">{t('theGoal')}</h3>
            <p>{t('goalDesc', { rounds: ROUNDS_PER_GAME })}</p>
          </div>
          <div>
            <h3 className="font-bold text-lg text-yellow-400 mb-2">{t('gameModes')}</h3>
             <ul className="list-disc list-inside space-y-3 mt-2">
              <li className="leading-relaxed">
                <strong className="bg-blue-600 text-white px-2 py-0.5 rounded mr-1 inline-block">{t('guessYear')}</strong> {t('guessYearDesc')}
              </li>
              <li className="leading-relaxed">
                <strong className="bg-blue-600 text-white px-2 py-0.5 rounded mr-1 inline-block">{t('guessSuccessor')}</strong> {t('guessSuccessorDesc')}
              </li>
               <li className="leading-relaxed">
                <strong className="bg-blue-600 text-white px-2 py-0.5 rounded mr-1 inline-block">{t('guessRuler')}</strong> {t('guessRulerDesc')}
              </li>
            </ul>
             <p className="mt-4">{t('timerDesc', { duration: ROUND_DURATION_SECONDS })}</p>
          </div>
          <div>
            <h3 className="font-bold text-lg text-yellow-400 mb-2">{t('scoring')}</h3>
            <p>
              {t('scoringDesc', { tolerance: YEAR_TOLERANCE })}
            </p>
          </div>
           <div>
            <h3 className="font-bold text-lg text-yellow-400 mb-2">{t('learnMore')}</h3>
            <p>{t('learnMoreDesc')}</p>
          </div>
          <div className="pt-2">
            <h3 className="font-bold text-lg text-yellow-400 mb-3">{t('videoTutorial')}</h3>
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-700/80 shadow-xl bg-slate-900">
              <iframe
                className="w-full h-full absolute inset-0"
                src="https://www.youtube-nocookie.com/embed/u3QRclu6IPc"
                title="How to Play - Rulers of France Timeline"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
          <div className="pt-2">
            <Suspense fallback={null}>
              <HistoricalTimelinesApps />
            </Suspense>
          </div>
        </div>
         <footer className="p-4 flex justify-end border-t border-slate-700">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-300 ease-in-out shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-500/50"
            >
              {t('gotIt')}
            </button>
        </footer>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const getMonarchName = useCallback((m: Monarch | undefined) => {
    if (!m) return '';
    return localizeMonarchName(m, i18n.language);
  }, [i18n.language]);

  const getMonarchTitle = useCallback((m: Monarch | undefined) => {
    if (!m) return '';
    return localizeMonarchTitle(m, i18n.language);
  }, [i18n.language]);
  const [gameState, setGameState] = useState<GameState>('start');
  const [gameMode, setGameMode] = useState<GameMode>('year');
  const [playerProgress, setPlayerProgress] = useState<PlayerProgress>(() => loadPlayerProgress());
  const [difficulty, setDifficulty] = useState<Difficulty>(() => loadPlayerProgress().lastDifficulty);
  const [era, setEra] = useState<EraFilter>(() => loadPlayerProgress().lastEra);
  const [allMonarchsData] = useState<Monarch[]>(allMonarchs);
  const [gameMonarchIds, setGameMonarchIds] = useState<number[]>([]);
  
  const [currentRound, setCurrentRound] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [cumulativeTimeLeft, setCumulativeTimeLeft] = useState<number>(0);
  const [lastGuess, setLastGuess] = useState<AnyLastGuess | null>(null);
  const [roundHistory, setRoundHistory] = useState<RoundRecord[]>([]);
  const [gameStreak, setGameStreak] = useState<number>(0);
  const [gameBestStreak, setGameBestStreak] = useState<number>(0);
  const [newlyMasteredCount, setNewlyMasteredCount] = useState<number>(0);
  const [isNewPersonalBest, setIsNewPersonalBest] = useState<boolean>(false);

  const activeDifficulty = DIFFICULTY_CONFIGS[difficulty];
  const [timeLeft, setTimeLeft] = useState<number>(DIFFICULTY_CONFIGS.standard.roundDuration);
  const [typedYear, setTypedYear] = useState<string>('');
  const timerIdRef = useRef<number | null>(null);
  const timeLeftRef = useRef<number>(timeLeft);
  const scoreRef = useRef<number>(score);
  const cumulativeTimeLeftRef = useRef<number>(cumulativeTimeLeft);

  // Idle-scheduled, low-concurrency image preloader (respects Save-Data)
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    let cancelled = false;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const startPreload = () => {
      if (cancelled) return;
      const urls = new Set<string>();
      allMonarchs.forEach(m => {
        if (m.imageUrl) urls.add(m.imageUrl);
        if (m.coatOfArmsUrl) urls.add(m.coatOfArmsUrl);
      });
      const queue = Array.from(urls);
      let index = 0;
      const concurrency = 2;

      const loadNext = () => {
        if (cancelled || index >= queue.length) return;
        const url = queue[index++];
        const img = new Image();
        img.decoding = 'async';
        img.onload = loadNext;
        img.onerror = loadNext;
        img.src = url;
      };

      for (let i = 0; i < concurrency; i++) {
        loadNext();
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(startPreload, { timeout: 2500 });
    } else {
      timeoutId = window.setTimeout(startPreload, 1500);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    };
  }, []);

  // Play Handel Sarabande background music automatically when on opening screen ('start')
  useEffect(() => {
    if (gameState === 'start') {
      audioService.playBackgroundMusic();
    } else {
      audioService.pauseBackgroundMusic();
    }
  }, [gameState]);

  // Handle document visibility change (pause music when tab is hidden, resume when tab is active on start screen)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        audioService.pauseBackgroundMusic();
      } else if (gameState === 'start') {
        audioService.playBackgroundMusic();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [gameState]);

  // Modal states
  const [isRagModalOpen, setIsRagModalOpen] = useState<boolean>(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(false);
  const [isHallOfFameOpen, setIsHallOfFameOpen] = useState<boolean>(false);
  const [isFamilyTreeOpen, setIsFamilyTreeOpen] = useState<boolean>(false);
  const [isProgressOpen, setIsProgressOpen] = useState<boolean>(false);
  const [familyTreeMonarchId, setFamilyTreeMonarchId] = useState<number | null>(null);

  const handleDifficultyChange = useCallback((nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty);
    setPlayerProgress(saveGamePreferences(nextDifficulty, era));
  }, [era]);

  const handleEraChange = useCallback((nextEra: EraFilter) => {
    setEra(nextEra);
    setPlayerProgress(saveGamePreferences(difficulty, nextEra));
  }, [difficulty]);

  const handleResetProgress = useCallback(() => {
    setPlayerProgress(resetPlayerProgress());
  }, []);

  const handleOpenFamilyTree = (monarch?: Monarch | number) => {
    if (typeof monarch === 'number') {
      setFamilyTreeMonarchId(monarch);
    } else if (monarch && typeof monarch === 'object') {
      setFamilyTreeMonarchId(monarch.id);
    } else {
      setFamilyTreeMonarchId(null);
    }
    setIsFamilyTreeOpen(true);
  };
  
  const [ragContent, setRagContent] = useState<{ title: string; text: string; imageUrl?: string; } | null>(null);
  const [ragSources, setRagSources] = useState<GroundingSource[]>([]);
  const [currentRagMonarch, setCurrentRagMonarch] = useState<Monarch | null>(null);
  const [isRagLoading, setIsRagLoading] = useState<boolean>(false);
  const [isTranslatingRag, setIsTranslatingRag] = useState<boolean>(false);
  const ragAbortControllerRef = useRef<AbortController | null>(null);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  const monarchs = useMemo(() =>
    gameMonarchIds
      .map(id => allMonarchsData.find(m => m.id === id))
      .filter((m): m is Monarch => m !== undefined),
    [gameMonarchIds, allMonarchsData]
  );
  
  const previousMonarchs = useMemo(() => {
    if (gameState === 'start') return [];
    return monarchs.slice(0, currentRound);
  }, [monarchs, currentRound, gameState]);
  
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    cumulativeTimeLeftRef.current = cumulativeTimeLeft;
  }, [cumulativeTimeLeft]);

  const clearTimer = useCallback(() => {
    if (timerIdRef.current) {
      clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
    audioService.stopTimer();
  }, []);

  const startGame = useCallback((mode: GameMode) => {
    setShowConfetti(false);
    audioService.resumeAudio();
    setGameMode(mode);
    const gameMonarchs = mode === 'monarch' 
      ? getSuccessorGameMonarchs(allMonarchsData, era) 
      : getGameMonarchs(allMonarchsData, era);
    setGameMonarchIds(gameMonarchs.map(m => m.id));
    setCurrentRound(0);
    setScore(0);
    setCumulativeTimeLeft(0);
    setLastGuess(null);
    setRoundHistory([]);
    setGameStreak(0);
    setGameBestStreak(0);
    setNewlyMasteredCount(0);
    setIsNewPersonalBest(false);
    setTypedYear('');
    setTimeLeft(activeDifficulty.roundDuration);
    setGameState('playing');
  }, [allMonarchsData, era, activeDifficulty.roundDuration]);
  
  const startReview = useCallback(() => {
    setShowConfetti(false);
    audioService.stopTimer();
    setGameState('review');
  }, []);

  const openInstructions = useCallback(() => setIsInstructionsOpen(true), []);
  const closeInstructions = useCallback(() => setIsInstructionsOpen(false), []);

  const processGuessResult = useCallback((monarchId: number, isCorrect: boolean) => {
    audioService.stopTimer();
    if (isCorrect) {
      setScore(prevScore => prevScore + 1);
      setCumulativeTimeLeft(prev => prev + timeLeftRef.current);
      setGameStreak(prev => {
        const next = prev + 1;
        setGameBestStreak(best => Math.max(best, next));
        return next;
      });
      setShowConfetti(true);
      audioService.playCorrectSound();
    } else {
      setGameStreak(0);
      audioService.playIncorrectSound();
    }

    const outcome = recordRoundOutcome(monarchId, isCorrect);
    setPlayerProgress(outcome.progress);
    if (outcome.newlyMastered) {
      setNewlyMasteredCount(prev => prev + 1);
    }
  }, []);

  const handleYearGuess = useCallback((guessedYear: number) => {
    const activeMonarch = monarchs[currentRound];
    if (!activeMonarch) return;
    clearTimer();
    const correctYear = activeMonarch.reignStart;
    const timedOut = guessedYear === 0;
    const isCorrect = !timedOut && Math.abs(guessedYear - correctYear) <= activeDifficulty.yearTolerance;
    const guess: AnyLastGuess = { type: 'year', isCorrect, guessedYear, correctYear, timedOut };

    processGuessResult(activeMonarch.id, isCorrect);
    setLastGuess(guess);
    setRoundHistory(prev => [
      ...prev,
      {
        roundNumber: currentRound + 1,
        monarch: activeMonarch,
        guess,
        timeLeft: timeLeftRef.current,
      },
    ]);
    setGameState('feedback');
  }, [monarchs, currentRound, clearTimer, processGuessResult, activeDifficulty.yearTolerance]);

  const handleMonarchGuess = useCallback((guessedMonarchId: number) => {
    const activeMonarch = monarchs[currentRound];
    if (!activeMonarch) return;
    clearTimer();

    const currentMonarchInFullList = allMonarchsData.findIndex(m => m.id === activeMonarch.id);
    const correctSuccessor = allMonarchsData[currentMonarchInFullList + 1];
    
    if (!correctSuccessor) {
      console.error("Could not find a successor for the current monarch.");
      return;
    }
    
    const correctMonarchId = correctSuccessor.id;
    const timedOut = guessedMonarchId === 0;
    const isCorrect = !timedOut && guessedMonarchId === correctMonarchId;
    const guess: AnyLastGuess = { type: 'monarch', isCorrect, guessedMonarchId, correctMonarchId, timedOut };
    const guessedMonarch = guessedMonarchId ? allMonarchsData.find(m => m.id === guessedMonarchId) : undefined;

    processGuessResult(activeMonarch.id, isCorrect);
    setLastGuess(guess);
    setRoundHistory(prev => [
      ...prev,
      {
        roundNumber: currentRound + 1,
        monarch: activeMonarch,
        guess,
        timeLeft: timeLeftRef.current,
        correctSuccessor,
        guessedMonarch,
      },
    ]);
    setGameState('feedback');

  }, [monarchs, currentRound, clearTimer, allMonarchsData, processGuessResult]);
  
  const handleRulerGuess = useCallback((guessedMonarchId: number) => {
    const activeMonarch = monarchs[currentRound];
    if (!activeMonarch) return;
    clearTimer();

    const correctMonarchId = activeMonarch.id;
    const timedOut = guessedMonarchId === 0;
    const isCorrect = !timedOut && guessedMonarchId === correctMonarchId;
    const guess: AnyLastGuess = { type: 'ruler', isCorrect, guessedMonarchId, correctMonarchId, timedOut };
    const guessedMonarch = guessedMonarchId ? allMonarchsData.find(m => m.id === guessedMonarchId) : undefined;

    processGuessResult(activeMonarch.id, isCorrect);
    setLastGuess(guess);
    setRoundHistory(prev => [
      ...prev,
      {
        roundNumber: currentRound + 1,
        monarch: activeMonarch,
        guess,
        timeLeft: timeLeftRef.current,
        guessedMonarch,
      },
    ]);
    setGameState('feedback');
  }, [monarchs, currentRound, clearTimer, allMonarchsData, processGuessResult]);

  useEffect(() => {
    const duration = activeDifficulty.roundDuration;
    if (gameState === 'playing') {
      setTimeLeft(duration);
      audioService.resumeAudio();
      audioService.startTimer(duration);
      timerIdRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          const nextTime = prev - 1;
          if (prev <= 1) {
            audioService.tickTimer(0);
            if (gameMode === 'year') {
              handleYearGuess(0);
            } else if (gameMode === 'monarch') {
              handleMonarchGuess(0);
            } else { // ruler mode
              handleRulerGuess(0);
            }
            return 0;
          }
          audioService.tickTimer(nextTime);
          return nextTime;
        });
      }, 1000);
    } else {
      clearTimer();
      audioService.stopTimer();
    }

    return () => {
      clearTimer();
      audioService.stopTimer();
    };
  }, [gameState, currentRound, gameMode, activeDifficulty.roundDuration, handleYearGuess, handleMonarchGuess, handleRulerGuess, clearTimer]);

  const totalRoundsInGame = monarchs.length || ROUNDS_PER_GAME;

  const nextRound = useCallback(() => {
    setShowConfetti(false);
    audioService.stopTimer();
    if (currentRound + 1 < totalRoundsInGame) {
      setCurrentRound(prev => prev + 1);
      setLastGuess(null);
      setTypedYear('');
      setGameState('playing');
      window.scrollTo(0, 0);
    } else {
      const completion = recordGameCompletion(
        gameMode,
        scoreRef.current,
        totalRoundsInGame,
        cumulativeTimeLeftRef.current,
        difficulty,
        era
      );
      setPlayerProgress(completion.progress);
      setIsNewPersonalBest(completion.isNewPersonalBest);
      setGameState('end');
      window.scrollTo(0, 0);
    }
  }, [currentRound, totalRoundsInGame, gameMode, difficulty, era]);

  const handleStopGame = useCallback(() => {
    clearTimer();
    audioService.stopTimer();
    setGameState('start');
  }, [clearTimer]);

  const handleTypedGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (gameState === 'feedback' || !typedYear.trim()) return;

    const year = parseInt(typedYear, 10);
    if (!isNaN(year)) {
      handleYearGuess(year);
    }
  };

  const buildLocalizedFallbackHistory = useCallback((monarch: Monarch, lang: string) => {
    const leaderName = getMonarchName(monarch);
    const leaderTitle = getMonarchTitle(monarch) || monarch.title;
    const reignEndStr = monarch.reignEnd ?? (t('present') || 'Present');
    const localizedHouse = t(`house_${monarch.house}`, monarch.house);

    if (lang === 'fr') {
      const houseStr = monarch.house === 'Republic' ? 'la République' : `la maison ${localizedHouse}`;
      return `${leaderName} a exercé les fonctions de ${leaderTitle} de ${monarch.reignStart} à ${reignEndStr}.\n\nFaits marquants : ${monarch.contextFr || monarch.context}\n\nSon action s'inscrit au sein de ${houseStr} et a exercé une influence majeure sur l'histoire institutionnelle, politique et sociétale de la France.`;
    }
    if (lang === 'ja') {
      const houseStr = monarch.house === 'Republic' ? 'フランス共和国' : `${localizedHouse}家`;
      return `${leaderName}は${monarch.reignStart}年から${reignEndStr}年まで、${leaderTitle}としてフランスを統治しました。\n\n歴史的ハイライト：${monarch.contextJa || monarch.context}\n\nその治世は${houseStr}に属し、フランスの国家体制、文化、そして欧州全体の歴史に深い足跡を残しました。`;
    }
    if (lang === 'zh') {
      const houseStr = monarch.house === 'Republic' ? '法兰西共和国' : `${localizedHouse}王朝`;
      return `${leaderName}于${monarch.reignStart}年至${reignEndStr}年期间担任${leaderTitle}。\n\n历史事迹与要点：${monarch.contextZh || monarch.context}\n\n其领导时期属于${houseStr}，对法国的政治制度、文化发展和国家治理产生了深远的历史影响。`;
    }
    if (lang === 'es') {
      const houseStr = monarch.house === 'Republic' ? 'la República Francesa' : `la Casa de ${localizedHouse}`;
      return `${leaderName} ejerció como ${leaderTitle} desde ${monarch.reignStart} hasta ${reignEndStr}.\n\nHechos destacados: ${monarch.contextEs || monarch.context}\n\nSu mandato se desarrolló bajo ${houseStr}, dejando una huella fundamental en la historia política, social y cultural de Francia.`;
    }
    if (lang === 'hi') {
      const houseStr = monarch.house === 'Republic' ? 'फ्रांसीसी गणराज्य' : `${localizedHouse} राजवंश`;
      return `${leaderName} ने ${monarch.reignStart} से ${reignEndStr} तक ${leaderTitle} के रूप में कार्य किया।\n\nऐतिहासिक मुख्य बिंदु: ${monarch.contextHi || monarch.context}\n\nउनका शासनकाल ${houseStr} के अंतर्गत रहा और उन्होंने फ्रांस के राजनीतिक, सांस्कृतिक और राष्ट्रीय विकास पर महत्वपूर्ण प्रभाव डाला।`;
    }
    if (lang === 'ar') {
      const houseStr = monarch.house === 'Republic' ? 'الجمهورية الفرنسية' : `أسرة ${localizedHouse}`;
      return `شغل ${leaderName} منصب ${leaderTitle} خلال الفترة من عام ${monarch.reignStart} حتى ${reignEndStr}.\n\nأبرز المحطات التاريخية: ${monarch.contextAr || monarch.context}\n\nامتدت فترة حكمه ضمن إطار ${houseStr}، وكان لقيادته تأثير بارز ومستمر في التاريخ السياسي والفكري والمؤسسي لفرنسا.`;
    }

    return `${leaderName} served as ${leaderTitle} from ${monarch.reignStart} to ${reignEndStr}.\n\nHistorical Highlights: ${monarch.context}\n\nTheir governance took place under the ${monarch.house === 'Republic' ? 'French Republic' : `House of ${localizedHouse}`}, leaving a lasting legacy in French and world history.`;
  }, [getMonarchName, getMonarchTitle, t]);

  const fetchLearnMoreHistory = useCallback(async (monarch: Monarch, lang: string, isSwitchingLanguage = false) => {
    // Cancel any previous in-flight biography stream
    if (ragAbortControllerRef.current) {
      ragAbortControllerRef.current.abort();
      ragAbortControllerRef.current = null;
    }

    const normalizedLang = ['fr', 'ja', 'zh', 'es', 'hi', 'ar'].includes(lang) ? lang : 'en';
    const cacheKey = `${monarch.id}:${normalizedLang}`;
    const leaderName = getMonarchName(monarch);
    const leaderTitle = getMonarchTitle(monarch) || monarch.title;

    // Instant cache hit (0ms)
    const cached = readClientRagCache(cacheKey);
    if (cached) {
      setRagContent({ title: leaderName, text: cached.text, imageUrl: monarch.imageUrl });
      setRagSources(cached.sources);
      setIsRagLoading(false);
      setIsTranslatingRag(false);
      return;
    }

    const controller = new AbortController();
    ragAbortControllerRef.current = controller;

    if (isSwitchingLanguage) {
      setIsTranslatingRag(true);
    } else {
      setIsRagLoading(true);
      setRagContent({ title: leaderName, text: '', imageUrl: monarch.imageUrl });
      setRagSources([]);
    }

    const languageNames: Record<string, string> = {
      en: 'English',
      fr: 'French (Français)',
      ja: 'Japanese (日本語)',
      zh: 'Simplified Chinese (简体中文)',
      es: 'Spanish (Español)',
      hi: 'Hindi (हिन्दी)',
      ar: 'Arabic (العربية)',
    };
    const targetLanguage = languageNames[normalizedLang] || 'English';

    try {
      const response = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream, application/json',
        },
        body: JSON.stringify({
          monarchId: monarch.id,
          lang: normalizedLang,
          leaderName,
          originalName: monarch.name,
          leaderTitle,
          reignStart: monarch.reignStart,
          reignEnd: monarch.reignEnd,
          targetLanguage,
          stream: true,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch HTTP ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulatedText = '';
        let latestSources: GroundingSource[] = [];
        let streamError: string | null = null;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split('\n\n');
          buffer = chunks.pop() || '';

          for (const chunk of chunks) {
            const dataLine = chunk
              .split('\n')
              .find((line) => line.startsWith('data:'));
            if (!dataLine) continue;

            const rawJson = dataLine.slice(5).trim();
            if (!rawJson) continue;

            let event: { type?: string; text?: string; sources?: GroundingSource[]; error?: string };
            try {
              event = JSON.parse(rawJson);
            } catch {
              continue;
            }

            if (event.type === 'delta' && event.text) {
              accumulatedText += event.text;
              setIsRagLoading(false);
              setIsTranslatingRag(false);
              setRagContent({ title: leaderName, text: accumulatedText, imageUrl: monarch.imageUrl });
            } else if (event.type === 'sources' && Array.isArray(event.sources)) {
              const uniqueSources = Array.from(
                new Map(event.sources.filter((s) => s?.uri && s?.title).map((item) => [item.uri, item])).values()
              );
              latestSources = uniqueSources;
              setRagSources(uniqueSources);
            } else if (event.type === 'error') {
              streamError = event.error || 'Stream error';
            }
          }
        }

        if (controller.signal.aborted) return;

        if (!accumulatedText.trim()) {
          throw new Error(streamError || 'Empty streamed response');
        }

        writeClientRagCache(cacheKey, accumulatedText, latestSources);
      } else {
        const responseData = await response.json();
        if (!responseData.text || responseData.text.trim().length === 0) {
          throw new Error('Empty response');
        }

        const rawSources: GroundingSource[] = Array.isArray(responseData.sources)
          ? responseData.sources
          : (responseData.groundingChunks as any[] || [])
              .map((chunk) => chunk.web)
              .filter((web): web is GroundingSource => !!(web?.uri && web.title));

        const uniqueSources = Array.from(new Map(rawSources.map((item) => [item.uri, item])).values());

        if (controller.signal.aborted) return;

        setRagContent({ title: leaderName, text: responseData.text, imageUrl: monarch.imageUrl });
        setRagSources(uniqueSources);
        writeClientRagCache(cacheKey, responseData.text, uniqueSources);
      }
    } catch (error: any) {
      if (error?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      console.warn("Using localized fallback historical biography:", error);
      const fallbackText = buildLocalizedFallbackHistory(monarch, normalizedLang);
      setRagContent({ title: leaderName, text: fallbackText, imageUrl: monarch.imageUrl });
    } finally {
      if (ragAbortControllerRef.current === controller) {
        ragAbortControllerRef.current = null;
        setIsRagLoading(false);
        setIsTranslatingRag(false);
      }
    }
  }, [getMonarchName, getMonarchTitle, buildLocalizedFallbackHistory]);

  const handleLearnMore = useCallback((monarch: Monarch) => {
    setCurrentRagMonarch(monarch);
    setIsRagModalOpen(true);
    fetchLearnMoreHistory(monarch, i18n.language);
  }, [fetchLearnMoreHistory, i18n.language]);

  const handleRagLanguageChange = useCallback((newLang: string) => {
    i18n.changeLanguage(newLang);
    if (currentRagMonarch) {
      fetchLearnMoreHistory(currentRagMonarch, newLang, true);
    }
  }, [currentRagMonarch, fetchLearnMoreHistory, i18n]);

  const closeRagModal = useCallback(() => {
    if (ragAbortControllerRef.current) {
      ragAbortControllerRef.current.abort();
      ragAbortControllerRef.current = null;
    }
    setIsRagModalOpen(false);
    setIsTranslatingRag(false);
    setIsRagLoading(false);
  }, []);

  const anyModalOpen =
    isRagModalOpen ||
    isInstructionsOpen ||
    isPrivacyOpen ||
    isTermsOpen ||
    isHallOfFameOpen ||
    isFamilyTreeOpen ||
    isProgressOpen;

  // Lock background scroll while any modal is open
  useEffect(() => {
    if (!anyModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [anyModalOpen]);

  // Global keyboard shortcuts: Escape closes active modal; Enter/Space advances after round feedback
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && anyModalOpen) {
        event.preventDefault();
        if (isRagModalOpen) {
          closeRagModal();
        } else if (isFamilyTreeOpen) {
          setIsFamilyTreeOpen(false);
          setFamilyTreeMonarchId(null);
        } else if (isProgressOpen) {
          setIsProgressOpen(false);
        } else if (isHallOfFameOpen) {
          setIsHallOfFameOpen(false);
        } else if (isInstructionsOpen) {
          setIsInstructionsOpen(false);
        } else if (isPrivacyOpen) {
          setIsPrivacyOpen(false);
        } else if (isTermsOpen) {
          setIsTermsOpen(false);
        }
        return;
      }

      if (
        !anyModalOpen &&
        gameState === 'feedback' &&
        (event.key === 'Enter' || event.key === ' ') &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
          return;
        }
        event.preventDefault();
        nextRound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    anyModalOpen,
    isRagModalOpen,
    isFamilyTreeOpen,
    isProgressOpen,
    isHallOfFameOpen,
    isInstructionsOpen,
    isPrivacyOpen,
    isTermsOpen,
    closeRagModal,
    gameState,
    nextRound,
  ]);

  const getPeriodForMonarch = (monarch: Monarch | undefined): (typeof HISTORICAL_PERIODS)[0] | null => {
    if (!monarch) return null;
    return HISTORICAL_PERIODS.find(p => monarch.reignStart >= p.start && monarch.reignStart < p.end) || null;
  };
  
  const currentMonarch = monarchs[currentRound];
  const currentPeriod = useMemo(() => getPeriodForMonarch(currentMonarch), [currentMonarch]);
  const correctSuccessor = useMemo(() => {
    if (!currentMonarch) return null;
    const currentMonarchInFullList = allMonarchsData.findIndex(m => m.id === currentMonarch.id);
    return currentMonarchInFullList > -1 && currentMonarchInFullList < allMonarchsData.length - 1 
      ? allMonarchsData[currentMonarchInFullList + 1] 
      : null;
  }, [currentMonarch, allMonarchsData]);


  const renderGameScreen = () => {
    switch (gameState) {
      case 'start':
        return (
          <StartScreen 
            onStart={startGame} 
            monarchs={allMonarchsData} 
            difficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            era={era}
            onEraChange={handleEraChange}
            progress={playerProgress}
            onShowProgress={() => setIsProgressOpen(true)}
            onShowInstructions={openInstructions} 
            onStartReview={startReview}
            onShowPrivacy={() => setIsPrivacyOpen(true)}
            onShowTerms={() => setIsTermsOpen(true)}
            onShowHallOfFame={() => setIsHallOfFameOpen(true)}
            onShowFamilyTree={() => setIsFamilyTreeOpen(true)}
          />
        );
      case 'review':
        return (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <ReviewScreen 
              monarchs={allMonarchsData} 
              onBack={() => setGameState('start')} 
              onLearnMore={handleLearnMore} 
              onOpenFamilyTree={handleOpenFamilyTree}
            />
          </Suspense>
        );
      case 'end':
        return (
          <Suspense fallback={<ScreenLoadingFallback />}>
            <EndScreen 
              score={score} 
              totalRounds={totalRoundsInGame}
              totalTimeLeft={cumulativeTimeLeft} 
              mode={gameMode} 
              difficulty={difficulty}
              era={era}
              roundHistory={roundHistory}
              gameBestStreak={gameBestStreak}
              newlyMasteredCount={newlyMasteredCount}
              isNewPersonalBest={isNewPersonalBest}
              onPlayAgain={() => startGame(gameMode)}
              onBackToMenu={() => setGameState('start')} 
              onViewHallOfFame={() => setIsHallOfFameOpen(true)}
              onLearnMore={handleLearnMore}
              onOpenFamilyTree={handleOpenFamilyTree}
            />
          </Suspense>
        );
      case 'playing':
      case 'feedback':
        if (!currentMonarch) return null;
        const totalAnswered = gameState === 'feedback' ? currentRound + 1 : currentRound;
        const incorrectAnswers = Math.max(0, totalAnswered - score);
        const isYearMode = gameMode === 'year';
        const isMonarchMode = gameMode === 'monarch';
        return (
          <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 md:px-6 flex flex-col justify-between h-[100dvh] max-h-[100dvh] overflow-hidden">
            <Scoreboard
              score={score}
              incorrect={incorrectAnswers}
              round={currentRound + 1}
              totalRounds={totalRoundsInGame}
              timeLeft={timeLeft}
              roundDuration={activeDifficulty.roundDuration}
              streak={gameStreak}
            />
            
            <div
              className={`w-full flex-1 min-h-0 flex flex-col justify-start items-center px-2 sm:px-4 ${
                isMonarchMode
                  ? 'pt-2.5 sm:pt-4 pb-6 sm:pb-8 gap-3 sm:gap-4 overflow-y-auto overflow-x-hidden custom-scrollbar'
                  : 'sm:justify-center py-1 sm:py-2 gap-1.5 sm:gap-2.5 overflow-hidden'
              }`}
            >
              {/* Photo card ALWAYS at the top of the screen for all 3 game screens */}
              <div
                className={`w-full ${
                  isMonarchMode ? 'max-w-md sm:max-w-lg' : 'max-w-sm sm:max-w-md'
                } mx-auto flex justify-center flex-shrink-0`}
              >
                <MonarchCard
                  monarch={currentMonarch}
                  showReign={gameState === 'feedback'}
                  compact={!isMonarchMode}
                  size={isMonarchMode ? 'large' : 'compact'}
                  hideName={gameMode === 'ruler' && gameState === 'playing'}
                />
              </div>

              {/* Other information ALWAYS centered directly below the photo card */}
              <div
                className={`w-full max-w-md sm:max-w-xl mx-auto flex flex-col items-center flex-shrink-0 ${
                  isMonarchMode ? 'pb-4' : ''
                }`}
              >
                {gameState === 'feedback' && lastGuess ? (
                  <Feedback 
                    lastGuess={lastGuess} 
                    onNext={nextRound} 
                    monarch={currentMonarch} 
                    onLearnMore={handleLearnMore} 
                    allMonarchs={allMonarchsData} 
                    onStop={handleStopGame} 
                    onOpenFamilyTree={handleOpenFamilyTree}
                  />
                ) : (
                   <>
                    {gameMode === 'year' && (
                       <div className="p-2 sm:p-2.5 bg-slate-800/85 rounded-xl border border-slate-700/60 shadow-lg animate-fade-in-up w-full">
                        <p className="text-xs sm:text-sm text-slate-300 font-medium mb-1 text-center">{t('placeOnTimeline', { name: getMonarchName(currentMonarch) })}</p>
                        <form onSubmit={handleTypedGuess} className="flex flex-row items-center gap-2 w-full">
                            <input 
                              type="number" 
                              value={typedYear} 
                              onChange={(e) => setTypedYear(e.target.value)} 
                              disabled={gameState === 'feedback'} 
                              placeholder={t('enterYear')} 
                              className="bg-slate-700/70 border border-slate-600 rounded-lg px-3 py-1 text-white text-xs sm:text-sm flex-1 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50 shadow-inner" 
                              aria-label={t('enterYear')} 
                            />
                            <button 
                              type="submit" 
                              disabled={gameState === 'feedback' || !typedYear.trim()} 
                              className="px-3.5 py-1 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transform active:scale-95 transition-all duration-200 shadow-md disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-xs sm:text-sm flex-shrink-0"
                            >
                              {t('submit')}
                            </button>
                        </form>
                       </div>
                    )}
                    {gameMode === 'monarch' && (
                       <div className="relative z-20 p-3 sm:p-4 bg-slate-800/85 rounded-xl sm:rounded-2xl border border-slate-700/60 shadow-lg animate-fade-in-up w-full">
                        <p className="text-xs sm:text-sm md:text-base text-slate-200 font-medium mb-2 text-center">{t('whoWasSuccessor', { name: getMonarchName(currentMonarch) })}</p>
                         <NextMonarchGuesser 
                           monarchs={allMonarchsData} 
                           onSubmit={handleMonarchGuess} 
                           disabled={gameState === 'feedback'}
                           correctSuccessorId={correctSuccessor?.id}
                         />
                       </div>
                    )}
                    {gameMode === 'ruler' && (
                      <RulerGuesser
                        allMonarchs={allMonarchsData}
                        correctMonarch={currentMonarch}
                        onSubmit={handleRulerGuess}
                        disabled={gameState === 'feedback'}
                        difficulty={difficulty}
                      />
                    )}
                   </>
                )}
              </div>
            </div>
            
            {gameMode === 'year' && (
              <div className="w-full flex-shrink-0 px-2 sm:px-4 pb-1 sm:pb-2">
                 <Timeline 
                    onGuess={handleYearGuess} 
                    disabled={gameState === 'feedback'}
                    lastGuess={lastGuess?.type === 'year' ? lastGuess : null} 
                    currentMonarch={currentMonarch}
                    previousMonarchs={previousMonarchs}
                    yearTolerance={activeDifficulty.yearTolerance}
                    era={era}
                 />
              </div>
            )}
          </div>
        );
    }
  };

  const isFullScreenMode = gameState === 'start' || gameState === 'review' || gameState === 'end';

  return (
    <main className={`w-full text-white font-sans flex ${isFullScreenMode ? 'min-h-[100dvh] items-start' : 'h-[100dvh] max-h-[100dvh] overflow-hidden items-center'} justify-center`}>
      <DynamicBackground period={gameState === 'start' || gameState === 'end' ? null : currentPeriod} />
      {showConfetti && <Confetti />}
      {renderGameScreen()}
      <InstructionsModal
        isOpen={isInstructionsOpen}
        onClose={closeInstructions}
      />
      <Suspense fallback={<ModalLoadingFallback />}>
        {isRagModalOpen && (
          <RAGModal
            isOpen={isRagModalOpen}
            isLoading={isRagLoading}
            isTranslating={isTranslatingRag}
            monarch={currentRagMonarch}
            content={ragContent}
            sources={ragSources}
            onClose={closeRagModal}
            onLanguageChange={handleRagLanguageChange}
            onOpenFamilyTree={(m) => {
              closeRagModal();
              handleOpenFamilyTree(m);
            }}
          />
        )}
        {isPrivacyOpen && (
          <PrivacyPolicyModal
            isOpen={isPrivacyOpen}
            onClose={() => setIsPrivacyOpen(false)}
          />
        )}
        {isTermsOpen && (
          <TermsOfServiceModal
            isOpen={isTermsOpen}
            onClose={() => setIsTermsOpen(false)}
          />
        )}
        {isHallOfFameOpen && (
          <HallOfFameModal
            isOpen={isHallOfFameOpen}
            onClose={() => setIsHallOfFameOpen(false)}
          />
        )}
        {isFamilyTreeOpen && (
          <FamilyTreeModal
            isOpen={isFamilyTreeOpen}
            onClose={() => {
              setIsFamilyTreeOpen(false);
              setFamilyTreeMonarchId(null);
            }}
            monarchs={allMonarchsData}
            initialMonarchId={familyTreeMonarchId}
          />
        )}
        {isProgressOpen && (
          <ProgressModal
            isOpen={isProgressOpen}
            onClose={() => setIsProgressOpen(false)}
            monarchs={allMonarchsData}
            progress={playerProgress}
            onPracticeEra={(selectedEra) => {
              handleEraChange(selectedEra);
            }}
            onResetProgress={handleResetProgress}
          />
        )}
      </Suspense>
    </main>
  );
};

export default App;
