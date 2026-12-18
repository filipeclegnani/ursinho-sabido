import React, { useEffect, useRef, useState } from 'react';
import { BACKDROPS, type MinigameId } from '../../types/game';
import { soundEngine } from '../../audio/soundEngine';
import type { VoiceId } from '../../audio/voiceManifest';
import { useMinigameLoop } from '../../hooks/useMinigameLoop';
import { findHitTarget, usePointerDrag } from '../../hooks/usePointerDrag';
import { CelebrationOverlay } from '../CelebrationOverlay';
import { IllustratedObject, type ObjectKind } from '../IllustratedObjects';
import { Volume2 } from 'lucide-react';
import { derangeArray, shuffleArray } from '../../utils/random';
import { useCompactHeight } from '../../hooks/useCompactHeight';

interface GameProps {
  minigameId: MinigameId;
  repeatTrigger: number;
  onComplete: (id: MinigameId) => void;
}

export const StoriesGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.music}
        alt="O Coreto de Histórias"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/25" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '6.1' && <WhatSoundGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('6.1')} />}
        {minigameId === '6.2' && <GuessSoundGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('6.2')} />}
        {minigameId === '6.3' && <ThreeStepStoryGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('6.3')} />}
      </div>
    </div>
  );
};

// 6.1 Que som faz? (Exploração Livre)
type SoundItemKind = 'cow' | 'dog' | 'cat' | 'duck' | 'sheep' | 'car' | 'train' | 'plane';

const SOUND_ITEMS: Array<{
  kind: SoundItemKind;
  fullVoice: VoiceId;
  rawVoice: VoiceId;
  okVoice: VoiceId;
}> = [
  { kind: 'cow', fullVoice: 'sound_cow', rawVoice: 'raw_cow', okVoice: 'g62_ok_cow' },
  { kind: 'dog', fullVoice: 'sound_dog', rawVoice: 'raw_dog', okVoice: 'g62_ok_dog' },
  { kind: 'cat', fullVoice: 'sound_cat', rawVoice: 'raw_cat', okVoice: 'g62_ok_cat' },
  { kind: 'duck', fullVoice: 'sound_duck', rawVoice: 'raw_duck', okVoice: 'g62_ok_duck' },
  { kind: 'sheep', fullVoice: 'sound_sheep', rawVoice: 'raw_sheep', okVoice: 'g62_ok_sheep' },
  { kind: 'car', fullVoice: 'sound_car', rawVoice: 'raw_car', okVoice: 'g62_ok_car' },
  { kind: 'train', fullVoice: 'sound_train', rawVoice: 'raw_train', okVoice: 'g62_ok_train' },
  { kind: 'plane', fullVoice: 'sound_plane', rawVoice: 'raw_plane', okVoice: 'g62_ok_plane' },
];

const WhatSoundGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [activeId, setActiveId] = useState<SoundItemKind | null>(null);
  const [explored, setExplored] = useState<Set<SoundItemKind>>(new Set());

  useEffect(() => {
    void soundEngine.speak('g61_intro');
    return () => {
      soundEngine.stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (repeatTrigger > 0) {
      void soundEngine.speak('g61_intro');
    }
  }, [repeatTrigger]);

  const handleTap = (item: (typeof SOUND_ITEMS)[number]) => {
    soundEngine.playTap();
    setActiveId(item.kind);
    setTimeout(() => setActiveId(null), 900);
    void soundEngine.speak(item.fullVoice);

    const next = new Set(explored);
    next.add(item.kind);
    setExplored(next);
    if (next.size >= 3) {
      onComplete();
    }
  };

  return (
    <div className="grid w-full max-w-4xl grid-cols-4 gap-5 short:gap-3 rounded-[2.4rem] short:rounded-3xl bg-[#FFFBF2]/92 p-7 short:p-3.5 shadow-2xl ring-4 ring-[#E2D4BC]">
      {SOUND_ITEMS.map((item) => {
        const isActive = activeId === item.kind;
        const wasExplored = explored.has(item.kind);
        return (
          <button
            key={item.kind}
            type="button"
            aria-label={item.kind}
            onClick={() => handleTap(item)}
            className={`flex h-36 short:h-24 cursor-pointer flex-col items-center justify-center rounded-3xl short:rounded-2xl bg-white p-3 short:p-1.5 shadow-lg ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
              isActive
                ? 'scale-110 ring-[#F59E0B] bg-amber-50'
                : wasExplored
                ? 'ring-emerald-300'
                : 'ring-[#E2D4BC]'
            }`}
          >
            <div className={isActive ? 'animate-bounce' : ''}>
              <IllustratedObject kind={item.kind as ObjectKind} size={compact ? 64 : 96} />
            </div>
          </button>
        );
      })}
    </div>
  );
};

