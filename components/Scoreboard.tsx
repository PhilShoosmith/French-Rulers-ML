
import React, { useState, useEffect } from 'react';
import { ROUND_DURATION_SECONDS } from '../constants';
import { useTranslation } from 'react-i18next';
import { Volume2, VolumeX } from 'lucide-react';
import { audioService } from '../services/audioService';

interface ScoreboardProps {
  score: number;
  incorrect: number;
  round: number;
  totalRounds: number;
  timeLeft: number;
  roundDuration?: number;
  streak?: number;
  isAdmin: boolean;
}

const Scoreboard: React.FC<ScoreboardProps> = ({
  score,
  incorrect,
  round,
  totalRounds,
  timeLeft,
  roundDuration = ROUND_DURATION_SECONDS,
  streak = 0,
  isAdmin,
}) => {
  const { t } = useTranslation();
  const [isMuted, setIsMuted] = useState(audioService.isMuted());

  useEffect(() => {
    return audioService.subscribe((muted) => setIsMuted(muted));
  }, []);

  const isLowTime = timeLeft <= 5;
  const timerColor = isLowTime ? 'text-red-500' : 'text-yellow-300';
  const strokeColor = isLowTime ? 'stroke-red-500' : 'stroke-yellow-300';

  // SVG Configuration
  const radius = 28;
  const stroke = 5;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const safeDuration = Math.max(1, roundDuration);
  const progress = Math.max(0, Math.min(1, timeLeft / safeDuration));
  const strokeDashoffset = circumference - (progress * circumference);

  const renderTimer = (sizeClass: string = "text-xl") => (
    <div className="flex justify-center items-center">
      {isAdmin ? (
         <div className="text-4xl font-bold text-cyan-400">∞</div>
      ) : (
          <div className="relative flex items-center justify-center">
              <svg
                  height={radius * 2}
                  width={radius * 2}
                  className="transform -rotate-90 drop-shadow-md"
              >
                  <circle
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth={stroke}
                      fill="transparent"
                      r={normalizedRadius}
                      cx={radius}
                      cy={radius}
                  />
                  <circle
                      className={`transition-[stroke-dashoffset] duration-1000 ease-linear ${strokeColor}`}
                      strokeWidth={stroke}
                      strokeDasharray={circumference + ' ' + circumference}
                      style={{ strokeDashoffset }}
                      strokeLinecap="round"
                      fill="transparent"
                      r={normalizedRadius}
                      cx={radius}
                      cy={radius}
                  />
              </svg>
              <div className={`absolute font-bold tabular-nums ${sizeClass} ${timerColor} ${isLowTime ? 'animate-pulse' : ''}`}>
                  {timeLeft}
              </div>
          </div>
      )}
    </div>
  );

  return (
    <div className="w-full bg-slate-900/90 backdrop-blur-md px-2 sm:px-4 py-1 sm:py-2 z-40 border-b border-slate-700/80 shadow-md flex-shrink-0">
      <div className="max-w-7xl mx-auto">
        {/* Desktop Layout */}
        <div className="hidden sm:grid grid-cols-3 items-center text-lg font-semibold min-h-[3.5rem]">
          <div className="flex flex-row items-center gap-4 text-slate-300 text-base lg:text-lg tabular-nums">
            <div>{t('correct')}: <span className="text-green-400 font-bold text-lg lg:text-xl">{score}</span></div>
            <div>{t('incorrect')}: <span className="text-red-400 font-bold text-lg lg:text-xl">{incorrect}</span></div>
            {streak >= 2 && (
              <div className="text-amber-400 text-sm lg:text-base font-bold whitespace-nowrap">
                {t('streak', 'Streak')}: {streak}
              </div>
            )}
          </div>
          
          {renderTimer("text-lg lg:text-xl")}

          <div className="text-slate-300 text-right text-base lg:text-lg flex items-center justify-end gap-3 lg:gap-4 tabular-nums">
            <div>
              {t('round')}: <span className="text-white font-bold text-lg lg:text-xl">{round}</span> / {totalRounds}
            </div>
            <button
              onClick={() => {
                audioService.resumeAudio();
                audioService.toggleMute();
              }}
              className="p-1.5 lg:p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              title={isMuted ? t('unmuteSound') : t('muteSound')}
              aria-label={isMuted ? t('unmuteSound') : t('muteSound')}
            >
              {isMuted ? <VolumeX className="w-4 h-4 lg:w-5 lg:h-5 text-red-400" /> : <Volume2 className="w-4 h-4 lg:w-5 lg:h-5 text-cyan-400" />}
            </button>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="sm:hidden relative flex justify-between items-center px-1 w-full font-semibold h-11 tabular-nums">
          <div className="flex gap-2.5">
            <div className="flex flex-col items-center">
              <span className="text-slate-400 text-[9px] uppercase tracking-wider">{t('correct')}</span>
              <span className="text-green-400 font-bold text-base leading-none mt-0.5">{score}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-slate-400 text-[9px] uppercase tracking-wider">{t('incorrect')}</span>
              <span className="text-red-400 font-bold text-base leading-none mt-0.5">{incorrect}</span>
            </div>
            {streak >= 2 && (
              <div className="flex flex-col items-center">
                <span className="text-amber-400/90 text-[9px] uppercase tracking-wider">{t('streak', 'Streak')}</span>
                <span className="text-amber-400 font-bold text-base leading-none mt-0.5">{streak}</span>
              </div>
            )}
          </div>
          
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex-shrink-0">
            {renderTimer("text-sm")}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex flex-col items-center">
              <span className="text-slate-400 text-[9px] uppercase tracking-wider">{t('round')}</span>
              <div className="mt-0.5 leading-none">
                <span className="text-white font-bold text-base">{round}</span>
                <span className="text-slate-400 text-[10px]">/{totalRounds}</span>
              </div>
            </div>
            <button
              onClick={() => {
                audioService.resumeAudio();
                audioService.toggleMute();
              }}
              className="p-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700 active:scale-95 focus:outline-none"
              title={isMuted ? t('unmuteSound') : t('muteSound')}
              aria-label={isMuted ? t('unmuteSound') : t('muteSound')}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Scoreboard;
