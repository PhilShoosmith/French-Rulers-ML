
import React from 'react';
import { Monarch } from '../types';
import HouseIcon from './HouseIcon';
import CoatOfArms from './CoatOfArms';
import { useTranslation } from 'react-i18next';

interface MonarchCardProps {
  monarch: Monarch;
  showReign: boolean;
  compact?: boolean;
  size?: 'compact' | 'default' | 'large';
  hideName?: boolean;
}

const getHouseStyles = (house: string): { badge: string; cardHover: string; } => {
  const housePeriodMap: { [key: string]: string } = {
    'Merovingian': 'Merovingian',
    'Carolingian': 'Carolingian',
    'Robertian': 'Carolingian',
    'Bosonid': 'Carolingian',
    'Capet': 'Capetian',
    'Valois': 'Valois',
    'Bourbon': 'Bourbon',
    'Bonaparte': 'Empires & Restoration',
    'Orléans': 'Empires & Restoration',
    'Republic': 'Republics',
  };

  const period = housePeriodMap[house];

  switch (period) {
    case 'Merovingian': return { badge: 'bg-fuchsia-500/10 text-fuchsia-300', cardHover: 'hover:border-fuchsia-500/50' };
    case 'Carolingian': return { badge: 'bg-teal-500/10 text-teal-300', cardHover: 'hover:border-teal-500/50' };
    case 'Capetian': return { badge: 'bg-blue-500/10 text-blue-300', cardHover: 'hover:border-blue-500/50' };
    case 'Valois': return { badge: 'bg-red-500/10 text-red-300', cardHover: 'hover:border-red-500/50' };
    case 'Bourbon': return { badge: 'bg-amber-500/10 text-amber-300', cardHover: 'hover:border-amber-500/50' };
    case 'Empires & Restoration': return { badge: 'bg-indigo-500/10 text-indigo-300', cardHover: 'hover:border-indigo-500/50' };
    case 'Republics': return { badge: 'bg-green-500/10 text-green-300', cardHover: 'hover:border-green-500/50' };
    default: return { badge: 'bg-slate-700 text-slate-300', cardHover: 'hover:border-slate-600' };
  }
};