// 6.2 Adivinhe quem é! (Desafio Auditivo)
const GUESS_ROUNDS: Array<{
  options: [SoundItemKind, SoundItemKind, SoundItemKind];
  targetIdx: number;
}> = [
  { options: ['dog', 'cat', 'cow'], targetIdx: 0 },
  { options: ['duck', 'sheep', 'dog'], targetIdx: 0 },
  { options: ['car', 'train', 'plane'], targetIdx: 1 },
  { options: ['cow', 'sheep', 'cat'], targetIdx: 2 },
  { options: ['plane', 'car', 'duck'], targetIdx: 0 },
];

const GuessSoundGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<SoundItemKind | null>(null);
  const [wrongId, setWrongId] = useState<SoundItemKind | null>(null);

  const shuffledRounds = React.useMemo(() => shuffleArray(GUESS_ROUNDS), []);
  const roundData = React.useMemo(() => {
    const base = shuffledRounds[idx % shuffledRounds.length];
    const targetKind = base.options[base.targetIdx];
    const shuffledOptions = shuffleArray(base.options) as [SoundItemKind, SoundItemKind, SoundItemKind];
    return {
      options: shuffledOptions,
      targetIdx: shuffledOptions.indexOf(targetKind),
    };
  }, [shuffledRounds, idx]);
  const targetKind = roundData.options[roundData.targetIdx];
  const targetItem = SOUND_ITEMS.find((x) => x.kind === targetKind)!;

  const { showHint, celebrating, resetInactivity, triggerCelebration } = useMinigameLoop({
    introVoice: 'g62_intro',
    introVoices: ['g62_intro', targetItem.rawVoice],
    hintVoice: targetItem.rawVoice,
    autoAdvanceMs: 2600,
    onNextRound: () => {
      setPicked(null);
      setIdx((i) => i + 1);
    },
  });

  useEffect(() => {
    if (repeatTrigger > 0) {
      resetInactivity();
      void soundEngine.speakSequence(['g62_intro', targetItem.rawVoice], 150);
    }
  }, [repeatTrigger, resetInactivity, targetItem.rawVoice]);

  const handleChoose = (kind: SoundItemKind) => {
    if (celebrating || picked) return;
    resetInactivity();
    if (kind === targetKind) {
      soundEngine.playWoodSnap();
      setPicked(kind);
      onComplete();
      triggerCelebration([targetItem.okVoice]);
    } else {
      soundEngine.playGentleBounce();
      setWrongId(kind);
      setTimeout(() => setWrongId(null), 450);
      void soundEngine.speakSequence(['g62_wrong', targetItem.rawVoice], 160);
    }
  };

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-7 short:gap-3">
      <CelebrationOverlay active={celebrating} />

      {/* Big Sound Replay Button */}
      <button
        type="button"
        aria-label="Ouvir o som de novo"
        onClick={() => {
          soundEngine.playTap();
          resetInactivity();
          void soundEngine.speak(targetItem.rawVoice);
        }}
        className="flex h-24 w-24 short:h-16 short:w-16 cursor-pointer items-center justify-center rounded-full bg-[#F59E0B] text-white shadow-2xl ring-8 short:ring-4 ring-white transition-transform hover:scale-110 active:scale-95 touch-none"
      >
        <Volume2 className="h-12 w-12 short:h-8 short:w-8" strokeWidth={2.5} />
      </button>

      {/* 3 Illustrated Options */}
      <div className="flex items-center justify-center gap-8 sm:gap-12 short:gap-4">
        {roundData.options.map((kind) => {
          const isTarget = kind === targetKind;
          const isPicked = picked === kind;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => handleChoose(kind)}
              className={`flex h-56 w-56 short:h-40 short:w-40 cursor-pointer items-center justify-center rounded-[2.2rem] short:rounded-3xl bg-[#FFFBF2]/95 shadow-2xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
                isPicked
                  ? 'ring-[#16A34A] bg-emerald-50 scale-105'
                  : showHint && isTarget
                  ? 'ring-[#F59E0B] animate-hint-pulse'
                  : 'ring-[#E2D4BC]'
              } ${wrongId === kind ? 'animate-gentle-bounce' : ''}`}
            >
              <div className={isPicked ? 'animate-bounce' : ''}>
                <IllustratedObject kind={kind as ObjectKind} size={compact ? 96 : 140} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 6.3 História em 3 Passos
type StoryKey = 'chick' | 'flower' | 'butterfly';

const STORIES: Array<{
  key: StoryKey;
  narrateVoice: VoiceId;
}> = [
  { key: 'chick', narrateVoice: 'g63_story_chick' },
  { key: 'flower', narrateVoice: 'g63_story_flower' },
  { key: 'butterfly', narrateVoice: 'g63_story_butterfly' },
];

const StoryCardArt: React.FC<{ story: StoryKey; step: 0 | 1 | 2; size?: number }> = ({
  story,
  step,
  size = 96,
}) => {
  if (story === 'chick') {
    if (step === 0) {
      return (
        <svg width={size} height={size} viewBox="0 0 90 90">
          <ellipse cx="45" cy="70" rx="28" ry="10" fill="#D97706" />
          <ellipse cx="45" cy="48" rx="20" ry="26" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
        </svg>
      );
    }
    if (step === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 90 90">
          <circle cx="45" cy="36" r="18" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
          <circle cx="39" cy="33" r="2.8" fill="#1F2937" />
          <circle cx="51" cy="33" r="2.8" fill="#1F2937" />
          <polygon points="42,38 48,38 45,44" fill="#F97316" />
          <path d="M23 48 L34 55 L45 46 L56 55 L67 48 Q64 78 45 78 Q26 78 23 48 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 90 90">
        <ellipse cx="42" cy="54" rx="24" ry="18" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3" />
        <circle cx="58" cy="34" r="13" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3" />
        <path d="M52 21 Q58 10 64 21 Z" fill="#EF4444" />
        <polygon points="69,32 79,35 69,39" fill="#F59E0B" />
        <circle cx="62" cy="32" r="2.5" fill="#1F2937" />
      </svg>
    );
  }

  if (story === 'flower') {
    if (step === 0) {
      return (
        <svg width={size} height={size} viewBox="0 0 90 90">
          <ellipse cx="45" cy="68" rx="30" ry="12" fill="#92400E" />
          <ellipse cx="45" cy="54" rx="10" ry="14" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
        </svg>
      );
    }
    if (step === 1) {
      return (
        <svg width={size} height={size} viewBox="0 0 90 90">
          <ellipse cx="45" cy="70" rx="30" ry="11" fill="#92400E" />
          <path d="M45 68 L45 36" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <path d="M45 48 Q24 34 26 24 Q42 26 45 48 Z" fill="#22C55E" />
          <path d="M45 44 Q66 30 64 20 Q48 22 45 44 Z" fill="#4ADE80" />
        </svg>
      );
    }
    return <IllustratedObject kind="flower" size={size} />;
  }

  // butterfly
  if (step === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 90 90">
        <circle cx="24" cy="52" r="10" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
        <circle cx="38" cy="50" r="10" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
        <circle cx="52" cy="52" r="10" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
        <circle cx="66" cy="48" r="12" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
        <circle cx="70" cy="45" r="2.5" fill="#1F2937" />
      </svg>
    );
  }
  if (step === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 90 90">
        <line x1="15" y1="20" x2="75" y2="20" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="45" cy="48" rx="16" ry="26" fill="#A16207" stroke="#78350F" strokeWidth="3" />
        <path d="M33 40 Q45 46 57 40" stroke="#FDE68A" strokeWidth="2.5" fill="none" />
        <path d="M31 54 Q45 60 59 54" stroke="#FDE68A" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 90 90">
      <ellipse cx="30" cy="36" rx="18" ry="16" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
      <ellipse cx="60" cy="36" rx="18" ry="16" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
      <ellipse cx="33" cy="58" rx="13" ry="12" fill="#F472B6" stroke="#9D174D" strokeWidth="2.5" />
      <ellipse cx="57" cy="58" rx="13" ry="12" fill="#F472B6" stroke="#9D174D" strokeWidth="2.5" />
      <rect x="42" y="24" width="6" height="44" rx="3" fill="#451A03" />
    </svg>
  );
};

const ThreeStepStoryGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [storyIdx, setStoryIdx] = useState(0);
  const [placedSlots, setPlacedSlots] = useState<Array<0 | 1 | 2 | null>>([null, null, null]);
  const [highlightStep, setHighlightStep] = useState<number | null>(null);
  const [wrongCard, setWrongCard] = useState<number | null>(null);

  const slotRefs = useRef<Record<'s0' | 's1' | 's2', HTMLElement | null>>({
    s0: null,
    s1: null,
    s2: null,
  });

  const shuffledStories = React.useMemo(() => shuffleArray(STORIES), []);
  const story = shuffledStories[storyIdx % shuffledStories.length];

  const { showHint, celebrating, resetInactivity, handleRepeat, triggerCelebration } = useMinigameLoop({
    introVoice: 'g63_intro',
    hintVoice: 'g63_intro',
    autoAdvanceMs: 5800,
    onNextRound: () => {
      setPlacedSlots([null, null, null]);
      setHighlightStep(null);
      setStoryIdx((i) => i + 1);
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
    onEnd: (cardId, cx, cy) => {
      const hit = findHitTarget(cx, cy, slotRefs.current, 36);
      if (!hit) return;
      const cardStep = Number(cardId.replace('c', '')) as 0 | 1 | 2;
      const targetSlot = Number(hit.replace('s', '')) as 0 | 1 | 2;

      if (cardStep === targetSlot) {
        soundEngine.playWoodSnap();
        const next = [...placedSlots];
        next[targetSlot] = cardStep;
        setPlacedSlots(next);
        resetInactivity();

        if (next.every((v) => v !== null)) {
          // Sequential visual highlight across the 3 frames while narrating!
          setTimeout(() => setHighlightStep(0), 200);
          setTimeout(() => setHighlightStep(1), 2100);
          setTimeout(() => setHighlightStep(2), 3800);
          onComplete();
          triggerCelebration([story.narrateVoice]);
        }
      } else {
        soundEngine.playGentleBounce();
        setWrongCard(cardStep);
        setTimeout(() => setWrongCard(null), 450);
        void soundEngine.speak('g63_wrong');
      }
    },
  });

  const trayOrder = React.useMemo(
    () => derangeArray([0, 1, 2] as Array<0 | 1 | 2>),
    [storyIdx]
  );
  const nextMissingSlot = placedSlots.findIndex((v) => v === null);

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-7 short:gap-3">
      <CelebrationOverlay active={celebrating} />

      {/* 3 Story Frames left-to-right with arrows */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 short:gap-2 rounded-[2.2rem] short:rounded-3xl bg-[#FFFBF2]/92 p-6 short:p-3 shadow-2xl ring-4 ring-[#E2D4BC]">
        {([0, 1, 2] as const).map((slotIdx) => {
          const placedVal = placedSlots[slotIdx];
          const isHighlighted = highlightStep === slotIdx;
          const shouldPulse = showHint && slotIdx === nextMissingSlot;

          return (
            <React.Fragment key={slotIdx}>
              <div
                ref={(el) => {
                  slotRefs.current[`s${slotIdx}` as 's0' | 's1' | 's2'] = el;
                }}
                className={`relative flex h-44 w-44 short:h-28 short:w-28 flex-col items-center justify-center rounded-3xl short:rounded-2xl border-4 border-dashed transition-all ${
                  isHighlighted
                    ? 'scale-110 border-[#16A34A] bg-emerald-50 ring-4 ring-[#16A34A]'
                    : placedVal !== null
                    ? 'border-solid border-amber-400 bg-white'
                    : shouldPulse
                    ? 'border-[#F59E0B] bg-amber-50 animate-hint-pulse'
                    : 'border-amber-300 bg-amber-50/50'
                }`}
              >
                {/* Visual dot badge (1, 2, 3 dots — zero reading!) */}
                <div className="absolute top-2.5 short:top-1.5 flex gap-1.5 short:gap-1">
                  {Array.from({ length: slotIdx + 1 }).map((_, d) => (
                    <span key={d} className="h-3 w-3 short:h-2 short:w-2 rounded-full bg-amber-500" />
                  ))}
                </div>
                {placedVal !== null && (
                  <div className="mt-3 short:mt-2 animate-pop-in">
                    <StoryCardArt story={story.key} step={placedVal} size={compact ? 70 : 115} />
                  </div>
                )}
              </div>
              {slotIdx < 2 && (
                <svg width={compact ? 22 : 32} height={compact ? 22 : 32} viewBox="0 0 24 24" className="text-amber-600 shrink-0">
                  <path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Loose Story Cards */}
      <div className="flex min-h-[144px] short:min-h-[96px] items-center justify-center gap-8 short:gap-5 rounded-3xl short:rounded-2xl bg-[#FFFBF2]/92 px-8 py-4 short:px-5 short:py-2 shadow-xl ring-4 ring-[#E2D4BC]">
        {trayOrder.map((stepVal) => {
          if (placedSlots.includes(stepVal)) {
            return <div key={stepVal} className="h-28 w-28 short:h-22 short:w-22 opacity-0" />;
          }
          const dragId = `c${stepVal}`;
          const isDragging = drag.draggingId === dragId;
          const shouldPulse = showHint && stepVal === nextMissingSlot && !isDragging;

          return (
            <div
              key={dragId}
              {...getDragProps(dragId, celebrating)}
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
              className={`flex h-32 w-32 short:h-22 short:w-22 cursor-grab active:cursor-grabbing items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-lg ring-4 ring-amber-200 touch-none ${
                wrongCard === stepVal ? 'animate-gentle-bounce' : ''
              } ${shouldPulse ? 'animate-hint-pulse' : ''}`}
            >
              <StoryCardArt story={story.key} step={stepVal} size={compact ? 64 : 102} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
