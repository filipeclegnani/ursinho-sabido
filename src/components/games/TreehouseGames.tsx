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

export const TreehouseGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.treehouse}
        alt="Casa da Árvore"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/20" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '1.1' && <ShapeSorterGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('1.1')} />}
        {minigameId === '1.2' && <MagicPaintGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('1.2')} />}
        {minigameId === '1.3' && <BigOrSmallGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('1.3')} />}
      </div>
    </div>
  );
};

// 1.1 Encaixe Geométrico
type ShapeType = 'circle' | 'square' | 'triangle' | 'star';

const SHAPE_DEFS: Array<{
  id: ShapeType;
  color: string;
  stroke: string;
  voiceShape: VoiceId;
  voiceFull: VoiceId;
}> = [
  { id: 'circle', color: '#EF4444', stroke: '#991B1B', voiceShape: 'g11_shape_circle', voiceFull: 'g11_shape_circle_red' },
  { id: 'square', color: '#3B82F6', stroke: '#1E3A8A', voiceShape: 'g11_shape_square', voiceFull: 'g11_shape_square_blue' },
  { id: 'triangle', color: '#FACC15', stroke: '#A16207', voiceShape: 'g11_shape_triangle', voiceFull: 'g11_shape_triangle_yellow' },
  { id: 'star', color: '#22C55E', stroke: '#14532D', voiceShape: 'g11_shape_star', voiceFull: 'g11_shape_star_green' },
];

