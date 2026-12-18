import React, { useEffect } from 'react';
import { AREA_MAP, type AreaId, type MinigameId } from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { UrsinhoBento } from './UrsinhoBento';
import { MinigameBadgeIcon } from './MinigameIcons';
import { useCompactHeight } from '../hooks/useCompactHeight';

interface AreaSelectorViewProps {
  areaId: AreaId;
  isSpeaking: boolean;
  completedIds: Set<MinigameId>;
  onSelectMinigame: (id: MinigameId) => void;
  repeatTrigger: number;
}

export const AreaSelectorView: React.FC<AreaSelectorViewProps> = ({
  areaId,
  isSpeaking,
  completedIds,
  onSelectMinigame,
  repeatTrigger,
}) => {
  const area = AREA_MAP[areaId];
  const compact = useCompactHeight();

  useEffect(() => {
    void soundEngine.speak(area.welcomeVoice);
    return () => {
      soundEngine.stopSpeech();
    };
  }, [area.welcomeVoice]);

  useEffect(() => {
    if (repeatTrigger > 0) {
      void soundEngine.speak(area.welcomeVoice);
    }
  }, [repeatTrigger, area.welcomeVoice]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#FFFBF2] pt-20 pb-6 px-6 short:pt-15 short:pb-2 short:px-4">
      <img
        src={area.backdropUrl}
        alt={area.titleForAria}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/25" />

      <div className="relative z-10 flex w-full max-w-5xl items-center justify-between gap-8 short:gap-4">
        {/* Ursinho Bento welcoming the child */}
        <div className="hidden md:flex flex-col items-center shrink-0">
          <UrsinhoBento
            speaking={isSpeaking}
            waving={isSpeaking}
            size={compact ? 130 : 210}
            onClick={() => {
              soundEngine.playTap();
              void soundEngine.speak(area.welcomeVoice);
            }}
          />
        </div>

        {/* Large Illustrated Minigame Icons (Zero reading required) */}
        <div className="grid flex-1 grid-cols-2 gap-6 short:gap-3 sm:grid-cols-2">
          {area.minigames.map((mg, index) => {
            const done = completedIds.has(mg.id);
            const firstPendingIdx = area.minigames.findIndex((m) => !completedIds.has(m.id));
            const isSuggested = index === (firstPendingIdx === -1 ? 0 : firstPendingIdx);

            return (
              <button
                key={mg.id}
                type="button"
                aria-label={mg.labelForAria}
                onClick={() => {
                  soundEngine.playWoodSnap();
                  onSelectMinigame(mg.id);
                }}
                className={`group relative flex h-44 sm:h-48 short:h-32 flex-col items-center justify-center rounded-[2rem] short:rounded-3xl bg-[#FFFBF2]/95 p-6 short:p-2.5 shadow-xl ring-4 short:ring-2 transition-all duration-200 hover:scale-105 active:scale-95 touch-none ${
                  isSuggested
                    ? 'ring-[#F59E0B] animate-hint-pulse'
                    : 'ring-[#E2D4BC] hover:ring-[#F59E0B]'
                }`}
              >
                <div className="flex h-28 w-28 short:h-20 short:w-20 items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-inner ring-2 ring-amber-100 transition-transform group-hover:scale-110">
                  <MinigameBadgeIcon iconKey={mg.iconKey} color={mg.accentColor} size={compact ? 50 : 76} />
                </div>

                {done && (
                  <div className="absolute right-4 top-4 short:right-2 short:top-2 flex h-10 w-10 short:h-7 short:w-7 items-center justify-center rounded-full bg-[#F59E0B] text-white shadow-md">
                    <svg className="h-6 w-6 short:h-4 short:w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01z" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
