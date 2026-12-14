
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Monarch, GameState, AnyLastGuess, GameMode } from './types';
import { getGameMonarchs, allMonarchs, getSuccessorGameMonarchs } from './services/gameService';
import { ROUNDS_PER_GAME, YEAR_TOLERANCE, ROUND_DURATION_SECONDS, HISTORICAL_PERIODS } from './constants';
import StartScreen from './components/StartScreen';
import Scoreboard from './components/Scoreboard';
import MonarchCard from './components/MonarchCard';
import Timeline from './components/Timeline';
import Feedback from './components/Feedback';
import EndScreen from './components/EndScreen';
import { GoogleGenAI } from '@google/genai';
import RAGModal from './components/RAGModal';
import Confetti from './components/Confetti';
import NextMonarchGuesser from './components/NextMonarchGuesser';
import ReviewScreen from './components/ReviewScreen';
import RulerGuesser from './components/RulerGuesser';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import TermsOfServiceModal from './components/TermsOfServiceModal';
import HallOfFameModal from './components/HallOfFameModal';
import FamilyTreeModal from './components/FamilyTreeModal';
import HistoricalTimelinesApps from './components/HistoricalTimelinesApps';
import { audioService } from './services/audioService';

interface GroundingSource {
  uri: string;
  title: string;
}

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


