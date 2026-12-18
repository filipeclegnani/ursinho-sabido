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

export const KitchenGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.kitchen}
        alt="Cozinha e Piquenique"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/20" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '2.1' && <SpatialToyGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('2.1')} />}
        {minigameId === '2.2' && <FillCupGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('2.2')} />}
        {minigameId === '2.3' && <OddOneOutGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('2.3')} />}
        {minigameId === '2.4' && <MoreOrLessGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('2.4')} />}
      </div>
    </div>
  );
};

// 2.1 Onde está o brinquedo? (dentro/fora, em cima/embaixo)
type SpatialTask = {
  scene: 'box' | 'table';
  targetZone: 'in' | 'out' | 'on' | 'under';
  toy: ObjectKind;
  introVoice: VoiceId;
  okVoice: VoiceId;
};

const SPATIAL_TASKS: SpatialTask[] = [
  { scene: 'box', targetZone: 'in', toy: 'ball', introVoice: 'g21_in_box', okVoice: 'g21_ok_in' },
  { scene: 'box', targetZone: 'out', toy: 'teddy', introVoice: 'g21_out_box', okVoice: 'g21_ok_out' },
  { scene: 'table', targetZone: 'on', toy: 'car', introVoice: 'g21_on_table', okVoice: 'g21_ok_on' },
  { scene: 'table', targetZone: 'under', toy: 'cat', introVoice: 'g21_under_table', okVoice: 'g21_ok_under' },
];

const SpatialToyGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [taskIdx, setTaskIdx] = useState(0);
  const [placed, setPlaced] = useState(false);
  const [wrongBounce, setWrongBounce] = useState(false);

  const shuffledTasks = React.useMemo(() => shuffleArray(SPATIAL_TASKS), []);
  const task = shuffledTasks[taskIdx % shuffledTasks.length];
  const zoneRefs = useRef<Record<'a' | 'b', HTMLElement | null>>({ a: null, b: null });

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: task.introVoice,
    hintVoice: 'g21_hint',
    onNextRound: () => {
      setPlaced(false);
      setTaskIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const { drag, getDragProps } = usePointerDrag<'toy'>({
    onStart: () => {
      soundEngine.playTap();
      resetInactivity();
    },
    onEnd: (_id, cx, cy) => {
      const hit = findHitTarget(cx, cy, zoneRefs.current, 40);
      const expectedKey =
        task.targetZone === 'in' || task.targetZone === 'on' ? 'a' : 'b';
      if (hit === expectedKey) {
        soundEngine.playWoodSnap();
        setPlaced(true);
        onComplete();
        triggerCelebration([task.okVoice]);
      } else if (hit) {
        soundEngine.playGentleBounce();
        setWrongBounce(true);
        setTimeout(() => setWrongBounce(false), 450);
        void soundEngine.speak('g21_hint');
      }
    },
  });

  const isDraggingToy = drag.draggingId === 'toy';

  const renderDraggableToy = (extraClass = '') => (
    <div
      {...getDragProps('toy', celebrating)}
      style={
        isDraggingToy
          ? {
              transform: `translate3d(${drag.dx}px, ${drag.dy - 14}px, 0) scale(1.14)`,
              zIndex: 60,
              transition: 'none',
              willChange: 'transform',
            }
          : undefined
      }
      className={`cursor-grab active:cursor-grabbing select-none touch-none ${
        !isDraggingToy ? 'transition-transform hover:scale-105' : ''
      } ${wrongBounce ? 'animate-gentle-bounce' : ''} ${
        showHint && !isDraggingToy ? 'animate-hint-pulse' : ''
      } ${extraClass}`}
    >
      <IllustratedObject kind={task.toy} size={compact ? 72 : 102} />
    </div>
  );

  return (
    <div className="flex w-full max-w-4xl items-center justify-center gap-10 short:gap-6 rounded-[2.4rem] short:rounded-3xl bg-[#FFFBF2]/92 p-8 short:p-4 shadow-2xl ring-4 ring-[#E2D4BC]">
      <CelebrationOverlay active={celebrating} />

      {task.scene === 'box' ? (
        <div className="flex items-end gap-12 short:gap-6">
          {/* Zone A: Inside Box */}
          <div
            ref={(el) => {
              zoneRefs.current.a = el;
            }}
            className={`relative flex h-56 w-56 short:h-40 short:w-40 flex-col items-center justify-end rounded-3xl p-4 short:p-2 ${
              showHint && task.targetZone === 'in' ? 'animate-hint-pulse ring-4 ring-[#F59E0B] bg-amber-50/70' : ''
            }`}
          >
            {/* Wooden Box */}
            <div className="relative flex h-36 w-48 short:h-28 short:w-36 items-center justify-center rounded-2xl border-4 border-[#92400E] bg-[#D97706] shadow-lg">
              {placed && task.targetZone === 'in' && (
                <div className="-translate-y-4 short:-translate-y-2 animate-pop-in">
                  <IllustratedObject kind={task.toy} size={compact ? 64 : 90} />
                </div>
              )}

              {/* In 'out' mode, the real draggable toy starts tucked INSIDE the box! */}
              {!placed && task.targetZone === 'out' && renderDraggableToy('relative z-20 -translate-y-4 short:-translate-y-2')}

              {/* Front box lip (stays behind toy once lifted) */}
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-16 short:h-12 rounded-b-xl border-t-4 border-[#B45309] bg-[#F59E0B]/90 ${
                  isDraggingToy ? 'z-10' : 'z-30'
                }`}
              />
            </div>
          </div>

          {/* Zone B: Outside Box (Rug) */}
          <div
            ref={(el) => {
              zoneRefs.current.b = el;
            }}
            className={`flex h-44 w-52 short:h-32 short:w-40 items-center justify-center rounded-full border-4 border-dashed border-emerald-400 bg-emerald-50/85 ${
              showHint && task.targetZone === 'out' ? 'animate-hint-pulse ring-4 ring-[#F59E0B]' : ''
            }`}
          >
            {placed && task.targetZone === 'out' && (
              <div className="animate-pop-in">
                <IllustratedObject kind={task.toy} size={compact ? 70 : 96} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="relative flex h-72 w-80 short:h-52 short:w-64 flex-col items-center justify-between">
          {/* Zone A: On top of table */}
          <div
            ref={(el) => {
              zoneRefs.current.a = el;
            }}
            className={`flex h-28 w-64 short:h-20 short:w-52 items-end justify-center rounded-2xl pb-1 ${
              showHint && task.targetZone === 'on' ? 'animate-hint-pulse ring-4 ring-[#F59E0B] bg-amber-50/60' : ''
            }`}
          >
            {placed && task.targetZone === 'on' && (
              <div className="animate-pop-in">
                <IllustratedObject kind={task.toy} size={compact ? 64 : 90} />
              </div>
            )}
          </div>

          {/* Wooden Table */}
          <div className="relative w-72 short:w-56">
            <div className="h-7 short:h-5 w-full rounded-xl border-2 border-[#78350F] bg-[#B45309] shadow-md" />
            <div className="mx-6 flex justify-between">
              <div className="h-32 short:h-22 w-5 short:w-4 rounded-b-lg bg-[#92400E]" />
              <div className="h-32 short:h-22 w-5 short:w-4 rounded-b-lg bg-[#92400E]" />
            </div>

            {/* Zone B: Under table */}
            <div
              ref={(el) => {
                zoneRefs.current.b = el;
              }}
              className={`absolute bottom-1 left-1/2 flex h-28 w-48 short:h-20 short:w-40 -translate-x-1/2 items-center justify-center rounded-2xl ${
                showHint && task.targetZone === 'under' ? 'animate-hint-pulse ring-4 ring-[#F59E0B] bg-amber-50/60' : ''
              }`}
            >
              {placed && task.targetZone === 'under' && (
                <div className="animate-pop-in">
                  <IllustratedObject kind={task.toy} size={compact ? 62 : 88} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Draggable Toy beside scene for 'in', 'on', 'under' (direct toy, no detached card) */}
      {!placed && task.targetZone !== 'out' && (
        <div className="flex h-40 w-40 short:h-28 short:w-28 items-center justify-center rounded-full bg-amber-100/60 ring-2 ring-amber-200/70">
          {renderDraggableToy()}
        </div>
      )}
    </div>
  );
};

// 2.2 Encher o Copo (Cheio e Vazio)
const FillCupGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [modeIdx, setModeIdx] = useState(0);
  const [fillPct, setFillPct] = useState(0);
  const [pouring, setPouring] = useState(false);
  const [wrongSide, setWrongSide] = useState<'full' | 'empty' | null>(null);
  const pourZoneRef = useRef<HTMLDivElement | null>(null);
  const completedFillRef = useRef(false);

  const modeOrder = React.useMemo(
    () => shuffleArray(['fill', 'compare_full', 'compare_empty'] as const),
    []
  );
  const mode: 'fill' | 'compare_full' | 'compare_empty' = modeOrder[modeIdx % modeOrder.length];

  const introVoice: VoiceId =
    mode === 'fill' ? 'g22_fill_intro' : mode === 'compare_full' ? 'g22_compare_full' : 'g22_compare_empty';

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice,
    hintVoice: introVoice,
    onNextRound: () => {
      completedFillRef.current = false;
      setFillPct(0);
      setPouring(false);
      soundEngine.stopPouring();
      setModeIdx((m) => m + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  useEffect(() => {
    if (!pouring || mode !== 'fill' || celebrating) {
      soundEngine.stopPouring();
      return;
    }
    soundEngine.startPouring();
    const id = window.setInterval(() => {
      resetInactivity();
      setFillPct((prev) => Math.min(100, prev + 2.6));
    }, 45);
    return () => {
      window.clearInterval(id);
      soundEngine.stopPouring();
    };
  }, [pouring, mode, celebrating, resetInactivity]);

  useEffect(() => {
    if (mode !== 'fill') return;
    soundEngine.updatePourPitch(fillPct / 100);
    if (fillPct >= 100 && !celebrating && !completedFillRef.current) {
      completedFillRef.current = true;
      setPouring(false);
      soundEngine.stopPouring();
      onComplete();
      triggerCelebration(['g22_fill_done']);
    }
  }, [fillPct, mode, celebrating, onComplete, triggerCelebration]);

  const { drag, getDragProps } = usePointerDrag<'pitcher'>({
    onStart: () => {
      soundEngine.playTap();
      resetInactivity();
    },
    onMove: (_id, cx, cy) => {
      if (celebrating || mode !== 'fill') return;
      const hit = findHitTarget(cx, cy, { pour: pourZoneRef.current }, 44);
      setPouring(hit === 'pour');
    },
    onEnd: () => {
      setPouring(false);
      soundEngine.stopPouring();
    },
  });

  const handleCupChoice = (choice: 'full' | 'empty') => {
    if (celebrating) return;
    resetInactivity();
    const target = mode === 'compare_full' ? 'full' : 'empty';
    if (choice === target) {
      soundEngine.playSplash();
      onComplete();
      triggerCelebration([target === 'full' ? 'g22_ok_full' : 'g22_ok_empty']);
    } else {
      soundEngine.playGentleBounce();
      setWrongSide(choice);
      setTimeout(() => setWrongSide(null), 450);
      void soundEngine.speak(target === 'full' ? 'g22_wrong_full' : 'g22_wrong_empty');
    }
  };

  const fullOnLeft = React.useMemo(() => Math.random() < 0.5, [modeIdx]);
  const isDraggingPitcher = drag.draggingId === 'pitcher';

  return (
    <div className="flex w-full max-w-4xl items-center justify-center rounded-[2.4rem] short:rounded-3xl bg-[#FFFBF2]/92 p-8 short:p-4 shadow-2xl ring-4 ring-[#E2D4BC]">
      <CelebrationOverlay active={celebrating} />

      {mode === 'fill' ? (
        <div className="flex h-80 short:h-56 w-full items-end justify-center gap-20 short:gap-12 pb-4 short:pb-1">
          {/* Draggable Pitcher */}
          <div
            {...getDragProps('pitcher', celebrating || fillPct >= 100)}
            style={
              isDraggingPitcher
                ? {
                    transform: `translate3d(${drag.dx}px, ${drag.dy - 14}px, 0) scale(1.06)`,
                    zIndex: 50,
                    transition: 'none',
                    willChange: 'transform',
                  }
                : undefined
            }
            className={`cursor-grab active:cursor-grabbing select-none touch-none ${
              !isDraggingPitcher ? 'transition-transform duration-200 hover:scale-105' : ''
            } ${showHint && !isDraggingPitcher ? 'animate-hint-pulse' : ''}`}
          >
            <svg
              width={compact ? 108 : 160}
              height={compact ? 115 : 170}
              viewBox="0 0 160 170"
              className={`drop-shadow-xl transition-transform duration-150 ${
                pouring ? 'rotate-[32deg]' : ''
              }`}
            >
              <path d="M35 34 Q12 42 15 80 Q18 112 40 110" fill="none" stroke="#0284C7" strokeWidth="10" strokeLinecap="round" />
              <path d="M40 28 L124 28 L114 148 Q78 156 50 148 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="5" />
              <path d="M45 55 L119 55 L112 144 Q78 152 52 144 Z" fill="#38BDF8" opacity="0.85" />
              <path d="M124 28 L142 36 L120 48 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="4" />
            </svg>
          </div>

          {/* Glass + Generous Pour Zone Above It */}
          <div ref={pourZoneRef} className="relative flex flex-col items-center">
            <div
              className={`mb-2 short:mb-1 flex h-28 w-44 short:h-16 short:w-32 items-center justify-center rounded-full border-4 border-dashed transition-colors ${
                pouring
                  ? 'border-sky-400/80 bg-sky-100/40'
                  : showHint
                  ? 'border-[#F59E0B] bg-amber-100/40 animate-hint-pulse'
                  : 'border-sky-300/45 bg-sky-50/20'
              }`}
            >
              {pouring && (
                <div className="h-28 short:h-16 w-4 translate-y-6 short:translate-y-4 rounded-full bg-gradient-to-b from-sky-300 to-sky-500 animate-pulse" />
              )}
            </div>
            <GlassSvg fillPct={fillPct} size={compact ? 110 : 170} />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-14 short:gap-8">
          {(fullOnLeft ? (['full', 'empty'] as const) : (['empty', 'full'] as const)).map((kind) => {
            const isTarget = (mode === 'compare_full' && kind === 'full') || (mode === 'compare_empty' && kind === 'empty');
            return (
              <button
                key={kind}
                type="button"
                aria-label={kind === 'full' ? 'Copo cheio' : 'Copo vazio'}
                onClick={() => handleCupChoice(kind)}
                className={`flex h-64 w-56 short:h-48 short:w-44 cursor-pointer items-center justify-center rounded-[2rem] short:rounded-3xl bg-white p-6 short:p-3 shadow-xl ring-4 transition-transform hover:scale-105 active:scale-95 touch-none ${
                  showHint && isTarget ? 'ring-[#F59E0B] animate-hint-pulse' : 'ring-[#E2D4BC]'
                } ${wrongSide === kind ? 'animate-gentle-bounce' : ''}`}
              >
                <GlassSvg fillPct={kind === 'full' ? 88 : 0} size={compact ? 112 : 160} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const GlassSvg: React.FC<{ fillPct: number; size?: number }> = ({ fillPct, size = 160 }) => {
  const waterTop = 148 - (fillPct / 100) * 108;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 140 165" className="drop-shadow-lg">
      <defs>
        <clipPath id={`glassClip-${Math.round(fillPct)}`}>
          <polygon points="24,20 116,20 102,150 38,150" />
        </clipPath>
      </defs>
      <polygon points="24,20 116,20 102,150 38,150" fill="#F0F9FF" stroke="#0284C7" strokeWidth="5" strokeLinejoin="round" />
      {fillPct > 0 && (
        <g clipPath={`url(#glassClip-${Math.round(fillPct)})`}>
          <rect x="20" y={waterTop} width="100" height={160 - waterTop} fill="#38BDF8" />
          <ellipse cx="70" cy={waterTop} rx="45" ry="6" fill="#7DD3FC" />
        </g>
      )}
      <line x1="34" y1="34" x2="42" y2="136" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
};

// 2.3 Par Igual / Quem é diferente?
const MATCH_ROUNDS: Array<{
  mode: 'diff' | 'same';
  items: [ObjectKind, ObjectKind, ObjectKind];
  diffIndex: number;
}> = [
  { mode: 'diff', items: ['apple', 'apple', 'banana'], diffIndex: 2 },
  { mode: 'same', items: ['cat', 'dog', 'cat'], diffIndex: 1 },
  { mode: 'diff', items: ['duck', 'ball', 'duck'], diffIndex: 1 },
  { mode: 'same', items: ['strawberry', 'apple', 'strawberry'], diffIndex: 1 },
];

const OddOneOutGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);

  const shuffledRounds = React.useMemo(() => shuffleArray(MATCH_ROUNDS), []);
  const task = React.useMemo(() => {
    const base = shuffledRounds[idx % shuffledRounds.length];
    const order = shuffleArray([0, 1, 2]);
    return {
      mode: base.mode,
      items: [base.items[order[0]], base.items[order[1]], base.items[order[2]]] as [
        ObjectKind,
        ObjectKind,
        ObjectKind,
      ],
      diffIndex: order.indexOf(base.diffIndex),
    };
  }, [shuffledRounds, idx]);
  const introVoice: VoiceId = task.mode === 'diff' ? 'g23_diff_intro' : 'g23_same_intro';

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice,
    hintVoice: introVoice,
    onNextRound: () => {
      setSelected([]);
      setIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const handleTap = (i: number) => {
    if (celebrating || selected.includes(i)) return;
    resetInactivity();

    if (task.mode === 'diff') {
      if (i === task.diffIndex) {
        soundEngine.playWoodSnap();
        setSelected([i]);
        onComplete();
        triggerCelebration(['g23_ok_diff']);
      } else {
        soundEngine.playGentleBounce();
        setWrongIdx(i);
        setTimeout(() => setWrongIdx(null), 450);
        void soundEngine.speak('g23_wrong_diff');
      }
    } else {
      if (i !== task.diffIndex) {
        soundEngine.playWoodSnap();
        const next = [...selected, i];
        setSelected(next);
        if (next.length === 2) {
          onComplete();
          triggerCelebration(['g23_ok_same_done']);
        } else {
          void soundEngine.speak('g23_ok_same_one');
        }
      } else {
        soundEngine.playGentleBounce();
        setWrongIdx(i);
        setTimeout(() => setWrongIdx(null), 450);
        void soundEngine.speak('g23_wrong_same');
      }
    }
  };

  return (
    <div className="flex items-center justify-center gap-8 sm:gap-12 short:gap-4">
      <CelebrationOverlay active={celebrating} />
      {task.items.map((kind, i) => {
        const isSelected = selected.includes(i);
        const isTarget =
          (task.mode === 'diff' && i === task.diffIndex) ||
          (task.mode === 'same' && i !== task.diffIndex && !isSelected);

        return (
          <button
            key={i}
            type="button"
            onClick={() => handleTap(i)}
            className={`flex h-56 w-56 sm:h-64 sm:w-64 short:h-44 short:w-44 cursor-pointer items-center justify-center rounded-[2.2rem] short:rounded-3xl bg-[#FFFBF2]/95 shadow-2xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
              isSelected
                ? 'ring-[#16A34A] bg-emerald-50 scale-105'
                : showHint && isTarget
                ? 'ring-[#F59E0B] animate-hint-pulse'
                : 'ring-[#E2D4BC]'
            } ${wrongIdx === i ? 'animate-gentle-bounce' : ''}`}
          >
            <IllustratedObject kind={kind} size={compact ? 102 : 135} />
          </button>
        );
      })}
    </div>
  );
};

// 2.4 Mais ou Menos (com contagem destacada em sequência)
const MORE_LESS_ROUNDS: Array<{
  ask: 'more' | 'less';
  kind: ObjectKind;
  leftCount: number;
  rightCount: number;
}> = [
  { ask: 'more', kind: 'cookie', leftCount: 5, rightCount: 1 },
  { ask: 'less', kind: 'strawberry', leftCount: 5, rightCount: 1 },
  { ask: 'more', kind: 'cookie', leftCount: 2, rightCount: 5 },
  { ask: 'less', kind: 'strawberry', leftCount: 1, rightCount: 4 },
];

const MoreOrLessGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [idx, setIdx] = useState(0);
  const [countedIdx, setCountedIdx] = useState<number>(-1);
  const [chosenSide, setChosenSide] = useState<'left' | 'right' | null>(null);
  const [wrongSide, setWrongSide] = useState<'left' | 'right' | null>(null);

  const shuffledMoreLess = React.useMemo(() => shuffleArray(MORE_LESS_ROUNDS), []);
  const task = React.useMemo(() => {
    const base = shuffledMoreLess[idx % shuffledMoreLess.length];
    const flip = Math.random() < 0.5;
    return flip
      ? { ...base, leftCount: base.rightCount, rightCount: base.leftCount }
      : base;
  }, [shuffledMoreLess, idx]);
  const introVoice: VoiceId = task.ask === 'more' ? 'g24_ask_more' : 'g24_ask_less';

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice,
    hintVoice: introVoice,
    autoAdvanceMs: 3600,
    onNextRound: () => {
      setChosenSide(null);
      setCountedIdx(-1);
      setIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const correctSide: 'left' | 'right' =
    task.ask === 'more'
      ? task.leftCount > task.rightCount
        ? 'left'
        : 'right'
      : task.leftCount < task.rightCount
      ? 'left'
      : 'right';

  const handlePlateTap = (side: 'left' | 'right') => {
    if (celebrating || chosenSide) return;
    resetInactivity();

    if (side === correctSide) {
      setChosenSide(side);
      const count = side === 'left' ? task.leftCount : task.rightCount;
      const numVoices: VoiceId[] = ['num_1', 'num_2', 'num_3', 'num_4', 'num_5'];
      const seq: VoiceId[] = [];
      for (let i = 0; i < count; i++) {
        seq.push(numVoices[i]);
        setTimeout(() => {
          setCountedIdx(i);
          soundEngine.playTap();
        }, i * 520);
      }
      seq.push(task.ask === 'more' ? 'g24_ok_more' : 'g24_ok_less');
      onComplete();
      triggerCelebration(seq);
    } else {
      soundEngine.playGentleBounce();
      setWrongSide(side);
      setTimeout(() => setWrongSide(null), 450);
      void soundEngine.speak(task.ask === 'more' ? 'g24_wrong_more' : 'g24_wrong_less');
    }
  };

  const renderPlate = (side: 'left' | 'right', count: number) => {
    const isCorrect = side === correctSide;
    const isChosen = chosenSide === side;
    return (
      <button
        key={side}
        type="button"
        onClick={() => handlePlateTap(side)}
        className={`relative flex h-72 w-80 sm:w-96 short:h-52 short:w-64 cursor-pointer flex-wrap items-center justify-center gap-3 short:gap-1.5 rounded-full bg-white p-8 short:p-4 shadow-2xl ring-8 short:ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
          isChosen
            ? 'ring-[#16A34A] bg-emerald-50'
            : showHint && isCorrect
            ? 'ring-[#F59E0B] animate-hint-pulse'
            : 'ring-[#E2D4BC]'
        } ${wrongSide === side ? 'animate-gentle-bounce' : ''}`}
      >
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className={`transition-transform duration-200 ${
              isChosen && i <= countedIdx ? 'scale-125 drop-shadow-md' : ''
            }`}
          >
            <IllustratedObject
              kind={task.kind}
              size={compact ? (count > 3 ? 42 : 56) : count > 3 ? 64 : 84}
            />
          </div>
        ))}
      </button>
    );
  };

  return (
    <div className="flex items-center justify-center gap-10 sm:gap-14 short:gap-6">
      <CelebrationOverlay active={celebrating} />
      {renderPlate('left', task.leftCount)}
      {renderPlate('right', task.rightCount)}
    </div>
  );
};
