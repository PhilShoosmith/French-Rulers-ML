import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Monarch } from '../types';
import { X, Globe, ExternalLink, BookOpen, Crown, Landmark } from 'lucide-react';

interface RAGModalProps {
  isOpen: boolean;
  isLoading: boolean;
  isTranslating?: boolean;
  monarch?: Monarch | null;
  content: { title: string; text: string; imageUrl?: string; } | null;
  sources: { uri: string; title: string }[];
  onClose: () => void;
  onLanguageChange?: (languageCode: string) => void;
  onOpenFamilyTree?: (monarch: Monarch) => void;
}

const LANGUAGES = [
  { code: 'en', label: 'English', flagUrl: 'https://flagcdn.com/w20/gb.png' },
  { code: 'fr', label: 'Français', flagUrl: 'https://flagcdn.com/w20/fr.png' },
  { code: 'ja', label: '日本語', flagUrl: 'https://flagcdn.com/w20/jp.png' },
  { code: 'zh', label: '中文', flagUrl: 'https://flagcdn.com/w20/cn.png' },
  { code: 'es', label: 'Español', flagUrl: 'https://flagcdn.com/w20/es.png' },
  { code: 'hi', label: 'हिन्दी', flagUrl: 'https://flagcdn.com/w20/in.png' },
  { code: 'ar', label: 'العربية', flagUrl: 'https://flagcdn.com/w20/sa.png' },
];

