import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Monarch } from '../types';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { getMonarchName } from '../services/monarchLocalization';

interface LeaderPickerProps {
  selectedLeader: Monarch;
  allLeaders: Monarch[];
  onSelect: (leader: Monarch) => void;
  theme?: 'amber' | 'blue';
}

export const LeaderPicker: React.FC<LeaderPickerProps> = ({
  selectedLeader,
  allLeaders,
  onSelect,
  theme = 'amber',
}) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | 'monarchs' | 'presidents'>('all');
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const getHouseName = (house: string) => {
    const key = `house_${house}` as string;
    const trans = t(key);
    return trans !== key ? trans : house;
  };

  const royalMonarchs = useMemo(
    () => allLeaders.filter(m => m.house !== 'Republic'),
    [allLeaders]
  );

  const presidentMonarchs = useMemo(
    () =>
      allLeaders
        .filter(m => m.house === 'Republic')
        .sort((a, b) => a.reignStart - b.reignStart),
    [allLeaders]
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (m: Monarch) => {
      if (!q) return true;
      const localized = getMonarchName(m, i18n.language).toLowerCase();
      const english = m.name.toLowerCase();
      const house = getHouseName(m.house).toLowerCase();
      const years = `${m.reignStart} ${m.reignEnd ?? ''}`;
      return (
        localized.includes(q) ||
        english.includes(q) ||
        house.includes(q) ||
        m.house.toLowerCase().includes(q) ||
        years.includes(q)
      );
    };

    const monarchs = groupFilter === 'presidents' ? [] : royalMonarchs.filter(matches);
    const presidents = groupFilter === 'monarchs' ? [] : presidentMonarchs.filter(matches);
    return { monarchs, presidents };
  }, [query, groupFilter, royalMonarchs, presidentMonarchs, i18n.language]);

  const flatResults = useMemo(
    () => [...filteredGroups.monarchs, ...filteredGroups.presidents],
    [filteredGroups]
  );

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Focus search input & scroll active leader into view on open
  useEffect(() => {
    if (isOpen) {
      setHighlightedIdx(-1);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        const activeEl = listRef.current?.querySelector('[data-selected="true"]');
        if (activeEl) {
          activeEl.scrollIntoView({ block: 'nearest' });
        }
      });
    } else {
      setQuery('');
      setGroupFilter('all');
    }
  }, [isOpen]);

  const handleChoose = (leader: Monarch) => {
    onSelect(leader);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx(prev => (prev + 1 < flatResults.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx(prev => (prev - 1 >= 0 ? prev - 1 : flatResults.length - 1));
    } else if (e.key === 'Enter' && highlightedIdx >= 0 && flatResults[highlightedIdx]) {
      e.preventDefault();
      handleChoose(flatResults[highlightedIdx]);
    }
  };

  useEffect(() => {
    if (isOpen && highlightedIdx >= 0 && listRef.current) {
      const target = listRef.current.querySelector(`[data-flat-idx="${highlightedIdx}"]`);
      if (target) target.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIdx, isOpen]);

  const selectedName = getMonarchName(selectedLeader, i18n.language);
  const selectedSpan = `${selectedLeader.reignStart}–${selectedLeader.reignEnd ?? t('present')}`;
  const isAmber = theme === 'amber';
  const ringClass = isAmber
    ? 'border-amber-500/50 focus:border-amber-400'
    : 'border-blue-500/50 focus:border-blue-400';

  let flatIndexCounter = 0;

  const renderRow = (leader: Monarch) => {
    const idx = flatIndexCounter++;
    const isSelected = leader.id === selectedLeader.id;
    const isHighlighted = idx === highlightedIdx;
    const name = getMonarchName(leader, i18n.language);
    const isRep = leader.house === 'Republic';

    return (
      <button
        key={leader.id}
        type="button"
        role="option"
        aria-selected={isSelected}
        data-selected={isSelected ? 'true' : undefined}
        data-flat-idx={idx}
        onClick={() => handleChoose(leader)}
        onMouseEnter={() => setHighlightedIdx(idx)}
        className={`w-full px-3 py-2 flex items-center justify-between gap-2.5 text-start transition-colors ${
          isSelected
            ? isRep
              ? 'bg-blue-600/25 text-white'
              : 'bg-amber-500/20 text-white'
            : isHighlighted
            ? 'bg-slate-700/80 text-white'
            : 'text-slate-200 hover:bg-slate-700/60'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0 flex items-center justify-center">
            {leader.imageUrl ? (
              <img
                src={leader.imageUrl}
                alt=""
                className="w-full h-full object-cover object-top"
                decoding="async"
              />
            ) : (
              <span className="text-[11px]">{isRep ? '🇫🇷' : '👑'}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold truncate">{name}</p>
            <p className="text-[11px] text-slate-400 truncate tabular-nums">
              <span>{leader.reignStart}–{leader.reignEnd ?? t('present')}</span>
              {!isRep && (
                <>
                  <span className="mx-1 text-slate-600" aria-hidden="true">·</span>
                  <span>{getHouseName(leader.house)}</span>
                </>
              )}
            </p>
          </div>
        </div>
        {isSelected && (
          <Check
            size={15}
            className={isRep ? 'text-blue-400 flex-shrink-0' : 'text-amber-400 flex-shrink-0'}
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative flex-1 sm:flex-initial min-w-[220px] sm:min-w-[300px]" onKeyDown={handleKeyDown}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t('searchLeaderPlaceholder', 'Search monarch or president...')}
        className={`w-full bg-slate-800 hover:bg-slate-750 border rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 text-start transition-colors shadow-sm focus:outline-none ${
          isOpen ? ringClass : 'border-slate-600 hover:border-slate-500'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0 flex items-center justify-center">
            {selectedLeader.imageUrl ? (
              <img
                src={selectedLeader.imageUrl}
                alt=""
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <span className="text-[10px]">{selectedLeader.house === 'Republic' ? '🇫🇷' : '👑'}</span>
            )}
          </div>
          <div className="min-w-0 flex items-baseline gap-1.5">
            <span className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
              {selectedName}
            </span>
            <span className="text-[11px] font-mono text-slate-400 flex-shrink-0 tabular-nums">
              ({selectedSpan})
            </span>
          </div>
        </div>
        <ChevronDown
          size={16}
          className={`text-slate-400 flex-shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Searchable Dropdown Popover */}
      {isOpen && (
        <div className="absolute end-0 mt-1.5 w-full sm:w-[340px] bg-slate-850 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
          {/* Search Input */}
          <div className="p-2 border-b border-slate-800 space-y-2 bg-slate-900">
            <div className="relative">
              <Search
                size={14}
                className="absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setHighlightedIdx(0);
                }}
                placeholder={t('searchLeaderPlaceholder', 'Search monarch, president, dynasty, or year...')}
                className="w-full bg-slate-800 border border-slate-700 focus:border-blue-400 rounded-lg ps-8 pe-7 py-1.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label={t('clearFilters')}
                  className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Interactive Group Filter Tabs */}
            <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-950/70 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className={`py-1 px-2 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  groupFilter === 'all'
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t('allRounds', 'All')} ({allLeaders.length})
              </button>
              <button
                type="button"
                onClick={() => setGroupFilter('monarchs')}
                className={`py-1 px-2 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  groupFilter === 'monarchs'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-amber-300'
                }`}
              >
                {t('monarchsShort', 'Monarchs')} ({royalMonarchs.length})
              </button>
              <button
                type="button"
                onClick={() => setGroupFilter('presidents')}
                className={`py-1 px-2 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  groupFilter === 'presidents'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-blue-300'
                }`}
              >
                {t('presidentsShort', 'Presidents')} ({presidentMonarchs.length})
              </button>
            </div>
          </div>

          {/* Results List */}
          <div
            ref={listRef}
            role="listbox"
            className="max-h-72 overflow-y-auto custom-scrollbar divide-y divide-slate-800/50"
          >
            {flatResults.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-400">
                {t('noRulersFound')}
              </div>
            ) : (
              <>
                {filteredGroups.monarchs.length > 0 && (
                  <div>
                    <div className="sticky top-0 z-10 px-3 py-1.5 bg-slate-950/95 border-b border-slate-800 text-[11px] font-bold text-amber-400 tracking-wide">
                      {t('frenchMonarchs', 'French Monarchs')} ({filteredGroups.monarchs.length})
                    </div>
                    <div className="divide-y divide-slate-800/40">
                      {filteredGroups.monarchs.map(renderRow)}
                    </div>
                  </div>
                )}

                {filteredGroups.presidents.length > 0 && (
                  <div>
                    <div className="sticky top-0 z-10 px-3 py-1.5 bg-slate-950/95 border-b border-slate-800 text-[11px] font-bold text-blue-400 tracking-wide">
                      {t('frenchPresidents', 'French Presidents')} ({filteredGroups.presidents.length})
                    </div>
                    <div className="divide-y divide-slate-800/40">
                      {filteredGroups.presidents.map(renderRow)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaderPicker;
