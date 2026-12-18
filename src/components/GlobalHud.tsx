import React, { useRef, useState } from 'react';
import { Volume2, TreePine } from 'lucide-react';
import { AREA_MAP, type AreaId, type MinigameId } from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { MinigameBadgeIcon } from './MinigameIcons';

interface GlobalHudProps {
  activeArea: AreaId | null;
  activeMinigame: MinigameId | null;
  isSpeaking: boolean;
  onExitToPark: () => void;
  onSelectMinigame: (id: MinigameId) => void;
  onRepeatInstruction: () => void;
  completedIds: Set<MinigameId>;
}

const HOLD_DURATION_MS = 1000;

export const GlobalHud: React.FC<GlobalHudProps> = ({
  activeArea,
  activeMinigame,
  isSpeaking,
  onExitToPark,
  onSelectMinigame,
  onRepeatInstruction,
  completedIds,
}) => {
  const [holdProgress, setHoldProgress] = useState(0);
  const [showHoldHint, setShowHoldHint] = useState(false);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const areaDef = activeArea ? AREA_MAP[activeArea] : null;

  const stopHold = (completed = false) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!completed && holdStartRef.current !== null) {
      const elapsed = performance.now() - holdStartRef.current;
      if (elapsed < 350) {
        setShowHoldHint(true);
        setTimeout(() => setShowHoldHint(false), 900);
      }
    }
    holdStartRef.current = null;
    setHoldProgress(0);
  };

  const startHold = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    soundEngine.playTap();
    holdStartRef.current = performance.now();
    setShowHoldHint(false);

    const step = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        stopHold(true);
        soundEngine.playWoodSnap();
        onExitToPark();
      } else {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - holdProgress);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3 sm:px-6 short:px-3 short:py-1.5">
      {/* Left: Safe 1-second hold exit button (inside area) */}
      <div className="pointer-events-auto relative flex items-center gap-3">
        {activeArea && (
          <div className="relative flex items-center">
            <button
              type="button"
              aria-label="Segure 1 segundo para voltar ao parque"
              onPointerDown={startHold}
              onPointerUp={() => stopHold(false)}
              onPointerCancel={() => stopHold(false)}
              className={`relative flex h-16 w-16 short:h-11 short:w-11 items-center justify-center rounded-full bg-[#FFFBF2] shadow-lg ring-4 short:ring-2 ring-[#E2D4BC] transition-transform active:scale-95 touch-none ${
                showHoldHint ? 'animate-gentle-bounce' : ''
              }`}
            >
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#E5E7EB"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <TreePine className="h-7 w-7 short:h-5 short:w-5 text-[#15803D]" strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>

      {/* Center: Big visual minigame switcher when inside an area */}
      {areaDef && (
        <nav
          aria-label="Atividades da área"
          className="pointer-events-auto flex items-center gap-2.5 short:gap-1.5 rounded-full bg-[#FFFBF2]/95 px-3 py-2 short:px-2 short:py-1 shadow-lg ring-4 short:ring-2 ring-[#E2D4BC]"
        >
          {areaDef.minigames.map((mg) => {
            const isActive = mg.id === activeMinigame;
            const isDone = completedIds.has(mg.id);
            return (
              <button
                key={mg.id}
                type="button"
                aria-label={mg.labelForAria}
                onClick={() => {
                  soundEngine.playTap();
                  onSelectMinigame(mg.id);
                }}
                className={`relative flex h-12 w-12 sm:h-14 sm:w-14 short:h-9 short:w-9 items-center justify-center rounded-full transition-transform touch-none ${
                  isActive
                    ? 'scale-110 bg-[#FEF3C7] ring-4 short:ring-2 ring-[#F59E0B] shadow-md'
                    : 'bg-white hover:scale-105 ring-2 ring-[#E5E7EB]'
                }`}
              >
                <span className="flex items-center justify-center short:scale-75">
                  <MinigameBadgeIcon iconKey={mg.iconKey} color={mg.accentColor} size={30} />
                </span>
                {isDone && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 short:h-4 short:w-4 items-center justify-center rounded-full bg-[#F59E0B] shadow">
                    <svg className="h-3.5 w-3.5 short:h-2.5 short:w-2.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01z" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* Right: Big Ursinho Help/Repeat button */}
      <div className="pointer-events-auto">
        <button
          type="button"
          aria-label="Ouvir instrução novamente"
          onClick={onRepeatInstruction}
          className={`relative flex h-16 w-16 short:h-11 short:w-11 items-center justify-center rounded-full bg-[#FFFBF2] shadow-lg ring-4 short:ring-2 transition-transform active:scale-95 touch-none ${
            isSpeaking
              ? 'ring-[#F59E0B] scale-105'
              : 'ring-[#E2D4BC] hover:scale-105'
          }`}
        >
          <img
            src="/sprites/face.png"
            alt="Ursinho Bento"
            draggable={false}
            className="h-13 w-13 short:h-9 short:w-9 rounded-full object-cover"
          />
          <span
            className={`absolute -bottom-1 -right-1 flex h-7 w-7 short:h-5 short:w-5 items-center justify-center rounded-full bg-[#F59E0B] text-white shadow ${
              isSpeaking ? 'animate-pulse' : ''
            }`}
          >
            <Volume2 className="h-4 w-4 short:h-3 short:w-3" />
          </span>
        </button>
      </div>
    </header>
  );
};
