import React, { useEffect, useRef, useState } from 'react';
import { BACKDROPS, type MinigameId } from '../../types/game';
import { soundEngine } from '../../audio/soundEngine';
import type { VoiceId } from '../../audio/voiceManifest';
import { useMinigameLoop } from '../../hooks/useMinigameLoop';
import { findHitTarget, usePointerDrag } from '../../hooks/usePointerDrag';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { IllustratedObject, type ObjectKind } from '../IllustratedObjects';
import { derangeArray, shuffleArray } from '../../utils/random';
import { useCompactHeight } from '../../hooks/useCompactHeight';

interface GameProps {
  minigameId: MinigameId;
  repeatTrigger: number;
  onComplete: (id: MinigameId) => void;
}

export const ToyboxGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.treehouse}
        alt="Baú de Brinquedos"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover hue-rotate-15"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/30" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '3.1' && <SortingBasketsGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('3.1')} />}
        {minigameId === '3.2' && <RingTowerGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('3.2')} />}
      </div>
    </div>
  );
};

// 3.1 Guardar cada coisa no seu lugar
interface SortItem {
  id: string;
  kind: ObjectKind;
  bucket: 'left' | 'right';
  colorOverride?: string;
}

const SORT_ROUNDS: Array<{
  mode: 'category' | 'color';
  introVoice: VoiceId;
  items: SortItem[];
}> = [
  {
    mode: 'category',
    introVoice: 'g31_intro_cat',
    items: [
      { id: 'i1', kind: 'apple', bucket: 'left' },
      { id: 'i2', kind: 'ball', bucket: 'right' },
      { id: 'i3', kind: 'banana', bucket: 'left' },
      { id: 'i4', kind: 'car', bucket: 'right' },
      { id: 'i5', kind: 'strawberry', bucket: 'left' },
      { id: 'i6', kind: 'teddy', bucket: 'right' },
    ],
  },
  {
    mode: 'color',
    introVoice: 'g31_intro_color',
    items: [
      { id: 'c1', kind: 'ball', bucket: 'left', colorOverride: '#3B82F6' },
      { id: 'c2', kind: 'car', bucket: 'right', colorOverride: '#EF4444' },
      { id: 'c3', kind: 'duck', bucket: 'left', colorOverride: '#3B82F6' },
      { id: 'c4', kind: 'apple', bucket: 'right', colorOverride: '#EF4444' },
    ],
  },
];

const SortingBasketsGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [roundIdx, setRoundIdx] = useState(() => Math.floor(Math.random() * SORT_ROUNDS.length));
  const [sortedIds, setSortedIds] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const basketRefs = useRef<Record<'left' | 'right', HTMLElement | null>>({ left: null, right: null });

  const swapSides = React.useMemo(() => Math.random() < 0.5, [roundIdx]);
  const roundData = React.useMemo(() => {
    const base = SORT_ROUNDS[roundIdx % SORT_ROUNDS.length];
    const mappedItems = base.items.map((item) => ({
      ...item,
      bucket: (swapSides ? (item.bucket === 'left' ? 'right' : 'left') : item.bucket) as 'left' | 'right',
    }));
    return {
      ...base,
      items: shuffleArray(mappedItems),
    };
  }, [roundIdx, swapSides]);

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: roundData.introVoice,
    hintVoice: roundData.introVoice,
    onNextRound: () => {
      setSortedIds([]);
      setRoundIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const { drag, getDragProps } = usePointerDrag<string>({
    onStart: () => {
      soundEngine.playTap();
      resetInactivity();
    },
    onEnd: (itemId, cx, cy) => {
      const hit = findHitTarget(cx, cy, basketRefs.current, 34);
      const item = roundData.items.find((x) => x.id === itemId);
      if (!item || !hit) return;

      if (hit === item.bucket) {
        soundEngine.playWoodSnap();
        const next = [...sortedIds, itemId];
        setSortedIds(next);
        resetInactivity();
        if (next.length === roundData.items.length) {
          onComplete();
          triggerCelebration(['praise_3']);
        } else {
          void soundEngine.speak('g31_item_ok');
        }
      } else {
        soundEngine.playGentleBounce();
        setWrongId(itemId);
        setTimeout(() => setWrongId(null), 450);
        if (roundData.mode === 'category') {
          const isFruit = swapSides ? item.bucket === 'right' : item.bucket === 'left';
          void soundEngine.speak(isFruit ? 'g31_wrong_fruit' : 'g31_wrong_toy');
        } else {
          void soundEngine.speak('g31_wrong_color');
        }
      }
    },
  });

  const nextItem = roundData.items.find((x) => !sortedIds.includes(x.id));

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-8 short:gap-3">
      <CelebrationOverlay active={celebrating} />

      {/* Two Large Baskets */}
      <div className="flex w-full items-center justify-center gap-12 sm:gap-20 short:gap-8">
        {(['left', 'right'] as const).map((side) => {
          const isLeft = side === 'left';
          const isFruitOrBlue = swapSides ? !isLeft : isLeft;
          const bgClass =
            roundData.mode === 'color'
              ? isFruitOrBlue
                ? 'bg-sky-100 ring-sky-500'
                : 'bg-rose-100 ring-rose-500'
              : isFruitOrBlue
              ? 'bg-amber-100 ring-amber-600'
              : 'bg-violet-100 ring-violet-500';
          const shouldPulse = showHint && nextItem?.bucket === side;
          const itemsInBasket = roundData.items.filter((x) => x.bucket === side && sortedIds.includes(x.id));

          return (
            <div
              key={side}
              ref={(el) => {
                basketRefs.current[side] = el;
              }}
              className={`relative flex h-56 w-64 short:h-36 short:w-48 flex-col items-center justify-end rounded-[2rem] short:rounded-3xl p-4 short:p-2.5 shadow-2xl ring-4 transition-transform ${bgClass} ${
                shouldPulse ? 'animate-hint-pulse' : ''
              }`}
            >
              {/* Sorted items peeking inside */}
              <div className="mb-2 short:mb-1 flex flex-wrap items-center justify-center gap-1">
                {itemsInBasket.map((item) => (
                  <div key={item.id} className="animate-pop-in">
                    <IllustratedObject kind={item.kind} size={compact ? 28 : 44} colorOverride={item.colorOverride} />
                  </div>
                ))}
              </div>
              {/* Emblem badge on basket front */}
              <div className="flex h-20 short:h-12 w-full items-center justify-center rounded-2xl short:rounded-xl bg-white/85 shadow-inner ring-2 ring-black/5">
                {roundData.mode === 'category' ? (
                  <IllustratedObject kind={isFruitOrBlue ? 'apple' : 'ball'} size={compact ? 36 : 58} />
                ) : (
                  <div
                    className="h-12 w-12 short:h-8 short:w-8 rounded-full shadow"
                    style={{ backgroundColor: isFruitOrBlue ? '#3B82F6' : '#EF4444' }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Items to Sort */}
      <div className="flex min-h-[120px] short:min-h-[76px] flex-wrap items-center justify-center gap-5 short:gap-3 rounded-3xl short:rounded-2xl bg-[#FFFBF2]/92 px-8 py-4 short:px-4 short:py-2 shadow-xl ring-4 ring-[#E2D4BC]">
        {roundData.items.map((item) => {
          if (sortedIds.includes(item.id)) {
            return <div key={item.id} className="h-[82px] w-[82px] short:h-[54px] short:w-[54px] opacity-0 pointer-events-none" />;
          }
          const isDragging = drag.draggingId === item.id;
          const shouldPulse = showHint && nextItem?.id === item.id && !isDragging;
          return (
            <div
              key={item.id}
              {...getDragProps(item.id, celebrating)}
              style={
                isDragging
                  ? {
                      transform: `translate3d(${drag.dx}px, ${drag.dy - 14}px, 0) scale(1.14)`,
                      zIndex: 50,
                      transition: 'none',
                      willChange: 'transform',
                    }
                  : undefined
              }
              className={`cursor-grab active:cursor-grabbing touch-none ${
                !isDragging ? 'transition-transform hover:scale-110' : ''
              } ${wrongId === item.id ? 'animate-gentle-bounce' : ''} ${shouldPulse ? 'animate-hint-pulse' : ''}`}
            >
              <IllustratedObject kind={item.kind} size={compact ? 54 : 82} colorOverride={item.colorOverride} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 3.2 Torre de Argolas (Seriação por tamanho)
interface RingDef {
  id: string;
  rank: number; // 0 = largest
  width: number;
  color: string;
  border: string;
}

const ALL_RINGS: RingDef[] = [
  { id: 'r0', rank: 0, width: 210, color: '#EF4444', border: '#991B1B' },
  { id: 'r1', rank: 1, width: 174, color: '#F97316', border: '#9A3412' },
  { id: 'r2', rank: 2, width: 140, color: '#FACC15', border: '#A16207' },
  { id: 'r3', rank: 3, width: 108, color: '#22C55E', border: '#14532D' },
  { id: 'r4', rank: 4, width: 78, color: '#3B82F6', border: '#1E3A8A' },
];

const RingTowerGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [placedRanks, setPlacedRanks] = useState<number[]>([]);
  const [highlightLargest, setHighlightLargest] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const pegRef = useRef<HTMLDivElement | null>(null);

  const { round, showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } =
    useMinigameLoop({
      introVoice: 'g32_intro',
      hintVoice: 'g32_ok_step',
      onNextRound: () => {
        setPlacedRanks([]);
        setHighlightLargest(false);
      },
    });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const count = round === 1 ? 4 : 5;
  const activeRings = ALL_RINGS.slice(0, count);
  const nextRank = placedRanks.length;

  const { drag, getDragProps } = usePointerDrag<string>({
    onStart: () => {
      soundEngine.playTap();
      resetInactivity();
    },
    onEnd: (ringId, cx, cy) => {
      const hit = findHitTarget(cx, cy, { peg: pegRef.current }, 44);
      if (!hit) return;
      const ring = activeRings.find((r) => r.id === ringId);
      if (!ring) return;

      if (ring.rank === nextRank) {
        soundEngine.playWoodSnap();
        setHighlightLargest(false);
        const next = [...placedRanks, ring.rank];
        setPlacedRanks(next);
        resetInactivity();
        if (next.length === activeRings.length) {
          onComplete();
          triggerCelebration(['g32_done']);
        } else {
          void soundEngine.speak('g32_ok_step');
        }
      } else {
        soundEngine.playGentleBounce();
        setWrongId(ringId);
        setHighlightLargest(true);
        setTimeout(() => setWrongId(null), 450);
        void soundEngine.speak('g32_wrong');
      }
    },
  });

  // Scatter rings on the right in a fresh random order each round
  const trayOrder = React.useMemo(() => derangeArray(activeRings), [count, round]);

  const ringW = (w: number) => (compact ? Math.round(w * 0.76) : w);
  const ringH = compact ? 26 : 36;

  return (
    <div className="flex w-full max-w-4xl items-center justify-around gap-8 short:gap-6 rounded-[2.4rem] short:rounded-3xl bg-[#FFFBF2]/92 p-8 short:p-4 shadow-2xl ring-4 ring-[#E2D4BC]">
      <CelebrationOverlay active={celebrating} />

      {/* Wooden Peg */}
      <div
        ref={pegRef}
        className="relative flex h-80 w-64 short:h-56 short:w-48 flex-col items-center justify-end pb-4 short:pb-2"
      >
        {/* Vertical wooden rod */}
        <div className="absolute bottom-8 short:bottom-6 h-64 short:h-44 w-8 short:w-6 rounded-t-full bg-[#B45309] border-2 border-[#78350F] shadow-inner" />

        {/* Stacked rings from bottom up */}
        <div className="relative z-10 flex flex-col-reverse items-center gap-1 short:gap-0.5 mb-1">
          {placedRanks.map((rk) => {
            const r = activeRings.find((x) => x.rank === rk)!;
            return (
              <div
                key={r.id}
                style={{
                  width: ringW(r.width),
                  height: ringH,
                  backgroundColor: r.color,
                  borderColor: r.border,
                }}
                className="animate-pop-in rounded-full border-4 shadow-md"
              />
            );
          })}
        </div>

        {/* Wooden Base */}
        <div className="relative z-10 h-8 w-60 short:h-6 short:w-48 rounded-2xl bg-[#92400E] border-2 border-[#451A03] shadow-lg" />
      </div>

      {/* Loose Rings */}
      <div className="flex flex-col items-center justify-center gap-5 short:gap-2.5 min-w-[240px] short:min-w-[180px]">
        {trayOrder.map((r) => {
          const rw = ringW(r.width);
          const rh = compact ? 26 : 38;
          if (placedRanks.includes(r.rank)) {
            return (
              <div
                key={r.id}
                style={{ width: rw, height: rh }}
                className="opacity-0 pointer-events-none"
              />
            );
          }
          const isDragging = drag.draggingId === r.id;
          const isNext = r.rank === nextRank;
          return (
            <div
              key={r.id}
              {...getDragProps(r.id, celebrating)}
              style={{
                width: rw,
                height: rh,
                backgroundColor: r.color,
                borderColor: r.border,
                ...(isDragging
                  ? {
                      transform: `translate3d(${drag.dx}px, ${drag.dy - 12}px, 0) scale(1.08)`,
                      zIndex: 50,
                      transition: 'none',
                      willChange: 'transform',
                    }
                  : {}),
              }}
              className={`cursor-grab active:cursor-grabbing rounded-full border-4 shadow-lg touch-none ${
                !isDragging ? 'transition-transform hover:scale-105' : ''
              } ${wrongId === r.id ? 'animate-gentle-bounce' : ''} ${
                (showHint || highlightLargest) && isNext && !isDragging ? 'animate-hint-pulse ring-4 ring-[#F59E0B]' : ''
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