const parseMonarchsFromFile = (content: string): Monarch[] | null => {
  try {
    // Find the array declaration using a regular expression
    const regex = /export const allMonarchs: Monarch\[\] = (\[[\s\S]*?\]);/;
    const match = content.match(regex);
    if (!match || !match[1]) {
      console.error("Could not find monarch data in the file.");
      return null;
    }
    const arrayString = match[1];
    
    // Use 'new Function' to safely parse the JavaScript array string
    const parsedData: Monarch[] = new Function(`return ${arrayString}`)();

    // Basic validation of the parsed data structure
    if (!Array.isArray(parsedData) || (parsedData.length > 0 && (!('id' in parsedData[0]) || !('name' in parsedData[0])))) {
      console.error("Parsed data is not in the expected Monarch[] format.");
      return null;
    }
    return parsedData;
  } catch (error) {
    console.error("Error parsing monarch data file:", error);
    return null;
  }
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
            <HistoricalTimelinesApps />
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
  const getMonarchName = (m: typeof currentMonarch) => {
    if (!m) return '';
    if (i18n.language === 'fr' && m.nameFr) return m.nameFr;
    if (i18n.language === 'ja' && m.nameJa) return m.nameJa;
    if (i18n.language === 'zh' && m.nameZh) return m.nameZh;
    if (i18n.language === 'es' && m.nameEs) return m.nameEs;
    if (i18n.language === 'hi' && m.nameHi) return m.nameHi;
    if (i18n.language === 'ar' && m.nameAr) return m.nameAr;
    return m.name;
  };

  const getMonarchTitle = (m: typeof currentMonarch) => {
    if (!m) return '';
    if (i18n.language === 'fr' && m.titleFr) return m.titleFr;
    if (i18n.language === 'ja' && m.titleJa) return m.titleJa;
    if (i18n.language === 'zh' && m.titleZh) return m.titleZh;
    if (i18n.language === 'es' && m.titleEs) return m.titleEs;
    if (i18n.language === 'hi' && m.titleHi) return m.titleHi;
    if (i18n.language === 'ar' && m.titleAr) return m.titleAr;
    return m.title;
  };

  const getMonarchContext = (m: typeof currentMonarch) => {
    if (!m) return '';
    if (i18n.language === 'fr' && m.contextFr) return m.contextFr;
    if (i18n.language === 'ja' && m.contextJa) return m.contextJa;
    if (i18n.language === 'zh' && m.contextZh) return m.contextZh;
    if (i18n.language === 'es' && m.contextEs) return m.contextEs;
    if (i18n.language === 'hi' && m.contextHi) return m.contextHi;
    if (i18n.language === 'ar' && m.contextAr) return m.contextAr;
    return m.context;
  };
  const [gameState, setGameState] = useState<GameState>('start');
  const [gameMode, setGameMode] = useState<GameMode>('year');
  const [allMonarchsData, setAllMonarchsData] = useState<Monarch[]>(allMonarchs);
  const [gameMonarchIds, setGameMonarchIds] = useState<number[]>([]);
  
  const [currentRound, setCurrentRound] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [cumulativeTimeLeft, setCumulativeTimeLeft] = useState<number>(0);
  const [lastGuess, setLastGuess] = useState<AnyLastGuess | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_DURATION_SECONDS);
  const [typedYear, setTypedYear] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminViewIndex, setAdminViewIndex] = useState<number>(0);
  const timerIdRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const timeLeftRef = useRef<number>(timeLeft);

  // Preload images in gentle batches so mobile/Android network stacks never drop late requests
  useEffect(() => {
    let cancelled = false;
    const preloadTimeout = setTimeout(() => {
      const urls = new Set<string>();
      allMonarchs.forEach(m => {
        if (m.imageUrl) urls.add(m.imageUrl);
        if (m.coatOfArmsUrl) urls.add(m.coatOfArmsUrl);
      });
      const queue = Array.from(urls);
      let index = 0;
      const concurrency = 4;

      const loadNext = () => {
        if (cancelled || index >= queue.length) return;
        const url = queue[index++];
        const img = new Image();
        img.onload = loadNext;
        img.onerror = loadNext;
        img.src = url;
      };

      for (let i = 0; i < concurrency; i++) {
        loadNext();
      }
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(preloadTimeout);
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

  const [stagedPortraitChanges, setStagedPortraitChanges] = useState<Record<number, string>>({});
  const [saveMessage, setSaveMessage] = useState<string>('');
  const [uploadMessage, setUploadMessage] = useState<string>('');
  
  // Modal states
  const [isRagModalOpen, setIsRagModalOpen] = useState<boolean>(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const [isTermsOpen, setIsTermsOpen] = useState<boolean>(false);
  const [isHallOfFameOpen, setIsHallOfFameOpen] = useState<boolean>(false);
  const [isFamilyTreeOpen, setIsFamilyTreeOpen] = useState<boolean>(false);
  const [familyTreeMonarchId, setFamilyTreeMonarchId] = useState<number | null>(null);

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
      ? getSuccessorGameMonarchs(allMonarchsData) 
      : getGameMonarchs(allMonarchsData);
    setGameMonarchIds(gameMonarchs.map(m => m.id));
    setCurrentRound(0);
    setScore(0);
    setCumulativeTimeLeft(0);
    setLastGuess(null);
    setTypedYear('');
    setGameState('playing');
  }, [allMonarchsData]);
  
  const startReview = useCallback(() => {
    setShowConfetti(false);
    audioService.stopTimer();
    setGameState('review');
  }, []);

  const openInstructions = useCallback(() => setIsInstructionsOpen(true), []);
  const closeInstructions = useCallback(() => setIsInstructionsOpen(false), []);

  const processGuessResult = useCallback((isCorrect: boolean) => {
    audioService.stopTimer();
    if (isCorrect) {
      setScore(prevScore => prevScore + 1);
      setCumulativeTimeLeft(prev => prev + timeLeftRef.current);
      setShowConfetti(true);
      audioService.playCorrectSound();
    } else {
      audioService.playIncorrectSound();
    }
  }, []);

  const handleYearGuess = useCallback((guessedYear: number) => {
    if (!monarchs[currentRound]) return;
    clearTimer();
    const correctYear = monarchs[currentRound].reignStart;
    const timedOut = guessedYear === 0;
    const isCorrect = !timedOut && Math.abs(guessedYear - correctYear) <= YEAR_TOLERANCE;

    processGuessResult(isCorrect);
    setLastGuess({ type: 'year', isCorrect, guessedYear, correctYear, timedOut });
    setGameState('feedback');
  }, [monarchs, currentRound, clearTimer, processGuessResult]);

  const handleMonarchGuess = useCallback((guessedMonarchId: number) => {
    if (!monarchs[currentRound]) return;
    clearTimer();

    const currentMonarchInFullList = allMonarchsData.findIndex(m => m.id === monarchs[currentRound].id);
    const correctSuccessor = allMonarchsData[currentMonarchInFullList + 1];
    
    if (!correctSuccessor) {
      console.error("Could not find a successor for the current monarch.");
      return;
    }
    
    const correctMonarchId = correctSuccessor.id;
    const timedOut = guessedMonarchId === 0;
    const isCorrect = !timedOut && guessedMonarchId === correctMonarchId;

    processGuessResult(isCorrect);
    setLastGuess({ type: 'monarch', isCorrect, guessedMonarchId, correctMonarchId, timedOut });
    setGameState('feedback');

  }, [monarchs, currentRound, clearTimer, allMonarchsData, processGuessResult]);
  
  const handleRulerGuess = useCallback((guessedMonarchId: number) => {
    if (!monarchs[currentRound]) return;
    clearTimer();

    const correctMonarchId = monarchs[currentRound].id;
    const timedOut = guessedMonarchId === 0;
    const isCorrect = !timedOut && guessedMonarchId === correctMonarchId;

    processGuessResult(isCorrect);
    setLastGuess({ type: 'ruler', isCorrect, guessedMonarchId, correctMonarchId, timedOut });
    setGameState('feedback');
  }, [monarchs, currentRound, clearTimer, processGuessResult]);

  useEffect(() => {
    if (gameState === 'playing' && !isAdmin) {
      setTimeLeft(ROUND_DURATION_SECONDS);
      audioService.resumeAudio();
      audioService.startTimer(ROUND_DURATION_SECONDS);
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
      if (gameState === 'playing') {
        setTimeLeft(ROUND_DURATION_SECONDS);
      }
    }

    return () => {
      clearTimer();
      audioService.stopTimer();
    };
  }, [gameState, currentRound, isAdmin, gameMode, handleYearGuess, handleMonarchGuess, handleRulerGuess, clearTimer]);

  const nextRound = useCallback(() => {
    setShowConfetti(false);
    audioService.stopTimer();
    if (currentRound + 1 < ROUNDS_PER_GAME) {
      setCurrentRound(prev => prev + 1);
      setLastGuess(null);
      setTypedYear('');
      setGameState('playing');
      window.scrollTo(0, 0);
    } else {
      setGameState('end');
    }
  }, [currentRound]);

  const handleStopGame = useCallback(() => {
    clearTimer();
    audioService.stopTimer();
    setGameState('start');
  }, [clearTimer]);

  const handleTypedGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (gameState === 'feedback' || !typedYear.trim()) return;

    if (typedYear === '568082') {
      setIsAdmin(true);
      const currentMonarchInGame = monarchs[currentRound];
      if (currentMonarchInGame) {
        const indexInAll = allMonarchsData.findIndex(m => m.id === currentMonarchInGame.id);
        setAdminViewIndex(indexInAll >= 0 ? indexInAll : 0);
      } else {
        setAdminViewIndex(0);
      }
      setTypedYear('');
      return;
    }

    if (typedYear === '000000') {
      setIsAdmin(false);
      setTypedYear('');
      return;
    }
    
    const year = parseInt(typedYear, 10);
    if (!isNaN(year)) {
      handleYearGuess(year);
    }
  };

  const handleAdminViewChange = useCallback((newIndexValue: string) => {
    const newIndex = parseInt(newIndexValue, 10);
    if (isNaN(newIndex)) return;

    setAdminViewIndex(newIndex);
    setLastGuess(null);
    setTypedYear('');
    setSaveMessage('');
    if (gameState === 'start' || gameState === 'end') {
        setGameState('playing');
    }
  }, [gameState]);
  
  const handleAdminNav = useCallback((direction: 'next' | 'prev') => {
    if (!isAdmin) return;
    setAdminViewIndex(prevIndex => (direction === 'next' ? (prevIndex + 1) % allMonarchsData.length : (prevIndex - 1 + allMonarchsData.length) % allMonarchsData.length));
    setLastGuess(null);
    setTypedYear('');
    setSaveMessage('');
    if (gameState === 'start' || gameState === 'end') {
        setGameState('playing');
    }
  }, [isAdmin, gameState, allMonarchsData]);

  const handlePortraitUpload = useCallback((monarchId: number, newImageUrl: string) => {
    if (!isAdmin) return;
    setStagedPortraitChanges(prev => ({ ...prev, [monarchId]: newImageUrl }));
  }, [isAdmin]);

  const handleSaveChanges = useCallback(() => {
    const changesExist = Object.keys(stagedPortraitChanges).length > 0;
    if (!isAdmin || !changesExist) return;
    
    const updatedMonarchsData = allMonarchsData.map(monarch => {
      const updatedMonarch = { ...monarch };
      if (stagedPortraitChanges[monarch.id]) {
        updatedMonarch.imageUrl = stagedPortraitChanges[monarch.id];
      }
      return updatedMonarch;
    });

    const fileContent = `import { Monarch } from '../types';
import { ROUNDS_PER_GAME } from '../constants';

// This file can be updated via the in-game admin panel.
export const allMonarchs: Monarch[] = ${JSON.stringify(updatedMonarchsData, null, 2)};

export const getGameMonarchs = (sourceMonarchs: Monarch[]): Monarch[] => {
  const shuffled = [...sourceMonarchs].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, ROUNDS_PER_GAME);
};`;

    const blob = new Blob([fileContent], { type: 'application/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gameService.ts';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setAllMonarchsData(updatedMonarchsData);
    setStagedPortraitChanges({});
    setSaveMessage('File downloaded! Replace services/gameService.ts in your project folder to save changes.');
    setTimeout(() => setSaveMessage(''), 8000);
  }, [isAdmin, allMonarchsData, stagedPortraitChanges]);

  const handleDataUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadMessage(`Reading ${file.name}...`);

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const parsedMonarchs = parseMonarchsFromFile(content);
        if (parsedMonarchs) {
          setAllMonarchsData(parsedMonarchs);
          setUploadMessage(`Success! Loaded ${parsedMonarchs.length} leaders from ${file.name}. Changes are for the current session only.`);
          setAdminViewIndex(0); // Reset index to avoid out-of-bounds
        } else {
          setUploadMessage(`Failed to parse ${file.name}. Please ensure it's a valid gameService.ts file.`);
        }
      } else {
        setUploadMessage(`File ${file.name} appears to be empty.`);
      }
      setTimeout(() => setUploadMessage(''), 8000);
    };
    reader.onerror = () => {
      setUploadMessage(`Error reading file ${file.name}.`);
      setTimeout(() => setUploadMessage(''), 8000);
    };
    reader.readAsText(file);

    // Clear the input value to allow re-uploading the same file
    event.target.value = '';
  }, []);

  const handlePreviousMonarch = useCallback(() => handleAdminNav('prev'), [handleAdminNav]);
  const handleNextMonarch = useCallback(() => handleAdminNav('next'), [handleAdminNav]);

  const buildLocalizedFallbackHistory = useCallback((monarch: Monarch, lang: string) => {
    const leaderName = getMonarchName(monarch);
    const leaderTitle = getMonarchTitle(monarch) || monarch.title;
    const reignEndStr = monarch.reignEnd ?? (t('present') || 'Present');

    if (lang === 'fr') {
      const houseStr = monarch.house === 'Republic' ? 'la République' : `la maison ${monarch.house}`;
      return `${leaderName} a exercé les fonctions de ${leaderTitle} de ${monarch.reignStart} à ${reignEndStr}.\n\nFaits marquants : ${monarch.contextFr || monarch.context}\n\nSon action s'inscrit au sein de ${houseStr} et a exercé une influence majeure sur l'histoire institutionnelle, politique et sociétale de la France.`;
    }
    if (lang === 'ja') {
      const houseStr = monarch.house === 'Republic' ? 'フランス共和国' : `${monarch.house}家`;
      return `${leaderName}は${monarch.reignStart}年から${reignEndStr}年まで、${leaderTitle}としてフランスを統治しました。\n\n歴史的ハイライト：${monarch.contextJa || monarch.context}\n\nその治世は${houseStr}に属し、フランスの国家体制、文化、そして欧州全体の歴史に深い足跡を残しました。`;
    }
    if (lang === 'zh') {
      const houseStr = monarch.house === 'Republic' ? '法兰西共和国' : `${monarch.house}王朝`;
      return `${leaderName}于${monarch.reignStart}年至${reignEndStr}年期间担任${leaderTitle}。\n\n历史事迹与要点：${monarch.contextZh || monarch.context}\n\n其领导时期属于${houseStr}，对法国的政治制度、文化发展和国家治理产生了深远的历史影响。`;
    }
    if (lang === 'es') {
      const houseStr = monarch.house === 'Republic' ? 'la República Francesa' : `la Casa de ${monarch.house}`;
      return `${leaderName} ejerció como ${leaderTitle} desde ${monarch.reignStart} hasta ${reignEndStr}.\n\nHechos destacados: ${monarch.contextEs || monarch.context}\n\nSu mandato se desarrolló bajo ${houseStr}, dejando una huella fundamental en la historia política, social y cultural de Francia.`;
    }
    if (lang === 'hi') {
      const houseStr = monarch.house === 'Republic' ? 'फ्रांसीसी गणराज्य' : `${monarch.house} राजवंश`;
      return `${leaderName} ने ${monarch.reignStart} से ${reignEndStr} तक ${leaderTitle} के रूप में कार्य किया।\n\nऐतिहासिक मुख्य बिंदु: ${monarch.contextHi || monarch.context}\n\nउनका शासनकाल ${houseStr} के अंतर्गत रहा और उन्होंने फ्रांस के राजनीतिक, सांस्कृतिक और राष्ट्रीय विकास पर महत्वपूर्ण प्रभाव डाला।`;
    }
    if (lang === 'ar') {
      const houseStr = monarch.house === 'Republic' ? 'الجمهورية الفرنسية' : `أسرة ${monarch.house}`;
      return `شغل ${leaderName} منصب ${leaderTitle} خلال الفترة من عام ${monarch.reignStart} حتى ${reignEndStr}.\n\nأبرز المحطات التاريخية: ${monarch.contextAr || monarch.context}\n\nامتدت فترة حكمه ضمن إطار ${houseStr}، وكان لقيادته تأثير بارز ومستمر في التاريخ السياسي والفكري والمؤسسي لفرنسا.`;
    }

    return `${leaderName} served as ${leaderTitle} from ${monarch.reignStart} to ${reignEndStr}.\n\nHistorical Highlights: ${monarch.context}\n\nTheir governance took place under the ${monarch.house === 'Republic' ? 'French Republic' : `House of ${monarch.house}`}, leaving a lasting legacy in French and world history.`;
  }, [getMonarchName, getMonarchTitle, t]);

  const fetchLearnMoreHistory = useCallback(async (monarch: Monarch, lang: string, isSwitchingLanguage = false) => {
    if (isSwitchingLanguage) {
      setIsTranslatingRag(true);
    } else {
      setIsRagLoading(true);
      setRagContent({ title: getMonarchName(monarch), text: '', imageUrl: monarch.imageUrl });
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
    const targetLanguage = languageNames[lang] || 'English';
    const leaderName = getMonarchName(monarch);
    const leaderTitle = getMonarchTitle(monarch) || monarch.title;

    const prompt = `Provide an engaging, informative 3-paragraph historical biography of the French leader ${leaderName} (${monarch.name}, ${leaderTitle}). Detail their rise to power, defining historical achievements and events during their rule, and their lasting legacy in French and world history.
    CRITICAL REQUIREMENT: Write the entire response strictly and exclusively in ${targetLanguage}. Do not use English words, headings, notes, or introductions. Output strictly natural, fluent ${targetLanguage} paragraphs.`;

    try {
      const response = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, targetLanguage }),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch HTTP ${response.status}`);
      }

      const responseData = await response.json();
      if (!responseData.text || responseData.text.trim().length === 0) {
        throw new Error('Empty response');
      }

      setRagContent({ title: getMonarchName(monarch), text: responseData.text, imageUrl: monarch.imageUrl });
      const groundingChunks = responseData.groundingChunks;
      const sources = (groundingChunks as any[] || [])
        .map(chunk => chunk.web)
        .filter((web): web is GroundingSource => !!(web?.uri && web.title));
      
      const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());
      setRagSources(uniqueSources);
    } catch (error: any) {
      console.warn("Using localized fallback historical biography:", error);
      const fallbackText = buildLocalizedFallbackHistory(monarch, lang);
      setRagContent({ title: getMonarchName(monarch), text: fallbackText, imageUrl: monarch.imageUrl });
    } finally {
      setIsRagLoading(false);
      setIsTranslatingRag(false);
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
    setIsRagModalOpen(false);
    setIsTranslatingRag(false);
  }, []);

  const getPeriodForMonarch = (monarch: Monarch | undefined): (typeof HISTORICAL_PERIODS)[0] | null => {
    if (!monarch) return null;
    return HISTORICAL_PERIODS.find(p => monarch.reignStart >= p.start && monarch.reignStart < p.end) || null;
  };
  
  const currentMonarch = isAdmin ? allMonarchsData[adminViewIndex] : monarchs[currentRound];
  const currentPeriod = useMemo(() => getPeriodForMonarch(currentMonarch), [currentMonarch]);
  const stagedChangesCount = Object.keys(stagedPortraitChanges).length;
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
          <ReviewScreen 
            monarchs={allMonarchsData} 
            onBack={() => setGameState('start')} 
            onLearnMore={handleLearnMore} 
            onOpenFamilyTree={handleOpenFamilyTree}
          />
        );
      case 'end':
        return (
          <EndScreen 
            score={score} 
            totalTimeLeft={cumulativeTimeLeft} 
            mode={gameMode} 
            onRestart={() => setGameState('start')} 
            onViewHallOfFame={() => setIsHallOfFameOpen(true)}
          />
        );
      case 'playing':
      case 'feedback':
        if (!currentMonarch) return null;
        const totalAnswered = gameState === 'feedback' ? currentRound + 1 : currentRound;
        const incorrectAnswers = Math.max(0, totalAnswered - score);
        const isYearMode = gameMode === 'year';
        return (
          <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 md:px-6 flex flex-col justify-between h-[100dvh] max-h-[100dvh] overflow-hidden">
            {isAdmin && (
              <div className="fixed top-14 right-2 sm:right-4 bg-purple-900/90 p-2 rounded-lg border border-purple-600 z-50 shadow-xl flex flex-col items-center gap-1.5 w-44 text-xs">
                <p className="font-mono text-xs text-yellow-300">Admin: {currentMonarch.reignStart}</p>
                 <select
                  value={adminViewIndex}
                  onChange={(e) => handleAdminViewChange(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                  aria-label="Select monarch to view"
                >
                  {allMonarchsData.map((monarch, index) => (
                    <option key={monarch.id} value={index}>
                      {getMonarchName(monarch)}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1.5">
                  <button onClick={handlePreviousMonarch} className="px-2 py-0.5 text-[10px] bg-slate-700 hover:bg-slate-600 rounded text-slate-200 transition-colors" aria-label="Previous Monarch">&lt; Prev</button>
                  <button onClick={handleNextMonarch} className="px-2 py-0.5 text-[10px] bg-slate-700 hover:bg-slate-600 rounded text-slate-200 transition-colors" aria-label="Next Monarch">Next &gt;</button>
                </div>

                {/* Pending Changes */}
                {stagedChangesCount > 0 && (
                  <div className="flex flex-col gap-1 w-full mt-1 pt-1 border-t border-purple-700 text-[10px]">
                    <p className="font-bold text-slate-200 text-center">{stagedChangesCount} pending</p>
                    <button onClick={handleSaveChanges} className="px-2 py-0.5 bg-green-600 hover:bg-green-500 rounded text-white font-bold transition-colors" aria-label="Download updated data file">Download</button>
                    <button onClick={() => { setStagedPortraitChanges({}); setSaveMessage(''); }} className="px-2 py-0.5 bg-red-700 hover:bg-red-600 rounded text-slate-200 transition-colors" aria-label="Discard all pending changes">Discard</button>
                  </div>
                )}
                {saveMessage && (
                  <div className="w-full mt-1 p-1 bg-slate-700 border border-slate-600 rounded text-center text-[10px] text-slate-200">
                      <p>{saveMessage}</p>
                  </div>
                )}
              </div>
            )}
            <Scoreboard score={score} incorrect={incorrectAnswers} round={currentRound + 1} totalRounds={ROUNDS_PER_GAME} timeLeft={timeLeft} isAdmin={isAdmin} />
            
            <div className="w-full flex-1 min-h-0 flex flex-col justify-start sm:justify-center items-center py-1 sm:py-2 px-2 sm:px-4 gap-1.5 sm:gap-2.5 overflow-hidden">
              {/* Photo card ALWAYS at the top of the screen for all 3 game screens */}
              <div className="w-full max-w-sm sm:max-w-md mx-auto flex justify-center flex-shrink-0">
                <MonarchCard
                  monarch={currentMonarch}
                  showReign={gameState === 'feedback' || isAdmin}
                  isAdmin={isAdmin}
                  onPortraitUpload={handlePortraitUpload}
                  stagedPortraitUrl={stagedPortraitChanges[currentMonarch?.id]}
                  compact={true}
                  hideName={gameMode === 'ruler' && gameState === 'playing'}
                />
              </div>

              {/* Other information ALWAYS below the photo card */}
              <div className="w-full max-w-md sm:max-w-xl mx-auto flex flex-col items-center flex-shrink-0">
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
                              aria-label="Enter reign start year" 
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
                       <div className="p-2.5 sm:p-3.5 bg-slate-800/85 rounded-xl sm:rounded-2xl border border-slate-700/60 shadow-lg animate-fade-in-up w-full">
                        <p className="text-xs sm:text-sm text-slate-300 font-medium mb-1.5 text-center">{t('whoWasSuccessor', { name: getMonarchName(currentMonarch) })}</p>
                         <NextMonarchGuesser 
                           monarchs={allMonarchsData} 
                           onSubmit={handleMonarchGuess} 
                           disabled={gameState === 'feedback'}
                           correctSuccessorId={correctSuccessor?.id}
                         />
                       </div>
                    )}
                    {gameMode === 'ruler' && (
                      <RulerGuesser allMonarchs={allMonarchsData} correctMonarch={currentMonarch} onSubmit={handleRulerGuess} disabled={gameState === 'feedback'} />
                    )}
                   </>
                )}
              </div>
            </div>
            
            {gameMode === 'year' && (
              <div className="w-full flex-shrink-0 px-2 sm:px-4 pb-1 sm:pb-2">
                 <Timeline 
                    onGuess={handleYearGuess} 
                    disabled={gameState === 'feedback' || isAdmin} 
                    lastGuess={lastGuess?.type === 'year' ? lastGuess : null} 
                    currentMonarch={currentMonarch}
                    previousMonarchs={previousMonarchs}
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
      <InstructionsModal
        isOpen={isInstructionsOpen}
        onClose={closeInstructions}
      />
      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
      <TermsOfServiceModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />
      <HallOfFameModal
        isOpen={isHallOfFameOpen}
        onClose={() => setIsHallOfFameOpen(false)}
      />
      <FamilyTreeModal
        isOpen={isFamilyTreeOpen}
        onClose={() => {
          setIsFamilyTreeOpen(false);
          setFamilyTreeMonarchId(null);
        }}
        monarchs={allMonarchsData}
        initialMonarchId={familyTreeMonarchId}
      />
    </main>
  );
};

export default App;