const MonarchCard: React.FC<MonarchCardProps> = ({ monarch, showReign, compact = false, size, hideName = false }) => {
  const { t, i18n } = useTranslation();
  const resolvedSize = size ?? (compact ? 'compact' : 'default');
  const isLarge = resolvedSize === 'large';
  const [retryCount, setRetryCount] = React.useState(0);
  const [imageFailed, setImageFailed] = React.useState(false);

  const rawImageUrl = monarch?.imageUrl || '';

  React.useEffect(() => {
    setRetryCount(0);
    setImageFailed(false);
  }, [rawImageUrl]);

  // Guard against missing monarch data
  if (!monarch) {
    return null;
  }

  const { name, nameFr, nameJa, nameZh, nameEs, title, titleFr, titleJa, titleZh, titleEs, house, reignStart, reignEnd } = monarch;
  
  const rawTitle = i18n.language === 'fr' && titleFr ? titleFr : i18n.language === 'ja' && titleJa ? titleJa : i18n.language === 'zh' && titleZh ? titleZh : i18n.language === 'es' && titleEs ? titleEs : i18n.language === 'hi' && monarch.titleHi ? monarch.titleHi : i18n.language === 'ar' && monarch.titleAr ? monarch.titleAr : title;
  const rawName = i18n.language === 'fr' && nameFr ? nameFr : i18n.language === 'ja' && nameJa ? nameJa : i18n.language === 'zh' && nameZh ? nameZh : i18n.language === 'es' && nameEs ? nameEs : i18n.language === 'hi' && monarch.nameHi ? monarch.nameHi : i18n.language === 'ar' && monarch.nameAr ? monarch.nameAr : name;

  const displayName = hideName ? '???' : rawName;
  const displayTitle = hideName ? (t('whichRuler') || 'Which French Leader?') : rawTitle;

  const styles = getHouseStyles(house);
  const displayImageUrl = rawImageUrl && retryCount > 0 && !rawImageUrl.startsWith('data:')
    ? `${rawImageUrl}${rawImageUrl.includes('?') ? '&' : '?'}cb=${retryCount}`
    : rawImageUrl;
  
  const reignEndDisplay = reignEnd ?? t('present');
  let durationDisplay: string;

  if (reignEnd) {
    if (reignEnd === reignStart) {
      durationDisplay = t('lessThanAYear');
    } else {
      const duration = reignEnd - reignStart;
      durationDisplay = `(${duration} ${duration === 1 ? t('year') : t('years')})`;
    }
  } else {
    const currentYear = new Date().getFullYear();
    const duration = currentYear - reignStart;
    durationDisplay = `(${duration} ${duration === 1 ? t('year') : t('years')} ${t('andCounting')})`;
  }
  
  return (
    <div
      className={`bg-slate-800 rounded-xl sm:rounded-2xl shadow-xl ${
        isLarge
          ? 'p-2.5 sm:p-3.5 md:p-4 max-w-[270px] min-[380px]:max-w-[300px] sm:max-w-[340px] md:max-w-[360px]'
          : resolvedSize === 'compact'
          ? 'p-1.5 sm:p-2.5 max-w-[200px] min-[380px]:max-w-[220px] sm:max-w-[240px]'
          : 'p-2 sm:p-3 max-w-[220px] sm:max-w-sm'
      } border border-slate-700 flex flex-col items-center w-full mx-auto transform transition-all duration-300 hover:scale-[1.02] ${styles.cardHover}`}
    >
      {/* Ornate Frame for the Portrait - centered at the top */}
      <div
        className={`bg-gradient-to-br from-gray-700 via-gray-800 to-black rounded-lg shadow-md flex-shrink-0 mx-auto ${
          isLarge
            ? 'p-1 sm:p-1.5 w-36 h-44 min-[380px]:w-40 min-[380px]:h-48 sm:w-44 sm:h-52 md:w-48 md:h-56 mb-2 sm:mb-2.5'
            : 'p-0.5 sm:p-1 w-24 h-32 min-[380px]:w-28 min-[380px]:h-36 sm:w-28 sm:h-36 md:w-32 md:h-40 mb-1 sm:mb-1.5'
        }`}
      >
        <div 
          className="relative w-full h-full rounded-md overflow-hidden bg-slate-900 flex items-center justify-center group shadow-inner"
        >
          {displayImageUrl && !imageFailed ? (
            <img 
              src={displayImageUrl} 
              alt={`Portrait of ${displayName}`} 
              className="w-full h-full max-w-full max-h-full object-contain object-center transition-transform duration-300 group-hover:scale-105"
              decoding="async"
              key={displayImageUrl}
              onError={() => {
                if (retryCount < 2 && !rawImageUrl.startsWith('data:')) {
                  setRetryCount(prev => prev + 1);
                } else {
                  setImageFailed(true);
                }
              }}
            />
          ) : (
            <span className="text-slate-400 text-[10px] sm:text-xs text-center px-1">{t('portraitNotAvailable')}</span>
          )}
        </div>
      </div>

      {/* Leader Information: shown below the image */}
      <div className="w-full flex flex-col items-center text-center">
        <h2
          className={`${
            isLarge ? 'text-sm sm:text-base md:text-lg' : 'text-xs sm:text-sm md:text-base'
          } font-bold text-white pointer-events-none leading-tight truncate w-full px-1`}
        >
          {displayName}
        </h2>
        <p
          className={`${
            isLarge ? 'text-xs sm:text-sm text-slate-300/90' : 'text-[10px] sm:text-xs text-slate-400'
          } pointer-events-none truncate w-full mt-0.5`}
        >
          {displayTitle}
        </p>
        
        <div className={`flex items-center justify-center ${isLarge ? 'gap-2 mt-1.5' : 'gap-1.5 mt-1'}`}>
          <div
            className={`${
              isLarge ? 'text-[11px] sm:text-xs px-2.5 py-0.5' : 'text-[9px] sm:text-[10px] px-2 py-0.5'
            } font-semibold rounded-full inline-flex items-center gap-1 ${styles.badge} pointer-events-none`}
          >
            <HouseIcon house={house} className={isLarge ? 'h-3.5 w-3.5 sm:h-4 sm:w-4' : 'h-3 w-3 sm:h-3.5 sm:w-3.5'} />
            <span>{t(`house_${house}`, house)}</span>
          </div>
          {monarch.coatOfArmsUrl && (
            <CoatOfArms
              className={isLarge ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-5 h-5 sm:w-6 sm:h-6'}
              imageUrl={monarch.coatOfArmsUrl}
            />
          )}
        </div>

        {showReign && !hideName && (
          <p
            className={`${
              isLarge ? 'text-[11px] sm:text-xs mt-1' : 'text-[9px] sm:text-[11px] mt-0.5'
            } text-amber-300/90 font-mono truncate w-full`}
          >
            {reignStart} – {reignEndDisplay} {durationDisplay}
          </p>
        )}
      </div>
    </div>
  );
};

export default MonarchCard;
