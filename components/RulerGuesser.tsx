
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Difficulty, Monarch } from '../types';
import { getHistoricalPeriodForYear } from '../constants';
import { useTranslation } from 'react-i18next';
import { getMonarchName as localizeMonarchName, getMonarchContext as localizeMonarchContext } from '../services/monarchLocalization';

// Helper to shuffle array (Fisher-Yates)
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const pickSmartDistractors = (
  allMonarchs: Monarch[],
  correctMonarch: Monarch,
  difficulty: Difficulty
): Monarch[] => {
  const others = allMonarchs.filter(m => m.id !== correctMonarch.id);
  const correctPeriod = getHistoricalPeriodForYear(correctMonarch.reignStart);

  const sameHouse = others.filter(m => m.house === correctMonarch.house);
  const sameEra = correctPeriod
    ? others.filter(m => m.reignStart >= correctPeriod.start && m.reignStart < correctPeriod.end)
    : [];

  // Deduplicated pool of same-era and same-house peers
  const peerMap = new Map<number, Monarch>();
  for (const m of sameHouse) peerMap.set(m.id, m);
  for (const m of sameEra) peerMap.set(m.id, m);
  const peers = Array.from(peerMap.values());

  const byCloseness = (list: Monarch[]) =>
    [...list].sort(
      (a, b) =>
        Math.abs(a.reignStart - correctMonarch.reignStart) -
        Math.abs(b.reignStart - correctMonarch.reignStart)
    );

  const chosen: Monarch[] = [];
  const chosenIds = new Set<number>();
  const addFrom = (pool: Monarch[], limit: number) => {
    for (const candidate of pool) {
      if (chosen.length >= limit) break;
      if (!chosenIds.has(candidate.id)) {
        chosen.push(candidate);
        chosenIds.add(candidate.id);
      }
    }
  };

  if (difficulty === 'historian') {
    // Historian: pick from the closest chronological contemporaries within the same era/house
    const tightPeers = shuffleArray(byCloseness(peers).slice(0, 6));
    addFrom(tightPeers, 3);
    if (chosen.length < 3) {
      addFrom(byCloseness(others), 3);
    }
  } else if (difficulty === 'easy') {
    // Easy: 1 same-era/house peer + 2 broader rulers from other eras for approachable contrast
    const shuffledPeers = shuffleArray(peers);
    addFrom(shuffledPeers, 1);
    const outsidePeers = shuffleArray(others.filter(m => !peerMap.has(m.id)));
    addFrom(outsidePeers, 3);
    if (chosen.length < 3) {
      addFrom(shuffleArray(others), 3);
    }
  } else {
    // Standard: prioritize same dynasty, then same historical era, then closest chronological neighbors
    addFrom(shuffleArray(sameHouse), 2);
    addFrom(shuffleArray(sameEra), 3);
    if (chosen.length < 3) {
      addFrom(shuffleArray(byCloseness(others).slice(0, 10)), 3);
    }
  }

  return chosen.slice(0, 3);
};

interface RulerGuesserProps {
  allMonarchs: Monarch[];
  correctMonarch: Monarch;
  onSubmit: (monarchId: number) => void;
  disabled: boolean;
  difficulty?: Difficulty;
}

const RulerGuesser: React.FC<RulerGuesserProps> = ({
  allMonarchs,
  correctMonarch,
  onSubmit,
  disabled,
  difficulty = 'standard',
}) => {
  const { t, i18n } = useTranslation();
  const [options, setOptions] = useState<Monarch[]>([]);
  const [selection, setSelection] = useState<{ monarchId: number; isCorrect: boolean } | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (submitTimerRef.current !== null) {
      clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    const distractors = pickSmartDistractors(allMonarchs, correctMonarch, difficulty);
    const newOptions = shuffleArray([...distractors, correctMonarch]);
    setOptions(newOptions);
    setSelection(null); // Reset selection when monarch changes
    return () => {
      if (submitTimerRef.current !== null) {
        clearTimeout(submitTimerRef.current);
        submitTimerRef.current = null;
      }
    };
  }, [correctMonarch, allMonarchs, difficulty]);
  
  const handleGuess = useCallback((guessedId: number) => {
    if (disabled || selection) return;
    const isCorrect = guessedId === correctMonarch.id;
    setSelection({ monarchId: guessedId, isCorrect });

    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      onSubmit(guessedId);
    }, 2000); // Delay allows player to see the highlighted answer before feedback screen
  }, [disabled, selection, correctMonarch.id, onSubmit]);

  // Keyboard shortcuts: keys 1–4 select the corresponding ruler option
  useEffect(() => {
    if (disabled || selection || options.length === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < options.length && event.key.length === 1) {
        event.preventDefault();
        handleGuess(options[idx].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, selection, options, handleGuess]);
  
  const getButtonClass = (optionId: number) => {
    if (!selection) {
      return 'bg-slate-700 hover:bg-slate-600 hover:scale-105';
    }

    const isCorrectOption = optionId === correctMonarch.id;
    const isSelectedOption = optionId === selection.monarchId;
    
    // Always highlight the correct answer green
    if (isCorrectOption) {
      return 'bg-green-600 ring-2 ring-white scale-105 z-10';
    }

    // If this incorrect option was selected, highlight it red
    if (isSelectedOption) {
      return 'bg-red-600 ring-2 ring-white';
    }

    // Fade out other non-selected, non-correct options
    return 'bg-slate-700 opacity-50';
  };


  return (
    <div className="p-2 sm:p-3.5 bg-slate-800/85 rounded-xl sm:rounded-2xl border border-slate-700/60 shadow-lg animate-fade-in-up w-full max-w-xl mx-auto">
      <p className="text-xs sm:text-sm md:text-base text-slate-300 font-medium mb-1 text-center">
        {t('whichFrenchLeader')}
      </p>
      <blockquote className="my-1.5 sm:my-2.5 p-2 sm:p-2.5 border-l-4 border-amber-500 bg-slate-900/60 rounded-r-lg max-h-16 sm:max-h-24 overflow-y-auto custom-scrollbar">
        <p className="text-xs sm:text-sm text-slate-200 italic leading-snug">
          "{localizeMonarchContext(correctMonarch, i18n.language)}"
        </p>
      </blockquote>
      <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5 mt-1.5 sm:mt-3">
        {options.map((option, index) => (
          <button
            key={option.id}
            onClick={() => handleGuess(option.id)}
            disabled={disabled || !!selection}
            className={`w-full px-2.5 py-1.5 sm:py-2 text-white font-bold text-xs sm:text-sm rounded-lg transform active:scale-95 transition-all duration-200 shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/50 animate-fade-in-up flex items-center justify-center gap-2 ${getButtonClass(option.id)}`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <span
              className="hidden sm:inline-flex items-center justify-center w-5 h-5 rounded bg-slate-900/50 border border-white/15 text-[10px] font-mono text-slate-300 flex-shrink-0"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="truncate">{localizeMonarchName(option, i18n.language)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RulerGuesser;
