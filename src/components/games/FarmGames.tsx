import React, { useEffect, useRef, useState } from 'react';
import { BACKDROPS, type MinigameId } from '../../types/game';
import { soundEngine } from '../../audio/soundEngine';
import type { VoiceId } from '../../audio/voiceManifest';
import { useMinigameLoop } from '../../hooks/useMinigameLoop';
import { findHitTarget, usePointerDrag } from '../../hooks/usePointerDrag';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { IllustratedObject, type ObjectKind } from '../IllustratedObjects';
import { shuffleArray } from '../../utils/random';
import { useCompactHeight } from '../../hooks/useCompactHeight';

interface GameProps {
  minigameId: MinigameId;
  repeatTrigger: number;
  onComplete: (id: MinigameId) => void;
}

export const FarmGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.farm}
        alt="A Horta e Fazenda"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-sky-100/15" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '4.1' && <SnackCountGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('4.1')} />}
        {minigameId === '4.2' && <SoapBubblesGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('4.2')} />}
      </div>
    </div>
  );
};

// 4.1 Hora do Lanche (Contagem um a um — 1 a 5)
const SNACK_ROUNDS: Array<{
  animal: ObjectKind;
  food: ObjectKind;
  target: number;
  introVoice: VoiceId;
}> = [
  { animal: 'monkey', food: 'banana', target: 3, introVoice: 'g41_monkey_3' },
  { animal: 'rabbit', food: 'carrot', target: 4, introVoice: 'g41_rabbit_4' },
  { animal: 'dog', food: 'cookie', target: 5, introVoice: 'g41_dog_5' },
  { animal: 'monkey', food: 'banana', target: 2, introVoice: 'g41_monkey_2' },
  { animal: 'rabbit', food: 'carrot', target: 1, introVoice: 'g41_rabbit_1' },
];

const NUM_VOICES: VoiceId[] = ['num_1', 'num_2', 'num_3', 'num_4', 'num_5'];

const SnackCountGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [idx, setIdx] = useState(0);
  const [takenSlots, setTakenSlots] = useState<number[]>([]);
  const [eating, setEating] = useState(false);
  const plateRef = useRef<HTMLDivElement | null>(null);

  const shuffledTasks = React.useMemo(() => shuffleArray(SNACK_ROUNDS), []);
  const task = shuffledTasks[idx % shuffledTasks.length];
  const plateCount = takenSlots.length;

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: task.introVoice,
    hintVoice: 'g41_hint',
    autoAdvanceMs: 3000,
    onNextRound: () => {
      setTakenSlots([]);
      setEating(false);
      setIdx((i) => i + 1);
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
    onEnd: (slotId, cx, cy) => {
      if (eating || celebrating) return;
      const slotIdx = Number(slotId.replace('slot-', ''));
      if (takenSlots.includes(slotIdx)) return;

      const hit = findHitTarget(cx, cy, { plate: plateRef.current }, 42);
      if (hit === 'plate' && takenSlots.length < task.target) {
        soundEngine.playWoodSnap();
        const nextTaken = [...takenSlots, slotIdx];
        const nextCount = nextTaken.length;
        setTakenSlots(nextTaken);
        resetInactivity();

        if (nextCount >= task.target) {
          setEating(true);
          onComplete();
          triggerCelebration([NUM_VOICES[nextCount - 1], 'g41_eat_thanks']);
        } else {
          void soundEngine.speak(NUM_VOICES[nextCount - 1]);
        }
      }
    },
  });

  const totalSlots = Math.max(task.target, 5);
  const firstAvailableSlot = Array.from({ length: totalSlots }, (_, i) => i).find(
    (s) => !takenSlots.includes(s)
  );

  return (
    <div className="flex w-full max-w-4xl items-center justify-around gap-8 short:gap-5 rounded-[2.4rem] short:rounded-3xl bg-[#FFFBF2]/92 p-8 short:p-4 shadow-2xl ring-4 ring-[#E2D4BC]">
      <CelebrationOverlay active={celebrating} />

      {/* Hungry Animal + Plate */}
      <div className="flex flex-col items-center gap-4 short:gap-2">
        <div className={`transition-transform ${eating ? 'animate-bounce scale-110' : ''}`}>
          <IllustratedObject kind={task.animal} size={compact ? 98 : 156} />
        </div>

        {/* Plate */}
        <div
          ref={plateRef}
          className={`relative flex h-44 w-72 short:h-28 short:w-56 flex-wrap items-center justify-center gap-2 short:gap-1 rounded-full bg-white p-5 short:p-3 shadow-xl ring-8 short:ring-4 transition-all ${
            showHint && !eating ? 'ring-[#F59E0B] animate-hint-pulse' : 'ring-amber-200'
          }`}
        >
          {takenSlots.map((slotKey) => (
            <div key={slotKey} className="animate-pop-in">
              <IllustratedObject kind={task.food} size={compact ? 36 : 56} />
            </div>
          ))}
          {plateCount > 0 && (
            <div className="font-display absolute -right-3 -top-3 short:-right-2 short:-top-2 flex h-14 w-14 short:h-9 short:w-9 items-center justify-center rounded-full bg-[#F59E0B] text-3xl short:text-xl font-bold text-white shadow-lg ring-4 short:ring-2 ring-white tabular-nums">
              {plateCount}
            </div>
          )}
        </div>
      </div>

      {/* Static-Slot Food Basket */}
      <div className="flex flex-col items-center gap-3">
        <div className="grid w-72 short:w-56 grid-cols-3 place-items-center gap-3 short:gap-2 rounded-[2rem] short:rounded-2xl border-4 border-[#B45309] bg-[#FDE68A] p-5 short:p-3 shadow-xl">
          {Array.from({ length: totalSlots }, (_, slotIdx) => {
            const isTaken = takenSlots.includes(slotIdx);
            const dragId = `slot-${slotIdx}`;
            const isDragging = drag.draggingId === dragId;
            const shouldPulse = showHint && slotIdx === firstAvailableSlot && !isDragging && !eating;

            if (isTaken) {
              return <div key={dragId} className="h-[68px] w-[68px] short:h-[48px] short:w-[48px] pointer-events-none" />;
            }

            return (
              <div
                key={dragId}
                {...getDragProps(dragId, celebrating || eating)}
                style={
                  isDragging
                    ? {
                        transform: `translate3d(${drag.dx}px, ${drag.dy - 14}px, 0) scale(1.15)`,
                        zIndex: 50,
                        transition: 'none',
                        willChange: 'transform',
                      }
                    : undefined
                }
                className={`flex h-[68px] w-[68px] short:h-[48px] short:w-[48px] cursor-grab active:cursor-grabbing items-center justify-center touch-none ${
                  !isDragging ? 'transition-transform hover:scale-110' : ''
                } ${shouldPulse ? 'animate-hint-pulse' : ''}`}
              >
                <IllustratedObject kind={task.food} size={compact ? 48 : 68} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 4.2 Estourar Bolhas de Sabão (1 a 5)
const DONE_VOICES: VoiceId[] = ['g42_done_1', 'g42_done_2', 'g42_done_3', 'g42_done_4', 'g42_done_5'];

const SoapBubblesGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [roundIdx, setRoundIdx] = useState(0);
  const [poppedIndices, setPoppedIndices] = useState<number[]>([]);
  const [total, setTotal] = useState(() => Math.floor(Math.random() * 4) + 2);

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: 'g42_intro',
    hintVoice: 'g42_intro',
    autoAdvanceMs: 2600,
    onNextRound: () => {
      setPoppedIndices([]);
      setTotal((prev) => {
        const candidates = [2, 3, 4, 5].filter((n) => n !== prev);
        return candidates[Math.floor(Math.random() * candidates.length)];
      });
      setRoundIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const bubbles = React.useMemo(() => {
    const laneLefts = shuffleArray([18, 34, 50, 66, 80]);
    const laneTops = shuffleArray([26, 38, 52, 66, 44]);
    return Array.from({ length: total }, (_, i) => ({
      id: i,
      left: laneLefts[i] + (Math.random() * 6 - 3),
      top: laneTops[i] + (Math.random() * 8 - 4),
      size: (compact ? 72 : 108) + Math.floor(Math.random() * (compact ? 18 : 26)),
      delay: `${(Math.random() * 1.4).toFixed(2)}s`,
    }));
  }, [total, roundIdx, compact]);

  const handlePop = (idxBubble: number) => {
    if (celebrating || poppedIndices.includes(idxBubble)) return;
    resetInactivity();
    const nextPopped = [...poppedIndices, idxBubble];
    setPoppedIndices(nextPopped);
    const countSoFar = nextPopped.length;
    soundEngine.playBubblePop(countSoFar - 1);

    if (countSoFar >= total) {
      onComplete();
      triggerCelebration([NUM_VOICES[countSoFar - 1], DONE_VOICES[total - 1]]);
    } else {
      void soundEngine.speak(NUM_VOICES[countSoFar - 1]);
    }
  };

  return (
    <div className="relative h-full w-full max-w-5xl overflow-hidden rounded-[2.5rem] short:rounded-3xl bg-gradient-to-b from-sky-300/75 via-sky-200/65 to-emerald-100/50 shadow-2xl ring-4 ring-white/80">
      <CelebrationOverlay active={celebrating} />

      {/* Counter visual indicator */}
      {poppedIndices.length > 0 && (
        <div className="font-display absolute left-6 top-6 short:left-3 short:top-3 flex h-16 w-16 short:h-11 short:w-11 items-center justify-center rounded-full bg-[#FFFBF2] text-4xl short:text-2xl font-bold text-[#0284C7] shadow-lg ring-4 ring-sky-200 animate-pop-in tabular-nums">
          {poppedIndices.length}
        </div>
      )}

      {bubbles.map((b) => {
        const isPopped = poppedIndices.includes(b.id);
        const firstUnpopped = bubbles.find((x) => !poppedIndices.includes(x.id))?.id;
        if (isPopped) return null;

        return (
          <button
            key={b.id}
            type="button"
            aria-label="Estourar bolha"
            onPointerDown={() => handlePop(b.id)}
            style={{
              left: `${Math.min(82, b.left)}%`,
              top: `${b.top}%`,
              width: b.size,
              height: b.size,
              animationDelay: b.delay,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer animate-float-slow transition-transform active:scale-125 touch-none ${
              showHint && b.id === firstUnpopped ? 'animate-hint-pulse' : ''
            }`}
          >
            <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-lg">
              <defs>
                <radialGradient id={`bub-${b.id}`} cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.55" />
                  <stop offset="85%" stopColor="#38BDF8" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.9" />
                </radialGradient>
              </defs>
              <circle cx="60" cy="60" r="54" fill={`url(#bub-${b.id})`} stroke="#FFFFFF" strokeWidth="3" />
              <ellipse cx="40" cy="36" rx="14" ry="8" transform="rotate(-30 40 36)" fill="#FFFFFF" opacity="0.85" />
              <circle cx="78" cy="84" r="5" fill="#FFFFFF" opacity="0.6" />
            </svg>
          </button>
        );
      })}
    </div>
  );
};