const ShapeSvg: React.FC<{ shape: ShapeType; fill: string; stroke: string; size?: number }> = ({
  shape,
  fill,
  stroke,
  size = 90,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className="drop-shadow-md">
    {shape === 'circle' && <circle cx="50" cy="50" r="40" fill={fill} stroke={stroke} strokeWidth="4" />}
    {shape === 'square' && <rect x="14" y="14" width="72" height="72" rx="10" fill={fill} stroke={stroke} strokeWidth="4" />}
    {shape === 'triangle' && (
      <polygon points="50,10 90,86 10,86" fill={fill} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
    )}
    {shape === 'star' && (
      <polygon
        points="50,8 61,35 90,37 67,56 75,85 50,69 25,85 33,56 10,37 39,35"
        fill={fill}
        stroke={stroke}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

const ShapeSorterGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [placed, setPlaced] = useState<ShapeType[]>([]);
  const [wrongId, setWrongId] = useState<ShapeType | null>(null);
  const slotRefs = useRef<Record<ShapeType, HTMLElement | null>>({
    circle: null,
    square: null,
    triangle: null,
    star: null,
  });

  const { round, showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } =
    useMinigameLoop({
      introVoice: 'g11_intro',
      repeatVoice: 'g11_repeat',
      hintVoice: 'g11_hint',
      onNextRound: () => setPlaced([]),
    });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const { drag, getDragProps } = usePointerDrag<ShapeType>({
    onStart: () => {
      soundEngine.playTap();
      resetInactivity();
    },
    onEnd: (shapeId, cx, cy) => {
      const hit = findHitTarget(cx, cy, slotRefs.current, 34);
      if (hit === shapeId) {
        soundEngine.playWoodSnap();
        const def = SHAPE_DEFS.find((s) => s.id === shapeId)!;
        const nextPlaced = [...placed, shapeId];
        setPlaced(nextPlaced);
        resetInactivity();
        const v = round > 1 ? def.voiceFull : def.voiceShape;

        if (nextPlaced.length === SHAPE_DEFS.length) {
          onComplete();
          triggerCelebration([v, 'praise_2']);
        } else {
          void soundEngine.speak(v);
        }
      } else if (hit) {
        soundEngine.playGentleBounce();
        setWrongId(shapeId);
        setTimeout(() => setWrongId(null), 450);
        void soundEngine.speak('g11_wrong');
      }
    },
  });

  const boardShapes = React.useMemo(
    () => (round === 1 ? SHAPE_DEFS : shuffleArray(SHAPE_DEFS)),
    [round]
  );
  const nextUnplaced = boardShapes.find((s) => !placed.includes(s.id))?.id;
  const trayShapes = React.useMemo(() => derangeArray(boardShapes), [boardShapes]);

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-7 short:gap-3">
      <CelebrationOverlay active={celebrating} />

      {/* Wooden Board with Cutouts */}
      <div className="grid grid-cols-4 gap-5 short:gap-3 rounded-[2.2rem] short:rounded-3xl bg-[#D9A76C] p-6 sm:p-8 short:p-3 shadow-2xl ring-4 ring-[#92400E]/40">
        {boardShapes.map((s) => {
          const isPlaced = placed.includes(s.id);
          const shouldPulse = showHint && s.id === nextUnplaced;
          return (
            <div
              key={s.id}
              ref={(el) => {
                slotRefs.current[s.id] = el;
              }}
              className={`flex h-28 w-28 sm:h-32 sm:w-32 short:h-20 short:w-20 items-center justify-center rounded-3xl short:rounded-2xl bg-[#A46E36]/45 shadow-inner ${
                shouldPulse ? 'animate-hint-pulse ring-4 ring-[#F59E0B]' : ''
              }`}
            >
              {isPlaced ? (
                <div className="animate-pop-in">
                  <ShapeSvg shape={s.id} fill={s.color} stroke={s.stroke} size={compact ? 54 : 92} />
                </div>
              ) : (
                <ShapeSvg shape={s.id} fill="#784C21" stroke="#5C3814" size={compact ? 52 : 88} />
              )}
            </div>
          );
        })}
      </div>

      {/* Colored Pieces Tray */}
      <div className="flex min-h-[120px] short:min-h-[78px] items-center justify-center gap-6 sm:gap-10 short:gap-6 rounded-3xl short:rounded-2xl bg-[#FFFBF2]/90 px-8 py-4 short:px-5 short:py-2 shadow-xl ring-4 ring-[#E2D4BC]">
        {trayShapes.map((s) => {
          if (placed.includes(s.id)) {
            return <div key={s.id} className="h-24 w-24 short:h-[54px] short:w-[54px] opacity-0" />;
          }
          const isDragging = drag.draggingId === s.id;
          const shouldPulse = showHint && s.id === nextUnplaced && !isDragging;
          return (
            <div
              key={s.id}
              {...getDragProps(s.id, celebrating)}
              style={
                isDragging
                  ? {
                      transform: `translate3d(${drag.dx}px, ${drag.dy - 14}px, 0) scale(1.12)`,
                      zIndex: 50,
                      transition: 'none',
                      willChange: 'transform',
                    }
                  : undefined
              }
              className={`cursor-grab active:cursor-grabbing touch-none ${
                !isDragging ? 'transition-transform hover:scale-105' : ''
              } ${wrongId === s.id ? 'animate-gentle-bounce' : ''} ${shouldPulse ? 'animate-hint-pulse' : ''}`}
            >
              <ShapeSvg shape={s.id} fill={s.color} stroke={s.stroke} size={compact ? 54 : 92} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 1.2 Pote de Tinta Mágico
type PaintColor = 'yellow' | 'red' | 'blue' | 'green' | 'pink';

const PAINT_TASKS: Array<{
  object: ObjectKind;
  targetColor: PaintColor;
  hex: string;
  introVoice: VoiceId;
}> = [
  { object: 'duck', targetColor: 'yellow', hex: '#FACC15', introVoice: 'g12_intro_yellow_duck' },
  { object: 'car', targetColor: 'red', hex: '#EF4444', introVoice: 'g12_intro_red_car' },
  { object: 'ball', targetColor: 'blue', hex: '#3B82F6', introVoice: 'g12_intro_blue_ball' },
  { object: 'tree', targetColor: 'green', hex: '#22C55E', introVoice: 'g12_intro_green_tree' },
  { object: 'flower', targetColor: 'pink', hex: '#EC4899', introVoice: 'g12_intro_pink_flower' },
];

const PAINT_CANS: Array<{ color: PaintColor; hex: string; dark: string; wrongVoice: VoiceId }> = [
  { color: 'yellow', hex: '#FACC15', dark: '#A16207', wrongVoice: 'g12_wrong_yellow' },
  { color: 'red', hex: '#EF4444', dark: '#991B1B', wrongVoice: 'g12_wrong_red' },
  { color: 'blue', hex: '#3B82F6', dark: '#1E3A8A', wrongVoice: 'g12_wrong_blue' },
  { color: 'green', hex: '#22C55E', dark: '#14532D', wrongVoice: 'g12_wrong_green' },
  { color: 'pink', hex: '#EC4899', dark: '#9D174D', wrongVoice: 'g12_wrong_pink' },
];

const MagicPaintGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [taskIdx, setTaskIdx] = useState(0);
  const [painted, setPainted] = useState(false);
  const [wrongCan, setWrongCan] = useState<PaintColor | null>(null);

  const shuffledTasks = React.useMemo(() => shuffleArray(PAINT_TASKS), []);
  const task = shuffledTasks[taskIdx % shuffledTasks.length];

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: task.introVoice,
    hintVoice: task.introVoice,
    onNextRound: () => {
      setPainted(false);
      setTaskIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  // Show 4 randomly chosen and randomly ordered cans including the target color
  const visibleCans = React.useMemo(() => {
    const targetCan = PAINT_CANS.find((c) => c.color === task.targetColor)!;
    const others = shuffleArray(PAINT_CANS.filter((c) => c.color !== task.targetColor)).slice(0, 3);
    return shuffleArray([targetCan, ...others]);
  }, [task.targetColor, taskIdx]);

  const handleCanTap = (can: (typeof PAINT_CANS)[number]) => {
    if (celebrating || painted) return;
    resetInactivity();
    if (can.color === task.targetColor) {
      soundEngine.playSplash();
      setPainted(true);
      onComplete();
      triggerCelebration(['g12_success']);
    } else {
      soundEngine.playGentleBounce();
      setWrongCan(can.color);
      setTimeout(() => setWrongCan(null), 450);
      void soundEngine.speak(can.wrongVoice);
    }
  };

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-6 short:gap-3">
      <CelebrationOverlay active={celebrating} />

      {/* Drawing Canvas */}
      <div className="relative flex h-64 w-80 sm:w-96 short:h-40 short:w-64 items-center justify-center rounded-[2.2rem] short:rounded-3xl bg-white shadow-2xl ring-4 ring-[#E2D4BC]">
        <div className={painted ? 'animate-pop-in' : ''}>
          <IllustratedObject
            kind={task.object}
            size={compact ? 116 : 180}
            outlineOnly={!painted}
            colorOverride={painted ? task.hex : undefined}
          />
        </div>
      </div>

      {/* Paint Cans */}
      <div className="flex items-center justify-center gap-5 sm:gap-8 short:gap-5">
        {visibleCans.map((can) => {
          const isTarget = can.color === task.targetColor;
          return (
            <button
              key={can.color}
              type="button"
              aria-label={`Tinta ${can.color}`}
              onClick={() => handleCanTap(can)}
              className={`cursor-pointer transition-transform hover:scale-110 active:scale-95 touch-none ${
                wrongCan === can.color ? 'animate-gentle-bounce' : ''
              } ${showHint && isTarget ? 'animate-hint-pulse' : ''}`}
            >
              <svg width={compact ? 64 : 96} height={compact ? 70 : 106} viewBox="0 0 96 106" className="drop-shadow-lg">
                {/* Rim & body */}
                <rect x="14" y="24" width="68" height="72" rx="10" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
                <rect x="14" y="48" width="68" height="28" fill={can.hex} opacity="0.9" />
                {/* Paint drip */}
                <path
                  d="M14 24 Q48 34 82 24 L82 32 Q66 36 62 50 Q58 55 54 44 Q42 36 30 48 Q26 52 22 40 L14 34 Z"
                  fill={can.hex}
                />
                {/* Top opening */}
                <ellipse cx="48" cy="24" rx="34" ry="11" fill="#94A3B8" stroke="#475569" strokeWidth="3" />
                <ellipse cx="48" cy="24" rx="28" ry="8" fill={can.hex} stroke={can.dark} strokeWidth="2" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 1.3 Grande ou Pequeno
const BIG_SMALL_TASKS: Array<{
  kind: ObjectKind;
  ask: 'big' | 'small';
  introVoice: VoiceId;
}> = [
  { kind: 'elephant', ask: 'big', introVoice: 'g13_ask_big_elephant' },
  { kind: 'elephant', ask: 'small', introVoice: 'g13_ask_small_elephant' },
  { kind: 'ball', ask: 'big', introVoice: 'g13_ask_big_ball' },
  { kind: 'ball', ask: 'small', introVoice: 'g13_ask_small_ball' },
  { kind: 'duck', ask: 'big', introVoice: 'g13_ask_big_duck' },
  { kind: 'duck', ask: 'small', introVoice: 'g13_ask_small_duck' },
];

const BigOrSmallGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<'big' | 'small' | null>(null);
  const [wrongSide, setWrongSide] = useState<'big' | 'small' | null>(null);

  const shuffledTasks = React.useMemo(() => shuffleArray(BIG_SMALL_TASKS), []);
  const task = shuffledTasks[idx % shuffledTasks.length];
  const bigOnLeft = React.useMemo(() => Math.random() < 0.5, [idx]);

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: task.introVoice,
    hintVoice: task.introVoice,
    onNextRound: () => {
      setPicked(null);
      setIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) handleRepeat();
  }, [repeatTrigger, handleRepeat]);

  const handleChoose = (choice: 'big' | 'small') => {
    if (celebrating || picked) return;
    resetInactivity();
    if (choice === task.ask) {
      soundEngine.playWoodSnap();
      setPicked(choice);
      onComplete();
      triggerCelebration([choice === 'big' ? 'g13_ok_big' : 'g13_ok_small']);
    } else {
      soundEngine.playGentleBounce();
      setWrongSide(choice);
      setTimeout(() => setWrongSide(null), 450);
      void soundEngine.speak(task.ask === 'big' ? 'g13_wrong_need_big' : 'g13_wrong_need_small');
    }
  };

  const renderCard = (choice: 'big' | 'small') => {
    const isCorrect = choice === task.ask;
    const isPicked = picked === choice;
    return (
      <button
        key={choice}
        type="button"
        aria-label={choice === 'big' ? 'Grande' : 'Pequeno'}
        onClick={() => handleChoose(choice)}
        className={`flex h-72 w-72 sm:w-80 short:h-52 short:w-52 cursor-pointer items-center justify-center rounded-[2.2rem] short:rounded-3xl bg-[#FFFBF2]/95 shadow-2xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
          isPicked
            ? 'ring-[#16A34A] scale-105 bg-emerald-50'
            : showHint && isCorrect
            ? 'ring-[#F59E0B] animate-hint-pulse'
            : 'ring-[#E2D4BC]'
        } ${wrongSide === choice ? 'animate-gentle-bounce' : ''}`}
      >
        <div className={isPicked ? 'animate-bounce' : ''}>
          <IllustratedObject
            kind={task.kind}
            size={choice === 'big' ? (compact ? 148 : 210) : (compact ? 62 : 86)}
          />
        </div>
      </button>
    );
  };

  return (
    <div className="flex items-center justify-center gap-10 sm:gap-14 short:gap-6">
      <CelebrationOverlay active={celebrating} />
      {bigOnLeft ? (
        <>
          {renderCard('big')}
          {renderCard('small')}
        </>
      ) : (
        <>
          {renderCard('small')}
          {renderCard('big')}
        </>
      )}
    </div>
  );
};
