import React, { useEffect, useRef, useState } from 'react';
import { BACKDROPS, type MinigameId } from '../../types/game';
import { soundEngine } from '../../audio/soundEngine';
import type { VoiceId } from '../../audio/voiceManifest';
import { useMinigameLoop } from '../../hooks/useMinigameLoop';
import { findHitTarget, usePointerDrag } from '../../hooks/usePointerDrag';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { UrsinhoBento } from '../UrsinhoBento';
import { IllustratedObject } from '../IllustratedObjects';
import { shuffleArray } from '../../utils/random';
import { useCompactHeight } from '../../hooks/useCompactHeight';

interface GameProps {
  minigameId: MinigameId;
  repeatTrigger: number;
  onComplete: (id: MinigameId) => void;
}

export const HouseGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.treehouse}
        alt="Casinha do Ursinho Bento"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/35" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '5.1' && <BathAndTeethGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('5.1')} />}
        {minigameId === '5.2' && <DayNightRoutineGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('5.2')} />}
        {minigameId === '5.3' && <DressBearGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('5.3')} />}
        {minigameId === '5.4' && <EmotionsMirrorGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('5.4')} />}
      </div>
    </div>
  );
};

// 5.1 Hora do Banho / Escovar os Dentes
const MUD_SPOTS = [
  { id: 0, x: 46, y: 28 },
  { id: 1, x: 58, y: 40 },
  { id: 2, x: 42, y: 54 },
  { id: 3, x: 57, y: 63 },
  { id: 4, x: 48, y: 74 },
  { id: 5, x: 36, y: 44 },
];

const BathAndTeethGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [mode, setMode] = useState<'bath' | 'teeth'>(() => (Math.random() < 0.5 ? 'bath' : 'teeth'));
  const [cleanedSpots, setCleanedSpots] = useState<number[]>([]);
  const [rinsing, setRinsing] = useState(false);
  const [sparkleClean, setSparkleClean] = useState(false);
  const [toolPos, setToolPos] = useState<{ x: number; y: number } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const isScrubbingRef = useRef(false);
  const introVoice: VoiceId = mode === 'bath' ? 'g51_bath_intro' : 'g51_teeth_intro';

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice,
    hintVoice: introVoice,
    autoAdvanceMs: 2800,
    onNextRound: () => {
      setCleanedSpots([]);
      setRinsing(false);
      setSparkleClean(false);
      setMode((m) => (m === 'bath' ? 'teeth' : 'bath'));
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const handleScrub = (e: React.PointerEvent) => {
    if (rinsing || sparkleClean || celebrating) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setToolPos({ x: px, y: py });
    resetInactivity();

    let newlyCleaned = false;
    const updated = [...cleanedSpots];
    MUD_SPOTS.forEach((spot) => {
      if (!updated.includes(spot.id) && Math.hypot(px - spot.x, py - spot.y) < 16) {
        updated.push(spot.id);
        newlyCleaned = true;
      }
    });

    if (newlyCleaned) {
      soundEngine.playSpongeScrub();
      setCleanedSpots(updated);
      if (updated.length >= 5) {
        // 85%+ clean -> auto shower rinse or sparkle finish!
        if (mode === 'bath') {
          setRinsing(true);
          soundEngine.playShowerRinse();
          void soundEngine.speak('g51_bath_rinse');
          setTimeout(() => {
            setRinsing(false);
            setSparkleClean(true);
            onComplete();
            triggerCelebration(['g51_bath_done']);
          }, 1600);
        } else {
          setSparkleClean(true);
          onComplete();
          triggerCelebration(['g51_teeth_done']);
        }
      }
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        isScrubbingRef.current = true;
        handleScrub(e);
      }}
      onPointerMove={(e) => {
        if (isScrubbingRef.current || e.buttons > 0) handleScrub(e);
      }}
      onPointerUp={() => {
        isScrubbingRef.current = false;
        setToolPos(null);
      }}
      onPointerCancel={() => {
        isScrubbingRef.current = false;
        setToolPos(null);
      }}
      className="relative flex h-[390px] short:h-[268px] w-full max-w-3xl cursor-pointer items-center justify-center overflow-hidden rounded-[2.5rem] short:rounded-3xl bg-[#FFFBF2]/95 shadow-2xl ring-4 ring-[#E2D4BC] touch-none"
    >
      <CelebrationOverlay active={celebrating} />

      {/* Showerhead drops down automatically during rinse */}
      {mode === 'bath' && rinsing && (
        <div className="pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2 animate-pop-in">
          <div className="mx-auto h-10 short:h-7 w-24 short:w-20 rounded-b-3xl bg-sky-400 shadow-lg border-2 border-sky-600" />
          <div className="mt-1 flex justify-center gap-3">
            {[0, 1, 2, 3, 4].map((d) => (
              <div key={d} className="h-44 short:h-28 w-1.5 rounded-full bg-sky-300/80 animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {mode === 'bath' ? (
        <div className="relative flex items-center justify-center">
          <UrsinhoBento
            bare
            size={compact ? 168 : 240}
            mood={sparkleClean ? 'excited' : 'happy'}
            showShirt={false}
            showShorts={false}
            showHat={false}
          />
          {!sparkleClean &&
            MUD_SPOTS.map((spot) => {
              const isCleaned = cleanedSpots.includes(spot.id);
              if (isCleaned && rinsing) return null;
              return (
                <div
                  key={spot.id}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                >
                  {!isCleaned ? (
                    <div
                      className={`h-11 w-14 short:h-8 short:w-10 rounded-full bg-[#78350F]/85 blur-[1px] ${
                        showHint && spot.id === 0 ? 'animate-hint-pulse ring-4 ring-[#F59E0B]' : ''
                      }`}
                    />
                  ) : (
                    <div className="flex gap-1 animate-pop-in">
                      <div className="h-7 w-7 short:h-5 short:w-5 rounded-full bg-white shadow ring-2 ring-sky-200" />
                      <div className="-ml-3 mt-2 h-6 w-6 short:h-4 short:w-4 rounded-full bg-white shadow ring-2 ring-sky-200" />
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          {/* Big Cute Bear Mouth & Teeth */}
          <svg width={compact ? 236 : 340} height={compact ? 160 : 230} viewBox="0 0 340 230" className="drop-shadow-lg">
            <ellipse cx="170" cy="115" rx="145" ry="95" fill="#F2C89B" stroke="#7C431E" strokeWidth="5" />
            <ellipse cx="170" cy="130" rx="108" ry="62" fill="#991B1B" stroke="#7F1D1D" strokeWidth="4" />
            {/* Teeth row */}
            {[82, 118, 154, 190, 226].map((x, idx) => (
              <rect key={idx} x={x} y="75" width="32" height="36" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            ))}
            {[88, 124, 160, 196, 226].map((x, idx) => (
              <rect key={idx} x={x} y="142" width="28" height="32" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            ))}
          </svg>
          {!sparkleClean &&
            MUD_SPOTS.map((spot) => {
              const isCleaned = cleanedSpots.includes(spot.id);
              return (
                <div
                  key={spot.id}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                >
                  {!isCleaned ? (
                    <div
                      className={`h-6 w-6 short:h-4 short:w-4 rounded-full bg-amber-600/90 ${
                        showHint && spot.id === 0 ? 'animate-hint-pulse ring-4 ring-[#F59E0B]' : ''
                      }`}
                    />
                  ) : (
                    <div className="h-5 w-5 short:h-4 short:w-4 rounded-full bg-white/95 shadow ring-2 ring-sky-200 animate-pop-in" />
                  )}
                </div>
              );
            })}
        </div>
      )}

      {/* Floating Sponge / Toothbrush following finger or resting visibly */}
      <div
        style={
          toolPos
            ? { left: `${toolPos.x}%`, top: `${toolPos.y}%`, transition: 'none' }
            : { right: compact ? '20px' : '32px', bottom: compact ? '16px' : '28px' }
        }
        className={`pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 short:scale-75 ${
          !toolPos && showHint ? 'animate-hint-pulse' : ''
        }`}
      >
        {mode === 'bath' ? (
          <svg width="84" height="62" viewBox="0 0 84 62" className="drop-shadow-xl">
            <rect x="6" y="10" width="72" height="42" rx="14" fill="#FDE047" stroke="#CA8A04" strokeWidth="3.5" />
            <circle cx="24" cy="26" r="4" fill="#EAB308" />
            <circle cx="48" cy="22" r="5" fill="#EAB308" />
            <circle cx="62" cy="36" r="3.5" fill="#EAB308" />
          </svg>
        ) : (
          <svg width="110" height="44" viewBox="0 0 110 44" className="drop-shadow-xl">
            <rect x="8" y="20" width="72" height="14" rx="7" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
            <rect x="74" y="6" width="28" height="16" rx="4" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2.5" />
          </svg>
        )}
      </div>
    </div>
  );
};

// 5.2 Dia e Noite (Rotina)
const DayNightRoutineGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [targetMode, setTargetMode] = useState<'night' | 'day'>(() =>
    Math.random() < 0.5 ? 'night' : 'day'
  );
  const [isNightSky, setIsNightSky] = useState(() => targetMode === 'night');
  const [actionDone, setActionDone] = useState(false);

  const introVoice: VoiceId = targetMode === 'night' ? 'g52_night_intro' : 'g52_day_intro';

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice,
    hintVoice: 'g52_toggle_hint',
    autoAdvanceMs: 2600,
    onNextRound: () => {
      const next = targetMode === 'night' ? 'day' : 'night';
      setTargetMode(next);
      setIsNightSky(next === 'night');
      setActionDone(false);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const handleAction = () => {
    if (celebrating || actionDone) return;
    resetInactivity();
    soundEngine.playWoodSnap();
    setActionDone(true);
    onComplete();
    triggerCelebration([targetMode === 'night' ? 'g52_night_ok' : 'g52_day_ok']);
  };

  const toggleSky = () => {
    if (celebrating) return;
    resetInactivity();
    soundEngine.playTap();
    setIsNightSky((n) => !n);
  };

  return (
    <div
      className={`relative flex h-[390px] short:h-[268px] w-full max-w-4xl items-center justify-around gap-8 short:gap-5 rounded-[2.5rem] short:rounded-3xl p-8 short:p-4 shadow-2xl ring-4 ring-[#E2D4BC] transition-colors duration-500 ${
        isNightSky ? 'bg-indigo-950/90 text-white' : 'bg-amber-50/95'
      }`}
    >
      <CelebrationOverlay active={celebrating} />

      {/* Big Window with Sun / Moon Toggle */}
      <button
        type="button"
        aria-label="Alternar Dia e Noite"
        onClick={toggleSky}
        className="flex h-60 w-60 short:h-44 short:w-44 cursor-pointer flex-col items-center justify-center rounded-3xl short:rounded-2xl border-8 short:border-4 border-[#92400E] shadow-inner transition-all hover:scale-105 active:scale-95 touch-none"
        style={{ backgroundColor: isNightSky ? '#1E1B4B' : '#7DD3FC' }}
      >
        {isNightSky ? (
          <svg width={compact ? 76 : 110} height={compact ? 76 : 110} viewBox="0 0 110 110">
            <path d="M62 20 A34 34 0 1 0 90 76 A26 26 0 1 1 62 20 Z" fill="#FDE047" />
            <circle cx="28" cy="28" r="4" fill="#FEF08A" />
            <circle cx="82" cy="30" r="3" fill="#FEF08A" />
          </svg>
        ) : (
          <svg width={compact ? 76 : 110} height={compact ? 76 : 110} viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="32" fill="#FDE047" stroke="#F59E0B" strokeWidth="5" />
          </svg>
        )}
      </button>

      {/* Bed or Play Ball Action Target */}
      <button
        type="button"
        onClick={handleAction}
        className={`relative flex h-64 w-80 short:h-48 short:w-60 cursor-pointer flex-col items-center justify-center rounded-[2rem] short:rounded-3xl p-6 short:p-3 shadow-xl ring-4 transition-transform hover:scale-105 active:scale-95 touch-none ${
          isNightSky ? 'bg-indigo-900/90 ring-indigo-400' : 'bg-white ring-amber-300'
        } ${showHint && !actionDone ? 'animate-hint-pulse ring-[#F59E0B]' : ''}`}
      >
        {targetMode === 'night' ? (
          <div className="relative flex flex-col items-center">
            {actionDone && (
              <div className="-mb-10 short:-mb-7 z-10 animate-pop-in">
                <UrsinhoBento size={compact ? 88 : 125} mood="sleepy" showHat={false} />
              </div>
            )}
            {/* Cozy Bed */}
            <svg width={compact ? 150 : 210} height={compact ? 78 : 110} viewBox="0 0 210 110">
              <rect x="10" y="30" width="16" height="72" rx="5" fill="#92400E" />
              <rect x="184" y="45" width="16" height="57" rx="5" fill="#92400E" />
              <rect x="20" y="58" width="170" height="28" rx="6" fill="#F8FAFC" />
              <rect x="28" y="46" width="44" height="18" rx="8" fill="#E0E7FF" />
              <rect x="65" y="56" width="122" height="32" rx="8" fill="#6366F1" />
            </svg>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {actionDone ? (
              <div className="animate-bounce">
                <UrsinhoBento size={compact ? 105 : 150} mood="excited" waving />
              </div>
            ) : (
              <IllustratedObject kind="ball" size={compact ? 84 : 120} />
            )}
          </div>
        )}
      </button>
    </div>
  );
};

// 5.3 Vestir o Personagem
type ClothId = 'shirt' | 'shorts' | 'shoes' | 'hat';

const CLOTH_ITEMS: Array<{ id: ClothId; okVoice: VoiceId }> = [
  { id: 'shirt', okVoice: 'g53_shirt' },
  { id: 'shorts', okVoice: 'g53_shorts' },
  { id: 'shoes', okVoice: 'g53_shoes' },
  { id: 'hat', okVoice: 'g53_hat' },
];

const ClothSvg: React.FC<{ id: ClothId; size?: number }> = ({ id, size = 86 }) => {
  switch (id) {
    case 'shirt':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className="drop-shadow-md">
          <path
            d="M22 18 L32 14 Q40 22 48 14 L58 18 L70 30 L60 39 L54 33 L54 66 L26 66 L26 33 L20 39 L10 30 Z"
            fill="#2563EB"
            stroke="#1E3A8A"
            strokeWidth="3"
          />
        </svg>
      );
    case 'shorts':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className="drop-shadow-md">
          <path
            d="M18 20 L62 20 L66 58 L44 58 L40 42 L36 58 L14 58 Z"
            fill="#F59E0B"
            stroke="#92400E"
            strokeWidth="3"
          />
        </svg>
      );
    case 'shoes':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className="drop-shadow-md">
          <ellipse cx="24" cy="48" rx="16" ry="11" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <ellipse cx="56" cy="48" rx="16" ry="11" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <ellipse cx="26" cy="45" rx="7" ry="3" fill="#FFFFFF" />
          <ellipse cx="58" cy="45" rx="7" ry="3" fill="#FFFFFF" />
        </svg>
      );
    case 'hat':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" className="drop-shadow-md">
          <ellipse cx="40" cy="52" rx="34" ry="10" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
          <path d="M20 50 Q24 20 40 20 Q56 20 60 50 Z" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <path d="M53 38 Q68 25 72 32 Q65 42 53 42 Z" fill="#22C55E" />
        </svg>
      );
  }
};

const DressBearGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [worn, setWorn] = useState<ClothId[]>([]);
  const bearRef = useRef<HTMLDivElement | null>(null);

  const { round, showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: 'g53_intro',
    hintVoice: 'g53_intro',
    onNextRound: () => setWorn([]),
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const { drag, getDragProps } = usePointerDrag<ClothId>({
    onStart: () => {
      soundEngine.playTap();
      resetInactivity();
    },
    onEnd: (clothId, cx, cy) => {
      const hit = findHitTarget(cx, cy, { bear: bearRef.current }, 48);
      if (hit === 'bear' && !worn.includes(clothId)) {
        soundEngine.playWoodSnap();
        const next = [...worn, clothId];
        setWorn(next);
        resetInactivity();
        const voice = CLOTH_ITEMS.find((c) => c.id === clothId)!.okVoice;
        if (next.length === CLOTH_ITEMS.length) {
          onComplete();
          triggerCelebration([voice, 'g53_done']);
        } else {
          void soundEngine.speak(voice);
        }
      }
    },
  });

  const shuffledClothes = React.useMemo(() => shuffleArray(CLOTH_ITEMS), [round]);
  const nextMissing = shuffledClothes.find((c) => !worn.includes(c.id))?.id;

  return (
    <div className="flex w-full max-w-4xl items-center justify-around gap-8 short:gap-5 rounded-[2.5rem] short:rounded-3xl bg-[#FFFBF2]/92 p-8 short:p-4 shadow-2xl ring-4 ring-[#E2D4BC]">
      <CelebrationOverlay active={celebrating} />

      <div
        ref={bearRef}
        className={`flex h-72 w-72 short:h-52 short:w-52 items-center justify-center rounded-full bg-amber-50/70 ring-4 ${
          showHint ? 'ring-[#F59E0B]' : 'ring-amber-100'
        }`}
      >
        <UrsinhoBento
          bare
          size={compact ? 156 : 220}
          mood={worn.length === 4 ? 'excited' : 'happy'}
          waving={worn.length === 4}
          showShirt={worn.includes('shirt')}
          showShorts={worn.includes('shorts')}
          showShoes={worn.includes('shoes')}
          showHat={worn.includes('hat')}
        />
      </div>

      <div className="grid grid-cols-2 gap-5 short:gap-3">
        {shuffledClothes.map((c) => {
          const isWorn = worn.includes(c.id);
          const isDragging = drag.draggingId === c.id;
          return (
            <div
              key={c.id}
              className="flex h-32 w-32 short:h-24 short:w-24 items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-lg ring-4 ring-[#E2D4BC]"
            >
              {!isWorn && (
                <div
                  {...getDragProps(c.id, celebrating)}
                  style={
                    isDragging
                      ? {
                          transform: `translate3d(${drag.dx}px, ${drag.dy - 12}px, 0) scale(1.15)`,
                          zIndex: 50,
                          transition: 'none',
                          willChange: 'transform',
                        }
                      : undefined
                  }
                  className={`cursor-grab active:cursor-grabbing touch-none ${
                    showHint && c.id === nextMissing && !isDragging ? 'animate-hint-pulse' : ''
                  }`}
                >
                  <ClothSvg id={c.id} size={compact ? 64 : 94} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 5.4 Espelho das Emoções
type EmotionId = 'happy' | 'sad' | 'angry';

const EMOTION_SCENES: Array<{
  answer: EmotionId;
  introVoice: VoiceId;
  okVoice: VoiceId;
}> = [
  { answer: 'sad', introVoice: 'g54_sad_icecream', okVoice: 'g54_ok_sad' },
  { answer: 'happy', introVoice: 'g54_happy_gift', okVoice: 'g54_ok_happy' },
  { answer: 'angry', introVoice: 'g54_angry_toe', okVoice: 'g54_ok_angry' },
];

const EmotionFaceSvg: React.FC<{ emotion: EmotionId; size?: number }> = ({ emotion, size = 96 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className="drop-shadow">
    <circle
      cx="50"
      cy="50"
      r="42"
      fill={emotion === 'happy' ? '#FDE047' : emotion === 'sad' ? '#BAE6FD' : '#FCA5A5'}
      stroke={emotion === 'happy' ? '#CA8A04' : emotion === 'sad' ? '#0284C7' : '#DC2626'}
      strokeWidth="4"
    />
    {emotion === 'angry' && (
      <>
        <line x1="28" y1="34" x2="43" y2="41" stroke="#7F1D1D" strokeWidth="4" strokeLinecap="round" />
        <line x1="72" y1="34" x2="57" y2="41" stroke="#7F1D1D" strokeWidth="4" strokeLinecap="round" />
      </>
    )}
    <circle cx="35" cy="44" r="5" fill="#1F2937" />
    <circle cx="65" cy="44" r="5" fill="#1F2937" />
    {emotion === 'sad' && <ellipse cx="32" cy="57" rx="4" ry="7" fill="#38BDF8" />}
    {emotion === 'happy' && (
      <path d="M30 60 Q50 78 70 60" fill="none" stroke="#1F2937" strokeWidth="5" strokeLinecap="round" />
    )}
    {emotion === 'sad' && (
      <path d="M32 72 Q50 58 68 72" fill="none" stroke="#1F2937" strokeWidth="5" strokeLinecap="round" />
    )}
    {emotion === 'angry' && (
      <path d="M34 68 Q50 59 66 68" fill="none" stroke="#7F1D1D" strokeWidth="5" strokeLinecap="round" />
    )}
  </svg>
);

const EmotionsMirrorGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [idx, setIdx] = useState(0);
  const [wrongEm, setWrongEm] = useState<EmotionId | null>(null);
  const [picked, setPicked] = useState<EmotionId | null>(null);

  const shuffledScenes = React.useMemo(() => shuffleArray(EMOTION_SCENES), []);
  const scene = shuffledScenes[idx % shuffledScenes.length];
  const emotionOrder = React.useMemo(
    () => shuffleArray(['happy', 'sad', 'angry'] as EmotionId[]),
    [idx]
  );

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: scene.introVoice,
    hintVoice: scene.introVoice,
    autoAdvanceMs: 3200,
    onNextRound: () => {
      setPicked(null);
      setIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const handleChoose = (em: EmotionId) => {
    if (celebrating || picked) return;
    resetInactivity();
    if (em === scene.answer) {
      soundEngine.playWoodSnap();
      setPicked(em);
      onComplete();
      triggerCelebration([scene.okVoice]);
    } else {
      soundEngine.playGentleBounce();
      setWrongEm(em);
      setTimeout(() => setWrongEm(null), 450);
      void soundEngine.speak('g54_wrong');
    }
  };

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-6 short:gap-3">
      <CelebrationOverlay active={celebrating} />

      {/* Story Vignette Card */}
      <div className="flex h-52 short:h-34 w-full max-w-xl items-center justify-center gap-8 short:gap-5 rounded-[2.2rem] short:rounded-3xl bg-[#FFFBF2]/95 p-6 short:p-3 shadow-2xl ring-4 ring-[#E2D4BC]">
        {scene.answer === 'sad' && (
          <>
            <IllustratedObject kind="cat" size={compact ? 84 : 125} />
            <svg width={compact ? 70 : 100} height={compact ? 70 : 100} viewBox="0 0 100 100">
              <polygon points="35,45 55,45 45,88" fill="#F59E0B" />
              <ellipse cx="64" cy="76" rx="22" ry="11" fill="#F472B6" />
              <circle cx="56" cy="72" r="9" fill="#FBCFE8" />
            </svg>
          </>
        )}
        {scene.answer === 'happy' && (
          <>
            <IllustratedObject kind="dog" size={compact ? 84 : 125} />
            <svg width={compact ? 72 : 105} height={compact ? 72 : 105} viewBox="0 0 100 100">
              <rect x="18" y="34" width="64" height="54" rx="8" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
              <rect x="44" y="34" width="12" height="54" fill="#FDE047" />
              <rect x="18" y="54" width="64" height="12" fill="#FDE047" />
              <path d="M50 34 Q32 14 26 26 Q34 34 50 34 Z" fill="#FDE047" />
              <path d="M50 34 Q68 14 74 26 Q66 34 50 34 Z" fill="#FDE047" />
            </svg>
          </>
        )}
        {scene.answer === 'angry' && (
          <>
            <IllustratedObject kind="monkey" size={compact ? 84 : 125} />
            <svg width={compact ? 72 : 105} height={compact ? 68 : 100} viewBox="0 0 100 100">
              <rect x="14" y="64" width="26" height="22" rx="4" transform="rotate(-22 14 64)" fill="#3B82F6" />
              <rect x="48" y="58" width="26" height="22" rx="4" transform="rotate(28 48 58)" fill="#EF4444" />
              <polygon points="36,30 48,14 58,30" fill="#22C55E" transform="rotate(-35 45 25)" />
            </svg>
          </>
        )}
      </div>

      {/* 3 Big Emotion Faces */}
      <div className="flex items-center justify-center gap-8 short:gap-5">
        {emotionOrder.map((em) => (
          <button
            key={em}
            type="button"
            aria-label={em}
            onClick={() => handleChoose(em)}
            className={`flex h-36 w-36 short:h-24 short:w-24 cursor-pointer items-center justify-center rounded-full bg-white shadow-xl ring-4 transition-transform hover:scale-110 active:scale-95 touch-none ${
              picked === em
                ? 'ring-[#16A34A] scale-110'
                : showHint && em === scene.answer
                ? 'ring-[#F59E0B] animate-hint-pulse'
                : 'ring-[#E2D4BC]'
            } ${wrongEm === em ? 'animate-gentle-bounce' : ''}`}
          >
            <EmotionFaceSvg emotion={em} size={compact ? 68 : 108} />
          </button>
        ))}
      </div>
    </div>
  );
};