const RAGModal: React.FC<RAGModalProps> = ({
  isOpen,
  isLoading,
  isTranslating,
  monarch,
  content,
  sources,
  onClose,
  onLanguageChange,
  onOpenFamilyTree,
}) => {
  const { t, i18n } = useTranslation();
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangDropdownOpen(false);
      }
    };
    if (isLangDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLangDropdownOpen]);

  if (!isOpen) return null;

  const currentLang = i18n.language || 'en';
  const isRtl = currentLang === 'ar';
  const currentLangObj = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  const getLeaderName = (m?: Monarch | null): string => {
    if (!m) return content?.title || t('unknown');
    if (currentLang === 'fr' && m.nameFr) return m.nameFr;
    if (currentLang === 'ja' && m.nameJa) return m.nameJa;
    if (currentLang === 'zh' && m.nameZh) return m.nameZh;
    if (currentLang === 'es' && m.nameEs) return m.nameEs;
    if (currentLang === 'hi' && m.nameHi) return m.nameHi;
    if (currentLang === 'ar' && m.nameAr) return m.nameAr;
    return m.name;
  };

  const getLeaderTitle = (m?: Monarch | null): string => {
    if (!m) return '';
    if (currentLang === 'fr' && m.titleFr) return m.titleFr;
    if (currentLang === 'ja' && m.titleJa) return m.titleJa;
    if (currentLang === 'zh' && m.titleZh) return m.titleZh;
    if (currentLang === 'es' && m.titleEs) return m.titleEs;
    if (currentLang === 'hi' && m.titleHi) return m.titleHi;
    if (currentLang === 'ar' && m.titleAr) return m.titleAr;
    if (currentLang === 'ja') {
      const jaMap: Record<string, string> = {
        'King of the Franks': 'フランク王',
        'King of France': 'フランス国王',
        'King of France and Navarre': 'フランス・ナバラ国王',
        'King of France and Poland': 'フランス・ポーランド国王',
        'Emperor of the French': 'フランス皇帝',
        'King of the French': 'フランス人民の王',
        'President of France': 'フランス共和国大統領',
      };
      if (jaMap[m.title]) return jaMap[m.title];
    }
    return m.title;
  };

  const getLeaderHouse = (m?: Monarch | null): string => {
    if (!m) return '';
    const houseKey = `house_${m.house.replace(/\s+/g, '_')}`;
    const translatedHouse = t(houseKey);
    if (translatedHouse && translatedHouse !== houseKey) {
      return translatedHouse;
    }
    return t('houseOf', { house: m.house });
  };

  const leaderDisplayName = monarch ? getLeaderName(monarch) : (content?.title || t('loading'));
  const leaderDisplayTitle = monarch ? getLeaderTitle(monarch) : '';
  const leaderDisplayHouse = monarch ? getLeaderHouse(monarch) : '';
  const reignEndDisplay = monarch ? (monarch.reignEnd ?? t('present')) : '';

  const getWikipediaLink = (m: Monarch) => {
    const langPrefix = ['fr', 'ja', 'zh', 'es', 'hi', 'ar'].includes(currentLang) ? currentLang : 'en';
    const leaderSearchName = getLeaderName(m);
    return {
      uri: `https://${langPrefix}.wikipedia.org/wiki/${encodeURIComponent(leaderSearchName)}`,
      title: `${t('wikipediaArticle', { name: leaderSearchName })}`
    };
  };

  const wikiSource = monarch ? getWikipediaLink(monarch) : null;
  const allSources = [...sources];
  if (wikiSource && !allSources.some(s => s.uri.includes('wikipedia.org'))) {
    allSources.push(wikiSource);
  }

  const handleSelectLanguage = (code: string) => {
    setIsLangDropdownOpen(false);
    if (code !== currentLang && onLanguageChange) {
      onLanguageChange(code);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/75 backdrop-blur-md z-[100] flex items-center justify-center p-3 sm:p-4 animate-fade-in" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rag-modal-title"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div 
        className="bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-scale-in" 
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <header className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/90 flex justify-between items-center flex-shrink-0 gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {content?.imageUrl && (
              <img 
                src={content.imageUrl} 
                alt={leaderDisplayName} 
                className="w-16 h-20 sm:w-20 sm:h-24 object-contain object-center bg-slate-950 rounded-lg shadow-md border border-slate-700 flex-shrink-0"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="min-w-0 flex flex-col">
              <h2 id="rag-modal-title" className="text-lg sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 truncate leading-snug">
                {t('aboutMonarch', { name: leaderDisplayName })}
              </h2>
              {monarch && (
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-xs sm:text-sm text-slate-300 mt-1">
                  {leaderDisplayTitle && (
                    <span className="text-blue-300 font-medium">{leaderDisplayTitle}</span>
                  )}
                  <span className="text-slate-500">•</span>
                  <span className="text-amber-400 font-mono font-semibold">
                    {monarch.reignStart} – {reignEndDisplay}
                  </span>
                  {leaderDisplayHouse && (
                    <>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400 truncate">{leaderDisplayHouse}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Language Switcher Dropdown */}
            <div className="relative" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-lg text-xs text-slate-200 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                aria-label={t('language')}
                title={t('language')}
              >
                <img 
                  src={currentLangObj.flagUrl} 
                  alt={currentLangObj.label} 
                  className="w-4 h-3 rounded-xs object-cover" 
                />
                <span className="hidden sm:inline font-medium">{currentLangObj.label}</span>
                <Globe size={13} className="text-slate-400" />
              </button>

              {isLangDropdownOpen && (
                <div className={`absolute top-full mt-1.5 w-40 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50 overflow-hidden animate-fade-in ${isRtl ? 'left-0' : 'right-0'}`}>
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-left transition-colors ${
                        currentLang === lang.code 
                          ? 'bg-blue-600/30 text-blue-300 font-bold' 
                          : 'text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <img src={lang.flagUrl} alt={lang.label} className="w-4 h-3 rounded-xs object-cover" />
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Close Button */}
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-600"
              aria-label={t('close')}
              title={t('close')}
            >
              <X size={22} />
            </button>
          </div>
        </header>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-grow space-y-5">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center py-16 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-400 border-t-transparent mb-4"></div>
              <p className="text-base sm:text-lg text-slate-300 font-medium">{t('findingInformation')}</p>
              <p className="text-xl sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 my-2">
                {leaderDisplayName}
              </p>
              <p className="text-slate-400 animate-pulse text-xs sm:text-sm">{t('pleaseWait')}</p>
            </div>
          ) : (
            <>
              {/* Translating banner */}
              {isTranslating && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-900/30 border border-blue-500/40 text-blue-300 text-xs sm:text-sm animate-pulse">
                  <Globe size={15} className="flex-shrink-0 animate-spin" />
                  <span>{t('translatingHistory', { language: currentLangObj.label })}</span>
                </div>
              )}

              {/* Main Biography Content */}
              <div className="text-slate-200 text-sm sm:text-base leading-relaxed space-y-4 font-normal">
                {content?.text ? (
                  content.text.split('\n').filter(p => p.trim()).map((paragraph, index) => (
                    <p key={index} className="text-justify leading-relaxed">
                      {paragraph}
                    </p>
                  ))
                ) : (
                  <p className="text-slate-400 italic">{t('loading')}</p>
                )}
              </div>

              {/* Quick Facts Card (100% translated) */}
              {monarch && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-800/60 border border-slate-700/80">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-400 mb-2.5 flex items-center gap-1.5">
                    <BookOpen size={15} />
                    <span>{t('historicalOverview')}</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                    <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[11px] mb-0.5">{t('reign')}</span>
                      <span className="font-semibold text-white font-mono">{monarch.reignStart} – {reignEndDisplay}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[11px] mb-0.5">{t('houseOf', { house: '' }).replace(/:|\s+$/g, '') || t('houseOf', { house: monarch.house })}</span>
                      <span className="font-semibold text-white truncate block">{leaderDisplayHouse}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[11px] mb-0.5">{monarch.house === 'Republic' ? t('frenchPresidents') : t('becameMonarchBadge')}</span>
                      <span className="font-semibold text-white truncate block">{leaderDisplayTitle}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Sources Section */}
              {allSources.length > 0 && (
                <div className="pt-4 border-t border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center gap-1.5">
                    <span>{t('sources')}</span>
                  </h3>
                  <ul className="space-y-1.5">
                    {allSources.map((source, index) => (
                      <li key={index} className="flex items-center gap-2 text-xs sm:text-sm">
                        <ExternalLink size={13} className="text-blue-400 flex-shrink-0" />
                        <a 
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-blue-400 hover:text-blue-300 hover:underline truncate"
                          title={source.title}
                        >
                          {source.title || new URL(source.uri).hostname}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <footer className="p-3.5 sm:p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between flex-shrink-0 gap-3">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
            <span>✨</span>
            <span className="truncate">{t('learnMoreAiNotice')}</span>
          </span>

          <div className="flex items-center gap-2 flex-shrink-0">
            {monarch && onOpenFamilyTree && (
              <button
                type="button"
                onClick={() => onOpenFamilyTree(monarch)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 hover:border-amber-400/50 transition-colors shadow-sm"
              >
                {monarch.house === 'Republic' ? (
                  <Landmark size={14} className="text-amber-400" />
                ) : (
                  <Crown size={14} className="text-amber-400" />
                )}
                <span>
                  {monarch.house === 'Republic' ? t('presidentialCareer') : t('viewFamilyTree')}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {t('close')}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default RAGModal;