import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Monarch } from '../types';
import { useTranslation } from 'react-i18next';
import { MonarchFamilyTreeView } from './MonarchFamilyTreeView';
import { PresidentCareerView } from './PresidentCareerView';
import { Minus, Plus, RotateCcw } from 'lucide-react';

interface FamilyTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
  monarchs: Monarch[];
  initialMonarchId?: number | null;
}

const FamilyTreeModal: React.FC<FamilyTreeModalProps> = ({
  isOpen,
  onClose,
  monarchs,
  initialMonarchId
}) => {
  const { t, i18n } = useTranslation();
  const [hoveredMonarch, setHoveredMonarch] = useState<Monarch | null>(null);

  // Filter out Republic presidents, keep royal houses
  const royalMonarchs = monarchs.filter(m => m.house !== 'Republic');
  const presidentMonarchs = monarchs.filter(m => m.house === 'Republic');

  const [activeView, setActiveView] = useState<'overview' | 'monarch'>('overview');
  const [selectedMonarch, setSelectedMonarch] = useState<Monarch>(royalMonarchs[0] || monarchs[0]);

  // Zoom and Drag State for Overview
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimatingPan, setIsAnimatingPan] = useState(false);
  const [activeBranchId, setActiveBranchId] = useState<string | null>(null);
  const dragStart = useRef({ x: 0, y: 0 });
  const initialPinchDistance = useRef<number | null>(null);
  const initialScale = useRef<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const rootNodeRef = useRef<HTMLDivElement>(null);
  const branchRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const MIN_SCALE = 0.25;
  const MAX_SCALE = 2.5;

  const zoomTo = useCallback(
    (targetScale: number, smooth = true) => {
      const clamped = Math.min(Math.max(MIN_SCALE, Number(targetScale.toFixed(2))), MAX_SCALE);
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) {
        setScale(clamped);
        return;
      }
      const containerRect = container.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const cx = containerRect.left + containerRect.width / 2;
      const cy = containerRect.top + containerRect.height / 2;
      const ux = (cx - canvasRect.left) / scale;
      const uy = (cy - canvasRect.top) / scale;

      setIsAnimatingPan(smooth);
      setPosition(prev => ({
        x: prev.x + ux * (scale - clamped),
        y: prev.y + uy * (scale - clamped),
      }));
      setScale(clamped);
    },
    [scale]
  );

  const handleResetView = useCallback(
    (smooth = true) => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      const rootEl = rootNodeRef.current;
      if (!container || !canvas || !rootEl) {
        setIsAnimatingPan(smooth);
        setScale(1);
        setPosition({ x: 0, y: 0 });
        setActiveBranchId(null);
        return;
      }

      const targetScale = window.innerWidth < 640 ? 0.65 : 0.85;
      const containerRect = container.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const rootRect = rootEl.getBoundingClientRect();

      const rootCenterXUnscaled = (rootRect.left + rootRect.width / 2 - canvasRect.left) / scale;
      const rootTopUnscaled = (rootRect.top - canvasRect.top) / scale;
      const baseCanvasLeft = canvasRect.left - position.x;
      const baseCanvasTop = canvasRect.top - position.y;

      const desiredRootCenterX = containerRect.left + containerRect.width / 2;
      const desiredRootTop = containerRect.top + 36;

      setIsAnimatingPan(smooth);
      setActiveBranchId(null);
      setScale(targetScale);
      setPosition({
        x: desiredRootCenterX - (baseCanvasLeft + rootCenterXUnscaled * targetScale),
        y: desiredRootTop - (baseCanvasTop + rootTopUnscaled * targetScale),
      });
    },
    [scale, position]
  );

  const handleJumpToBranch = useCallback((branchId: string) => {
    const container = containerRef.current;
    const branchEl = branchRefs.current[branchId];
    if (!container || !branchEl) return;

    const containerRect = container.getBoundingClientRect();
    const branchRect = branchEl.getBoundingClientRect();
    const desiredCenterX = containerRect.left + containerRect.width / 2;
    const desiredTopY = containerRect.top + 28;
    const dx = desiredCenterX - (branchRect.left + branchRect.width / 2);
    const dy = desiredTopY - branchRect.top;

    setIsAnimatingPan(true);
    setActiveBranchId(branchId);
    setPosition(prev => ({ x: prev.x + dx, y: prev.y + dy }));
  }, []);

  // Handle opening and initial monarch
  useEffect(() => {
    if (isOpen) {
      setIsAnimatingPan(false);
      setActiveBranchId(null);

      if (initialMonarchId) {
        const found = monarchs.find(m => m.id === initialMonarchId);
        if (found) {
          setSelectedMonarch(found);
          setActiveView('monarch');
          return;
        }
      }
      // If no initial monarch specified, default to overview
      setActiveView('overview');
    }
  }, [isOpen, initialMonarchId, monarchs]);

  // Center tree on root node when overview opens
  useEffect(() => {
    if (!isOpen || activeView !== 'overview') return;
    const frameId = requestAnimationFrame(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      const rootEl = rootNodeRef.current;
      if (!container || !canvas || !rootEl) return;

      const targetScale = window.innerWidth < 640 ? 0.65 : 0.85;
      const containerRect = container.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const rootRect = rootEl.getBoundingClientRect();

      const rootCenterXUnscaled = (rootRect.left + rootRect.width / 2 - canvasRect.left) / scale;
      const rootTopUnscaled = (rootRect.top - canvasRect.top) / scale;
      const baseCanvasLeft = canvasRect.left - position.x;
      const baseCanvasTop = canvasRect.top - position.y;

      setIsAnimatingPan(false);
      setScale(targetScale);
      setPosition({
        x: containerRect.left + containerRect.width / 2 - (baseCanvasLeft + rootCenterXUnscaled * targetScale),
        y: containerRect.top + 36 - (baseCanvasTop + rootTopUnscaled * targetScale),
      });
    });
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeView]);

  const handleSelectMonarch = (m: Monarch) => {
    setSelectedMonarch(m);
    setActiveView('monarch');
  };

  const getMonarchName = (m: Monarch) => {
    if (i18n.language === 'fr' && m.nameFr) return m.nameFr;
    if (i18n.language === 'ja' && m.nameJa) return m.nameJa;
    if (i18n.language === 'zh' && m.nameZh) return m.nameZh;
    if (i18n.language === 'es' && m.nameEs) return m.nameEs;
    if (i18n.language === 'hi' && m.nameHi) return m.nameHi;
    if (i18n.language === 'ar' && m.nameAr) return m.nameAr;
    return m.name;
  };

  const getMonarchTitle = (m: Monarch) => {
    if (i18n.language === 'fr' && m.titleFr) return m.titleFr;
    if (i18n.language === 'ja' && m.titleJa) return m.titleJa;
    if (i18n.language === 'zh' && m.titleZh) return m.titleZh;
    if (i18n.language === 'es' && m.titleEs) return m.titleEs;
    if (i18n.language === 'hi' && m.titleHi) return m.titleHi;
    if (i18n.language === 'ar' && m.titleAr) return m.titleAr;
    return m.title;
  };

  const getMonarchContext = (m: Monarch) => {
    if (i18n.language === 'fr' && m.contextFr) return m.contextFr;
    if (i18n.language === 'ja' && m.contextJa) return m.contextJa;
    if (i18n.language === 'zh' && m.contextZh) return m.contextZh;
    if (i18n.language === 'es' && m.contextEs) return m.contextEs;
    if (i18n.language === 'hi' && m.contextHi) return m.contextHi;
    if (i18n.language === 'ar' && m.contextAr) return m.contextAr;
    return m.context;
  };


  const handleWheel = (e: React.WheelEvent) => {
    const zoomSensitivity = 0.001;
    const delta = -e.deltaY * zoomSensitivity;
    zoomTo(scale + delta, false);
  };

  // Touch support for dragging and zooming
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsAnimatingPan(false);
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStart.current = { x: e.touches[0].clientX - position.x, y: e.touches[0].clientY - position.y };
      initialPinchDistance.current = null;
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      initialPinchDistance.current = Math.hypot(dx, dy);
      initialScale.current = scale;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      setPosition({
        x: e.touches[0].clientX - dragStart.current.x,
        y: e.touches[0].clientY - dragStart.current.y
      });
    } else if (e.touches.length === 2 && initialPinchDistance.current !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const distance = Math.hypot(dx, dy);
      const newScale = initialScale.current * (distance / initialPinchDistance.current);
      setScale(Math.min(Math.max(MIN_SCALE, newScale), MAX_SCALE));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length === 0) {
      setIsDragging(false);
      initialPinchDistance.current = null;
    } else if (e.touches.length === 1) {
      setIsDragging(true);
      dragStart.current = { x: e.touches[0].clientX - position.x, y: e.touches[0].clientY - position.y };
      initialPinchDistance.current = null;
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsAnimatingPan(false);
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  if (!isOpen) return null;

  // Group by house and include French Presidents to the right of House of Orléans
  const branches = [
    {
      id: 'Merovingian',
      shortLabel: t('house_Merovingian', 'Merovingian'),
      title: t('houseOf', { house: t('house_Merovingian', 'Merovingian') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Merovingian'),
    },
    {
      id: 'Carolingian',
      shortLabel: t('house_Carolingian', 'Carolingian'),
      title: t('houseOf', { house: t('house_Carolingian', 'Carolingian') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Carolingian'),
    },
    {
      id: 'Robertian',
      shortLabel: t('house_Robertian', 'Robertian'),
      title: t('houseOf', { house: t('house_Robertian', 'Robertian') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Robertian'),
    },
    {
      id: 'Bosonid',
      shortLabel: t('house_Bosonid', 'Bosonid'),
      title: t('houseOf', { house: t('house_Bosonid', 'Bosonid') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Bosonid'),
    },
    {
      id: 'Capet',
      shortLabel: t('house_Capet', 'Capet'),
      title: t('houseOf', { house: t('house_Capet', 'Capet') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Capet'),
    },
    {
      id: 'Valois',
      shortLabel: t('house_Valois', 'Valois'),
      title: t('houseOf', { house: t('house_Valois', 'Valois') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Valois'),
    },
    {
      id: 'Bourbon',
      shortLabel: t('house_Bourbon', 'Bourbon'),
      title: t('houseOf', { house: t('house_Bourbon', 'Bourbon') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Bourbon'),
    },
    {
      id: 'Bonaparte',
      shortLabel: t('house_Bonaparte', 'Bonaparte'),
      title: t('houseOf', { house: t('house_Bonaparte', 'Bonaparte') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Bonaparte'),
    },
    {
      id: 'Orléans',
      shortLabel: t('house_Orléans', 'Orléans'),
      title: t('houseOf', { house: t('house_Orléans', 'Orléans') }),
      isRepublic: false,
      leaders: royalMonarchs.filter(m => m.house === 'Orléans'),
    },
    {
      id: 'Republic',
      shortLabel: t('presidentsShort', 'Presidents'),
      title: t('frenchPresidents') || 'French Presidents',
      isRepublic: true,
      leaders: presidentMonarchs.slice().sort((a, b) => a.reignStart - b.reignStart),
    },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/85 backdrop-blur-md z-[100] flex items-center justify-center p-2 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-tree-title"
    >
      <div
        className="bg-slate-900 border border-slate-750 rounded-2xl shadow-2xl w-full max-w-[96vw] h-[92vh] flex flex-col animate-scale-in overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar */}
        <header className="p-3 sm:p-4 border-b border-slate-750 flex flex-wrap justify-between items-center bg-slate-850/90 flex-shrink-0 z-20 gap-3">
          <div className="flex items-center gap-3">
            <h2
              id="family-tree-title"
              className="text-xl sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-600 flex items-center gap-2"
            >
              <span>👑</span>
              <span className="hidden sm:inline">{t('royalLineage')}</span>
              <span className="sm:hidden">{t('familyTree')}</span>
            </h2>

            {/* View Switch Tabs */}
            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs sm:text-sm font-medium">
              <button
                onClick={() => setActiveView('overview')}
                className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeView === 'overview'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>🏛️</span>
                <span>{t('allHousesTree')}</span>
              </button>

              <button
                onClick={() => setActiveView('monarch')}
                className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeView === 'monarch'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{selectedMonarch.house === 'Republic' ? '🏛️' : '👨‍👩‍👧‍👦'}</span>
                <span>{selectedMonarch.house === 'Republic' ? (t('presidentialCareer') || 'President Career') : t('monarchFamilyTree')}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeView === 'overview' && (
              <span className="text-xs text-amber-400/90 hidden md:inline-block bg-slate-800/80 px-3 py-1 rounded-full border border-amber-500/20">
                💡 {t('tapToViewFamily')}
              </span>
            )}

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors text-3xl leading-none font-bold p-1 rounded-lg hover:bg-slate-800"
              aria-label={t('close')}
            >
              &times;
            </button>
          </div>
        </header>

        {/* BODY CONTENT */}
        {activeView === 'monarch' ? (
          selectedMonarch.house === 'Republic' ? (
             <PresidentCareerView
               selectedPresident={selectedMonarch}
               allPresidents={presidentMonarchs}
               allMonarchs={monarchs}
               onSelectPresident={handleSelectMonarch}
               onBackToOverview={() => setActiveView('overview')}
             />
          ) : (
            <MonarchFamilyTreeView
              selectedMonarch={selectedMonarch}
              allMonarchs={monarchs}
              onSelectMonarch={handleSelectMonarch}
              onBackToOverview={() => setActiveView('overview')}
            />
          )
        ) : (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Dynasty & Republic Quick-Jump Navigation Bar */}
            <div
              role="navigation"
              aria-label={t('jumpToDynasty', 'Jump to dynasty')}
              className="px-3 sm:px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto custom-scrollbar flex-shrink-0 z-20"
            >
              <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap shrink-0 mr-1">
                {t('jumpTo', 'Jump to')}:
              </span>
              {branches.map(branch => {
                if (!branch.leaders || branch.leaders.length === 0) return null;
                const isActive = activeBranchId === branch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => handleJumpToBranch(branch.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                      isActive
                        ? branch.isRepublic
                          ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                          : 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                        : branch.isRepublic
                        ? 'bg-slate-800/80 text-blue-300 border-slate-700 hover:border-blue-400/60 hover:bg-slate-800'
                        : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:border-amber-400/60 hover:text-amber-300 hover:bg-slate-800'
                    }`}
                  >
                    {branch.shortLabel}
                    <span className={`ml-1 text-[10px] tabular-nums ${isActive ? 'opacity-80' : 'text-slate-400'}`}>
                      ({branch.leaders.length})
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              dir="ltr"
              className="flex-1 overflow-hidden relative bg-slate-900/90 cursor-grab active:cursor-grabbing"
              ref={containerRef}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
            >
              {/* Background decoration */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.05)_0%,transparent_100%)] pointer-events-none"></div>

              {/* Floating On-Screen Zoom & Reset Controls */}
              <div
                onMouseDown={e => e.stopPropagation()}
                onTouchStart={e => e.stopPropagation()}
                onWheel={e => e.stopPropagation()}
                className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex items-center gap-1 p-1 bg-slate-900/95 backdrop-blur-md border border-slate-700/90 rounded-xl shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => zoomTo(scale - 0.2)}
                  disabled={scale <= MIN_SCALE}
                  aria-label={t('zoomOut', 'Zoom out')}
                  title={t('zoomOut', 'Zoom out')}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => zoomTo(1)}
                  title={t('zoomTo100', 'Reset zoom to 100%')}
                  className="px-2 h-9 text-xs font-mono font-semibold text-slate-200 hover:text-amber-300 tabular-nums min-w-[3.2rem] text-center transition-colors"
                >
                  {Math.round(scale * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => zoomTo(scale + 0.2)}
                  disabled={scale >= MAX_SCALE}
                  aria-label={t('zoomIn', 'Zoom in')}
                  title={t('zoomIn', 'Zoom in')}
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus size={16} />
                </button>
                <div className="w-px h-5 bg-slate-700 mx-0.5" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => handleResetView(true)}
                  aria-label={t('resetView', 'Reset view')}
                  title={t('resetView', 'Reset view')}
                  className="h-9 px-2.5 flex items-center gap-1.5 rounded-lg text-xs font-semibold text-amber-300 hover:bg-slate-800 hover:text-amber-200 transition-colors whitespace-nowrap"
                >
                  <RotateCcw size={14} />
                  <span className="hidden sm:inline">{t('resetView', 'Reset View')}</span>
                </button>
              </div>

              {/* Draggable/Zoomable Container */}
              <div
                ref={canvasRef}
                className={`absolute origin-top-left ${
                  isAnimatingPan ? 'transition-transform duration-300 ease-out' : 'transition-none'
                }`}
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                  padding: '60px 50vw 50vh 50vw',
                  left: '-50vw',
                }}
              >
                <div className="flex flex-col items-center min-w-max pb-32">
                  {/* Root Node */}
                  <div ref={rootNodeRef} className="flex flex-col items-center relative z-20">
                    <div className="bg-gradient-to-b from-amber-400 to-amber-600 text-black px-10 py-4 rounded-2xl font-bold text-2xl shadow-[0_0_30px_rgba(245,158,11,0.3)] border-2 border-amber-300 pointer-events-auto">
                      {t('crownOfFrance')}
                    </div>
                    {/* Trunk line going down to horizontal branch */}
                    <div className="w-1 h-12 bg-gradient-to-b from-amber-500 to-amber-600/50"></div>
                  </div>

                  {/* Branches: Royal Houses and French Presidents */}
                  <div className="flex items-start justify-center relative w-full">
                    {branches.map((branch, index) => {
                      const isFirst = index === 0;
                      const isLast = index === branches.length - 1;
                      const isMiddle = !isFirst && !isLast;
                      const branchLeaders = branch.leaders;

                      if (!branchLeaders || branchLeaders.length === 0) return null;

                      return (
                        <div
                          key={branch.id}
                          ref={el => {
                            branchRefs.current[branch.id] = el;
                          }}
                          className="flex flex-col items-center relative px-4 sm:px-8 flex-1"
                        >
                        {/* Horizontal Line */}
                        {isFirst && !isLast && <div className="absolute top-0 right-0 w-1/2 h-1 bg-amber-600/50"></div>}
                        {isLast && !isFirst && <div className="absolute top-0 left-0 w-1/2 h-1 bg-amber-600/50"></div>}
                        {isMiddle && <div className="absolute top-0 left-0 w-full h-1 bg-amber-600/50"></div>}

                        {/* Vertical Line down to House / Presidents Node */}
                        <div className="w-1 h-8 bg-amber-600/50"></div>

                        {/* House / Presidents Node */}
                        <div className={`px-6 sm:px-8 py-3 rounded-xl z-10 mb-2 relative pointer-events-auto border-2 ${
                          branch.isRepublic
                            ? 'bg-slate-800 border-blue-500/80 shadow-[0_0_15px_rgba(59,130,246,0.35)]'
                            : 'bg-slate-800 border-amber-600/80 shadow-[0_0_15px_rgba(217,119,6,0.3)]'
                        }`}>
                          <h3 className={`text-base sm:text-lg font-bold tracking-widest uppercase whitespace-nowrap flex items-center justify-center gap-1.5 ${
                            branch.isRepublic ? 'text-blue-400' : 'text-amber-500'
                          }`}>
                            {branch.isRepublic && <span>🏛️</span>}
                            <span>{branch.title}</span>
                          </h3>
                        </div>

                        {/* Leaders list (Monarchs or Subsequent Presidents) */}
                        <div className="flex flex-col items-center w-full">
                          {branchLeaders.map(monarch => (
                            <div
                              key={monarch.id}
                              className="flex flex-col items-center relative group w-48 cursor-pointer"
                              onClick={() => handleSelectMonarch(monarch)}
                            >
                              {/* Vertical line from previous node */}
                              <div className={`w-1 h-12 transition-colors duration-300 ${
                                branch.isRepublic
                                  ? 'bg-slate-700 group-hover:bg-blue-400/80'
                                  : 'bg-slate-700 group-hover:bg-amber-500/80'
                              }`}></div>

                              {/* Monarch / President Avatar Node */}
                              <div
                                className={`relative w-28 h-28 rounded-full border-4 border-slate-700 overflow-hidden bg-slate-800 transition-all duration-300 z-10 pointer-events-auto ${
                                  branch.isRepublic
                                    ? 'group-hover:border-blue-400 group-hover:scale-110 group-hover:shadow-[0_0_25px_rgba(96,165,250,0.6)]'
                                    : 'group-hover:border-amber-400 group-hover:scale-110 group-hover:shadow-[0_0_25px_rgba(251,191,36,0.6)]'
                                }`}
                                onMouseEnter={() => setHoveredMonarch(monarch)}
                                onMouseLeave={() => setHoveredMonarch(null)}
                              >
                                {monarch.imageUrl ? (
                                  <img
                                    src={monarch.imageUrl}
                                    alt={getMonarchName(monarch)}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover object-top"
                                    draggable="false"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs text-center p-2">
                                    {t('noImage')}
                                  </div>
                                )}

                                {/* Overlay badge */}
                                <div className={`absolute bottom-1 right-1 p-1 rounded-full text-[10px] leading-none shadow group-hover:scale-125 transition-transform ${
                                  branch.isRepublic
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-amber-500 text-slate-950'
                                }`}>
                                  {branch.isRepublic ? '🏛️' : '👑'}
                                </div>
                              </div>

                              <div className="mt-3 text-center mb-2 pointer-events-auto">
                                <p className={`font-bold text-base text-slate-200 transition-colors flex items-center justify-center gap-1 ${
                                  branch.isRepublic
                                    ? 'group-hover:text-blue-400'
                                    : 'group-hover:text-amber-400'
                                }`}>
                                  {getMonarchName(monarch)}
                                </p>
                                <p className="text-xs text-slate-400 font-mono mt-1 bg-slate-800/80 px-2 py-0.5 rounded-md inline-block border border-slate-700/50">
                                  {monarch.reignStart} - {monarch.reignEnd || t('present')}
                                </p>
                                <p className={`text-[11px] font-semibold mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                                  branch.isRepublic ? 'text-blue-400/80' : 'text-amber-400/70'
                                }`}>
                                  {branch.isRepublic ? (t('tapToViewCareer') || 'View Career Path') : t('tapToViewFamily')} →
                                </p>
                              </div>

                              {/* Hover Tooltip (Local to Monarch / President) */}
                              {hoveredMonarch?.id === monarch.id && (
                                <div className={`absolute top-1/2 ${
                                  isLast ? 'right-full mr-4' : 'left-full ml-4'
                                } -translate-y-1/2 bg-slate-800/95 backdrop-blur-md rounded-xl p-4 shadow-[0_10px_40px_rgba(0,0,0,0.6)] w-72 z-50 pointer-events-none animate-fade-in border ${
                                  monarch.house === 'Republic' ? 'border-blue-500/60' : 'border-amber-500/60'
                                }`}>
                                  <div className="flex flex-col gap-3">
                                    <div className="flex items-start gap-3">
                                      {hoveredMonarch.imageUrl && (
                                        <img
                                          src={hoveredMonarch.imageUrl}
                                          alt={getMonarchName(hoveredMonarch)}
                                          className="w-12 h-12 rounded-lg object-cover object-top border border-slate-600 shadow-md flex-shrink-0"
                                        />
                                      )}
                                      <div>
                                        <h4 className={`font-bold text-sm leading-tight ${
                                          hoveredMonarch.house === 'Republic' ? 'text-blue-400' : 'text-amber-400'
                                        }`}>
                                          {getMonarchName(hoveredMonarch)}
                                        </h4>
                                        <p className="text-slate-400 text-[10px] uppercase tracking-wider font-bold mt-0.5">
                                          {getMonarchTitle(hoveredMonarch)}
                                        </p>
                                      </div>
                                    </div>
                                    <p className="text-slate-300 text-xs leading-relaxed">
                                      {getMonarchContext(hoveredMonarch)}
                                    </p>
                                    <div className={`pt-2 border-t border-slate-700 text-[11px] font-semibold flex items-center gap-1 ${
                                      hoveredMonarch.house === 'Republic' ? 'text-blue-400' : 'text-amber-400'
                                    }`}>
                                      <span>{hoveredMonarch.house === 'Republic' ? '🏛️' : '👑'}</span>
                                      <span>{hoveredMonarch.house === 'Republic' ? (t('tapToViewCareer') || 'Tap to view career') : t('tapToViewFamily')}</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FamilyTreeModal;
