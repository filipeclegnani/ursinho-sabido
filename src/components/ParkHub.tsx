import React, { useEffect, useRef, useState } from 'react';
import { AREAS, BACKDROPS, type AreaId, type MinigameId } from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { UrsinhoBento } from './UrsinhoBento';
import { AreaLandmarkSvg } from './MinigameIcons';
import { useCompactHeight } from '../hooks/useCompactHeight';

interface ParkHubProps {
  isFirstVisit: boolean;
  isSpeaking: boolean;
  onSelectArea: (areaId: AreaId) => void;
  completedIds: Set<MinigameId>;
  repeatTrigger: number;
}

export const ParkHub: React.FC<ParkHubProps> = ({
  isFirstVisit,
  isSpeaking,
  onSelectArea,
  completedIds,
  repeatTrigger,
}) => {
  const [bouncingScenery, setBouncingScenery] = useState<string | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const compact = useCompactHeight();

  const resetHint = () => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      void soundEngine.speak('hub_hint');
    }, 9500);
  };

  useEffect(() => {
    void soundEngine.speak(isFirstVisit ? 'hub_welcome' : 'hub_welcome_back');
    resetHint();
    return () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      soundEngine.stopSpeech();
    };
  }, [isFirstVisit]);

  useEffect(() => {
    if (repeatTrigger > 0) {
      void soundEngine.speak('hub_repeat');
      resetHint();
    }
  }, [repeatTrigger]);

  const handleSceneryTap = (
    kind: 'sun' | 'cloud' | 'flower' | 'tree' | 'bird' | 'pond',
    voiceId: 'scenery_sun' | 'scenery_cloud' | 'scenery_flower' | 'scenery_tree' | 'scenery_bird' | 'scenery_pond'
  ) => {
    resetHint();
    setBouncingScenery(kind);
    setTimeout(() => setBouncingScenery(null), 600);
    soundEngine.playSceneryChime(kind);
    void soundEngine.speak(voiceId);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#EAF6FF]">
      {/* Panoramic Storybook Park Backdrop */}
      <img
        src={BACKDROPS.hub}
        alt="Parque do Ursinho Bento"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-200/10 via-transparent to-emerald-900/10" />

      {/* Interactive Secondary Scenery Elements (rewarding curiosity!) */}
      {/* Smiling Sun */}
      <button
        type="button"
        aria-label="Sol sorridente"
        onClick={() => handleSceneryTap('sun', 'scenery_sun')}
        className={`absolute left-[49%] top-[6%] short:top-[11%] short:scale-75 z-10 -translate-x-1/2 cursor-pointer transition-transform hover:scale-110 active:scale-95 touch-none ${
          bouncingScenery === 'sun' ? 'scale-125 rotate-45' : ''
        }`}
      >
        <svg width="86" height="86" viewBox="0 0 90 90" className="drop-shadow-md">
          <g stroke="#F59E0B" strokeWidth="4" strokeLinecap="round">
            <line x1="45" y1="4" x2="45" y2="14" />
            <line x1="45" y1="76" x2="45" y2="86" />
            <line x1="4" y1="45" x2="14" y2="45" />
            <line x1="76" y1="45" x2="86" y2="45" />
            <line x1="16" y1="16" x2="23" y2="23" />
            <line x1="67" y1="67" x2="74" y2="74" />
            <line x1="74" y1="16" x2="67" y2="23" />
            <line x1="23" y1="67" x2="16" y2="74" />
          </g>
          <circle cx="45" cy="45" r="24" fill="#FDE047" stroke="#F59E0B" strokeWidth="3" />
          <circle cx="38" cy="41" r="2.8" fill="#78350F" />
          <circle cx="52" cy="41" r="2.8" fill="#78350F" />
          <path d="M38 50 Q45 56 52 50" fill="none" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      </button>

      {/* Fluffy Cloud */}
      <button
        type="button"
        aria-label="Nuvem fofinha"
        onClick={() => handleSceneryTap('cloud', 'scenery_cloud')}
        className={`absolute left-[26%] top-[9%] short:top-[13%] short:scale-75 z-10 cursor-pointer animate-float-slow transition-transform active:scale-95 touch-none ${
          bouncingScenery === 'cloud' ? 'scale-125' : ''
        }`}
      >
        <svg width="94" height="58" viewBox="0 0 100 60" className="drop-shadow">
          <circle cx="32" cy="34" r="18" fill="#FFFFFF" />
          <circle cx="52" cy="24" r="22" fill="#FFFFFF" />
          <circle cx="72" cy="35" r="16" fill="#FFFFFF" />
          <rect x="28" y="34" width="46" height="18" rx="9" fill="#FFFFFF" />
        </svg>
      </button>

      {/* Chirping Bird */}
      <button
        type="button"
        aria-label="Passarinho cantor"
        onClick={() => handleSceneryTap('bird', 'scenery_bird')}
        className={`absolute right-[19%] top-[13%] short:top-[16%] short:scale-75 z-10 cursor-pointer animate-float-slow transition-transform active:scale-95 touch-none ${
          bouncingScenery === 'bird' ? '-translate-y-4 scale-125' : ''
        }`}
      >
        <svg width="64" height="54" viewBox="0 0 70 60" className="drop-shadow">
          <ellipse cx="35" cy="34" rx="18" ry="14" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="48" cy="24" r="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <polygon points="57,23 66,26 57,29" fill="#F59E0B" />
          <circle cx="51" cy="22" r="2.2" fill="#0F172A" />
          <ellipse cx="31" cy="33" rx="10" ry="6" fill="#BAE6FD" />
        </svg>
      </button>

      {/* Blooming Flower Patch */}
      <button
        type="button"
        aria-label="Florzinhas"
        onClick={() => handleSceneryTap('flower', 'scenery_flower')}
        className={`absolute bottom-[8%] left-[9%] short:bottom-[3%] short:scale-75 z-10 cursor-pointer transition-transform hover:scale-110 active:scale-95 touch-none ${
          bouncingScenery === 'flower' ? 'scale-125 rotate-12' : ''
        }`}
      >
        <svg width="66" height="66" viewBox="0 0 70 70" className="drop-shadow">
          <path d="M35 36 L35 64" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <circle cx="35" cy="20" r="9" fill="#F472B6" />
          <circle cx="48" cy="30" r="9" fill="#F472B6" />
          <circle cx="42" cy="43" r="9" fill="#F472B6" />
          <circle cx="28" cy="43" r="9" fill="#F472B6" />
          <circle cx="22" cy="30" r="9" fill="#F472B6" />
          <circle cx="35" cy="32" r="8" fill="#FDE047" />
        </svg>
      </button>

      {/* Sparkling Little Pond */}
      <button
        type="button"
        aria-label="Laguinho"
        onClick={() => handleSceneryTap('pond', 'scenery_pond')}
        className={`absolute bottom-[7%] left-[25%] short:bottom-[2%] short:scale-75 z-10 cursor-pointer transition-transform hover:scale-105 active:scale-95 touch-none ${
          bouncingScenery === 'pond' ? 'scale-110' : ''
        }`}
      >
        <svg width="115" height="58" viewBox="0 0 120 60" className="drop-shadow">
          <ellipse cx="60" cy="34" rx="52" ry="20" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" opacity="0.92" />
          <ellipse cx="48" cy="30" rx="22" ry="7" fill="#BAE6FD" opacity="0.7" />
          <circle cx="80" cy="38" r="5" fill="#E0F2FE" opacity="0.8" />
        </svg>
      </button>

      {/* Swaying Bush/Tree */}
      <button
        type="button"
        aria-label="Árvore do parque"
        onClick={() => handleSceneryTap('tree', 'scenery_tree')}
        className={`absolute bottom-[10%] right-[7%] short:bottom-[4%] short:scale-75 z-10 cursor-pointer transition-transform hover:scale-105 active:scale-95 touch-none ${
          bouncingScenery === 'tree' ? 'animate-gentle-bounce' : ''
        }`}
      >
        <svg width="78" height="72" viewBox="0 0 80 75" className="drop-shadow">
          <circle cx="26" cy="48" r="18" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="52" cy="48" r="18" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="39" cy="34" r="22" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="32" cy="36" r="4" fill="#EF4444" />
          <circle cx="48" cy="44" r="4" fill="#EF4444" />
        </svg>
      </button>

      {/* 7 Interactive Park Landmarks */}
      {AREAS.map((area) => {
        const doneCount = area.minigames.filter((m) => completedIds.has(m.id)).length;
        const totalCount = area.minigames.length;
        const topPct = compact ? Math.min(76, Math.max(32, area.hubPosition.y)) : area.hubPosition.y;
        return (
          <button
            key={area.id}
            type="button"
            aria-label={area.titleForAria}
            onClick={() => {
              soundEngine.playWoodSnap();
              onSelectArea(area.id);
            }}
            style={{
              left: `${area.hubPosition.x}%`,
              top: `${topPct}%`,
            }}
            className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 touch-none"
          >
            <div className="relative flex flex-col items-center">
              <div className="rounded-3xl short:rounded-2xl bg-[#FFFBF2]/95 p-2 short:p-1.5 shadow-xl ring-4 short:ring-2 ring-white/90 transition-transform group-hover:ring-[#F59E0B]">
                <AreaLandmarkSvg areaId={area.id} size={compact ? 54 : 96} />
              </div>
              {/* Star progress dots (purely visual, no reading) */}
              <div className="mt-1.5 short:mt-0.5 flex items-center gap-1 short:gap-0.5 rounded-full bg-[#FFFBF2]/95 px-2.5 py-1 short:px-1.5 short:py-0.5 shadow ring-2 short:ring-1 ring-[#E2D4BC]">
                {area.minigames.map((m, i) => (
                  <svg
                    key={m.id}
                    width={compact ? 11 : 15}
                    height={compact ? 11 : 15}
                    viewBox="0 0 24 24"
                    fill={i < doneCount || completedIds.has(m.id) ? '#F59E0B' : '#E5E7EB'}
                  >
                    <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01z" />
                  </svg>
                ))}
                <span className="sr-only">{doneCount}/{totalCount}</span>
              </div>
            </div>
          </button>
        );
      })}

      {/* Ursinho Bento Companion in the Foreground Clearing */}
      <div className="pointer-events-auto absolute bottom-2 short:bottom-1 left-1/2 z-20 -translate-x-1/2">
        <UrsinhoBento
          speaking={isSpeaking}
          waving={isFirstVisit || isSpeaking}
          size={compact ? 94 : 158}
          onClick={() => {
            soundEngine.playTap();
            void soundEngine.speak('hub_welcome');
            resetHint();
          }}
        />
      </div>
    </div>
  );
};
