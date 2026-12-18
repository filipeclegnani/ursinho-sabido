import React, { useEffect, useState } from 'react';
import { BACKDROPS, type MinigameId } from '../../types/game';
import { soundEngine } from '../../audio/soundEngine';
import { UrsinhoBento } from '../UrsinhoBento';
import { useCompactHeight } from '../../hooks/useCompactHeight';

interface GameProps {
  minigameId: MinigameId;
  repeatTrigger: number;
  onComplete: (id: MinigameId) => void;
}

export const MusicGames: React.FC<GameProps> = ({ minigameId, repeatTrigger, onComplete }) => {
  return (
    <div className="relative h-full w-full overflow-hidden pt-20 pb-6 px-6 short:pt-14 short:pb-2 short:px-3">
      <img
        src={BACKDROPS.music}
        alt="Palquinho da Música"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-amber-50/20" />
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {minigameId === '7.1' && <FreeBandGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('7.1')} />}
        {minigameId === '7.2' && <TempoVolumeGame repeatTrigger={repeatTrigger} onComplete={() => onComplete('7.2')} />}
      </div>
    </div>
  );
};

// 7.1 Bandinha Livre (Grave e Agudo)
const XYLOPHONE_BARS = [
  { idx: 0, h: 190, color: '#EF4444', border: '#991B1B' },
  { idx: 1, h: 175, color: '#F97316', border: '#9A3412' },
  { idx: 2, h: 160, color: '#FACC15', border: '#A16207' },
  { idx: 3, h: 145, color: '#22C55E', border: '#14532D' },
  { idx: 4, h: 132, color: '#06B6D4', border: '#155E75' },
  { idx: 5, h: 120, color: '#3B82F6', border: '#1E3A8A' },
  { idx: 6, h: 108, color: '#6366F1', border: '#312E81' },
  { idx: 7, h: 96, color: '#EC4899', border: '#9D174D' },
];

interface FloatingNote {
  id: number;
  x: number;
  color: string;
}

const FreeBandGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [notes, setNotes] = useState<FloatingNote[]>([]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [mentionedPitch, setMentionedPitch] = useState<{ low: boolean; high: boolean }>({
    low: false,
    high: false,
  });

  useEffect(() => {
    void soundEngine.speak('g71_intro');
    return () => {
      soundEngine.stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (repeatTrigger > 0) {
      void soundEngine.speak('g71_intro');
    }
  }, [repeatTrigger]);

  const spawnNote = (xPct: number, color: string) => {
    const id = Date.now() + Math.random();
    setNotes((prev) => [...prev.slice(-10), { id, x: xPct, color }]);
    setTimeout(() => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    }, 1000);
  };

  const handleBarTap = (idx: number, color: string) => {
    soundEngine.playXylophoneBar(idx);
    setActiveKey(`x-${idx}`);
    setTimeout(() => setActiveKey(null), 180);
    spawnNote(18 + idx * 9, color);

    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 5) onComplete();

    if (idx === 0 && !mentionedPitch.low) {
      setMentionedPitch((p) => ({ ...p, low: true }));
      void soundEngine.speak('g71_low');
    } else if (idx === 7 && !mentionedPitch.high) {
      setMentionedPitch((p) => ({ ...p, high: true }));
      void soundEngine.speak('g71_high');
    }
  };

  const handleInstrumentTap = (kind: 'drum' | 'bell' | 'guitar' | 'flute', color: string, xPct: number) => {
    soundEngine.playInstrument(kind);
    setActiveKey(kind);
    setTimeout(() => setActiveKey(null), 220);
    spawnNote(xPct, color);
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 5) onComplete();
  };

  return (
    <div className="relative flex w-full max-w-4xl flex-col items-center gap-6 short:gap-2.5 rounded-[2.5rem] short:rounded-3xl bg-[#FFFBF2]/92 p-7 short:p-3 shadow-2xl ring-4 ring-[#E2D4BC]">
      {/* Floating Musical Notes */}
      {notes.map((n) => (
        <div
          key={n.id}
          style={{ left: `${n.x}%`, top: '42%', animation: 'noteFloat 0.95s ease-out forwards' }}
          className="pointer-events-none absolute z-30"
        >
          <svg width="42" height="42" viewBox="0 0 40 40" fill={n.color}>
            <circle cx="13" cy="28" r="6" />
            <path d="M18 28 L18 9 L31 6 L31 23" fill="none" stroke={n.color} strokeWidth="4" strokeLinecap="round" />
            <circle cx="26" cy="23" r="6" />
          </svg>
        </div>
      ))}

      {/* Colorful 8-bar Xylophone (Grave on left -> Agudo on right) */}
      <div className="flex items-end justify-center gap-3 sm:gap-4 short:gap-2 rounded-3xl short:rounded-2xl bg-[#B45309]/20 px-6 py-5 short:px-3 short:py-2.5 shadow-inner ring-2 ring-amber-300">
        {XYLOPHONE_BARS.map((bar) => (
          <button
            key={bar.idx}
            type="button"
            aria-label={`Nota ${bar.idx + 1}`}
            onPointerDown={() => handleBarTap(bar.idx, bar.color)}
            style={{
              height: compact ? Math.round(bar.h * 0.56) : bar.h,
              backgroundColor: bar.color,
              borderColor: bar.border,
            }}
            className={`w-12 sm:w-16 short:w-10 cursor-pointer rounded-2xl short:rounded-xl border-4 short:border-3 shadow-lg transition-transform active:scale-95 touch-none ${
              activeKey === `x-${bar.idx}` ? 'scale-110 brightness-110' : 'hover:scale-105'
            }`}
          >
            <div className="mx-auto mt-3 short:mt-1.5 h-3 w-3 short:h-2 short:w-2 rounded-full bg-white/75" />
          </button>
        ))}
      </div>

      {/* 4 Simple Band Instruments */}
      <div className="flex items-center justify-center gap-6 sm:gap-10 short:gap-4">
        {/* Drum */}
        <button
          type="button"
          aria-label="Tambor"
          onPointerDown={() => handleInstrumentTap('drum', '#EF4444', 22)}
          className={`flex h-24 w-28 short:h-16 short:w-20 cursor-pointer items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-lg ring-4 ring-rose-200 transition-transform touch-none ${
            activeKey === 'drum' ? 'scale-115' : 'hover:scale-105'
          }`}
        >
          <svg width={compact ? 50 : 70} height={compact ? 44 : 62} viewBox="0 0 70 62">
            <rect x="10" y="18" width="50" height="34" rx="8" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
            <ellipse cx="35" cy="18" rx="25" ry="9" fill="#FEF3C7" stroke="#991B1B" strokeWidth="3" />
            <path d="M14 28 L28 48 L42 28 L56 48" stroke="#FDE047" strokeWidth="3" fill="none" />
          </svg>
        </button>

        {/* Bell */}
        <button
          type="button"
          aria-label="Sino"
          onPointerDown={() => handleInstrumentTap('bell', '#F59E0B', 42)}
          className={`flex h-24 w-28 short:h-16 short:w-20 cursor-pointer items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-lg ring-4 ring-amber-200 transition-transform touch-none ${
            activeKey === 'bell' ? 'scale-115 rotate-12' : 'hover:scale-105'
          }`}
        >
          <svg width={compact ? 46 : 64} height={compact ? 46 : 64} viewBox="0 0 64 64">
            <path d="M16 46 Q20 14 32 14 Q44 14 48 46 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="3" />
            <circle cx="32" cy="50" r="6" fill="#D97706" />
          </svg>
        </button>

        {/* Guitar */}
        <button
          type="button"
          aria-label="Violão"
          onPointerDown={() => handleInstrumentTap('guitar', '#8B5CF6', 62)}
          className={`flex h-24 w-28 short:h-16 short:w-20 cursor-pointer items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-lg ring-4 ring-violet-200 transition-transform touch-none ${
            activeKey === 'guitar' ? 'scale-115' : 'hover:scale-105'
          }`}
        >
          <svg width={compact ? 48 : 68} height={compact ? 48 : 68} viewBox="0 0 68 68">
            <circle cx="26" cy="44" r="16" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
            <circle cx="26" cy="44" r="5" fill="#451A03" />
            <rect x="34" y="12" width="8" height="28" rx="3" transform="rotate(40 34 12)" fill="#78350F" />
          </svg>
        </button>

        {/* Flute */}
        <button
          type="button"
          aria-label="Flauta"
          onPointerDown={() => handleInstrumentTap('flute', '#06B6D4', 80)}
          className={`flex h-24 w-28 short:h-16 short:w-20 cursor-pointer items-center justify-center rounded-3xl short:rounded-2xl bg-white shadow-lg ring-4 ring-cyan-200 transition-transform touch-none ${
            activeKey === 'flute' ? 'scale-115' : 'hover:scale-105'
          }`}
        >
          <svg width={compact ? 52 : 72} height={compact ? 36 : 50} viewBox="0 0 72 50">
            <rect x="8" y="18" width="56" height="14" rx="7" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
            <circle cx="26" cy="25" r="2.8" fill="#0C4A6E" />
            <circle cx="38" cy="25" r="2.8" fill="#0C4A6E" />
            <circle cx="50" cy="25" r="2.8" fill="#0C4A6E" />
          </svg>
        </button>
      </div>
    </div>
  );
};

// 7.2 Tartaruga e Coelho (Rápido/Lento e Alto/Baixo)
const TempoVolumeGame: React.FC<{ repeatTrigger: number; onComplete: () => void }> = ({
  repeatTrigger,
  onComplete,
}) => {
  const compact = useCompactHeight();
  const [tab, setTab] = useState<'speed' | 'volume'>('speed');
  const [tempo, setTempo] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [volume, setVolume] = useState<'soft' | 'normal' | 'loud'>('normal');
  const [beatPhase, setBeatPhase] = useState(0);

  useEffect(() => {
    soundEngine.startMusicLoop(tempo, volume, (step) => {
      setBeatPhase(step % 2);
    });
    return () => {
      soundEngine.stopMusicLoop();
    };
  }, []);

  useEffect(() => {
    soundEngine.updateMusicSettings(tempo, volume);
  }, [tempo, volume]);

  useEffect(() => {
    void soundEngine.speak(tab === 'speed' ? 'g72_intro_speed' : 'g72_intro_vol');
    return () => {
      soundEngine.stopSpeech();
    };
  }, [tab]);

  useEffect(() => {
    if (repeatTrigger > 0) {
      void soundEngine.speak(tab === 'speed' ? 'g72_intro_speed' : 'g72_intro_vol');
    }
  }, [repeatTrigger, tab]);

  const danceScale =
    volume === 'loud' ? (beatPhase === 0 ? 1.14 : 0.96) : volume === 'soft' ? (beatPhase === 0 ? 1.03 : 0.99) : beatPhase === 0 ? 1.08 : 0.97;
  const danceY = beatPhase === 0 ? -12 : 0;

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-6 short:gap-2 rounded-[2.5rem] short:rounded-3xl bg-[#FFFBF2]/92 p-7 short:p-3 shadow-2xl ring-4 ring-[#E2D4BC]">
      {/* Mode Tabs: Speed (Turtle/Rabbit) vs Volume (Mouse/Lion) */}
      <div className="flex items-center gap-3 rounded-full bg-amber-100/80 p-1.5 short:p-1 ring-2 ring-amber-200">
        <button
          type="button"
          aria-label="Rápido ou Lento"
          onClick={() => {
            soundEngine.playTap();
            setTab('speed');
          }}
          className={`flex h-12 w-24 short:h-9 short:w-20 cursor-pointer items-center justify-center rounded-full transition-all touch-none ${
            tab === 'speed' ? 'bg-white shadow-md scale-105 ring-2 ring-[#F59E0B]' : 'opacity-70 hover:opacity-100'
          }`}
        >
          <span className="font-display text-xl short:text-base font-bold text-emerald-700">🐢 / 🐇</span>
        </button>
        <button
          type="button"
          aria-label="Baixinho ou Forte"
          onClick={() => {
            soundEngine.playTap();
            setTab('volume');
          }}
          className={`flex h-12 w-24 short:h-9 short:w-20 cursor-pointer items-center justify-center rounded-full transition-all touch-none ${
            tab === 'volume' ? 'bg-white shadow-md scale-105 ring-2 ring-[#F59E0B]' : 'opacity-70 hover:opacity-100'
          }`}
        >
          <span className="font-display text-xl short:text-base font-bold text-amber-700">🐭 / 🦁</span>
        </button>
      </div>

      {/* Dancing Ursinho Bento on Stage */}
      <div
        style={{
          transform: `translateY(${danceY}px) scale(${danceScale})`,
          transitionDuration: tempo === 'fast' ? '140ms' : tempo === 'slow' ? '500ms' : '260ms',
        }}
        className="flex items-center justify-center transition-transform"
      >
        <UrsinhoBento size={compact ? 100 : 180} mood="excited" waving />
      </div>

      {/* Two Big Control Cards */}
      {tab === 'speed' ? (
        <div className="flex items-center justify-center gap-12 short:gap-6">
          {/* Turtle (Slow) */}
          <button
            type="button"
            aria-label="Tartaruga devagar"
            onClick={() => {
              soundEngine.playTap();
              setTempo('slow');
              onComplete();
              void soundEngine.speak('g72_turtle');
            }}
            className={`flex h-40 w-48 short:h-24 short:w-36 cursor-pointer flex-col items-center justify-center rounded-[2rem] short:rounded-2xl bg-white shadow-xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
              tempo === 'slow' ? 'ring-[#16A34A] bg-emerald-50 scale-105' : 'ring-[#E2D4BC]'
            }`}
          >
            <svg width={compact ? 74 : 110} height={compact ? 58 : 86} viewBox="0 0 110 86">
              <ellipse cx="32" cy="70" rx="10" ry="7" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
              <ellipse cx="70" cy="70" rx="10" ry="7" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
              <path d="M22 60 Q50 16 78 60 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3" />
              <circle cx="88" cy="46" r="13" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
              <circle cx="92" cy="43" r="2.5" fill="#1F2937" />
            </svg>
          </button>

          {/* Rabbit (Fast) */}
          <button
            type="button"
            aria-label="Coelho rápido"
            onClick={() => {
              soundEngine.playTap();
              setTempo('fast');
              onComplete();
              void soundEngine.speak('g72_rabbit');
            }}
            className={`flex h-40 w-48 short:h-24 short:w-36 cursor-pointer flex-col items-center justify-center rounded-[2rem] short:rounded-2xl bg-white shadow-xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
              tempo === 'fast' ? 'ring-[#F59E0B] bg-amber-50 scale-105' : 'ring-[#E2D4BC]'
            }`}
          >
            <svg width={compact ? 68 : 100} height={compact ? 65 : 96} viewBox="0 0 100 96">
              <ellipse cx="38" cy="24" rx="8" ry="20" transform="rotate(-10 38 24)" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
              <ellipse cx="58" cy="24" rx="8" ry="20" transform="rotate(10 58 24)" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
              <circle cx="48" cy="58" r="25" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3" />
              <circle cx="40" cy="54" r="3" fill="#1F2937" />
              <circle cx="56" cy="54" r="3" fill="#1F2937" />
              <polygon points="45,60 51,60 48,65" fill="#FB7185" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-12 short:gap-6">
          {/* Mouse (Soft/Quiet) */}
          <button
            type="button"
            aria-label="Ratinho som baixinho"
            onClick={() => {
              soundEngine.playTap();
              setVolume('soft');
              onComplete();
              void soundEngine.speak('g72_mouse');
            }}
            className={`flex h-40 w-48 short:h-24 short:w-36 cursor-pointer flex-col items-center justify-center rounded-[2rem] short:rounded-2xl bg-white shadow-xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
              volume === 'soft' ? 'ring-[#0284C7] bg-sky-50 scale-105' : 'ring-[#E2D4BC]'
            }`}
          >
            <svg width={compact ? 66 : 96} height={compact ? 58 : 86} viewBox="0 0 96 86">
              <circle cx="30" cy="26" r="14" fill="#CBD5E1" stroke="#64748B" strokeWidth="2.5" />
              <circle cx="66" cy="26" r="14" fill="#CBD5E1" stroke="#64748B" strokeWidth="2.5" />
              <circle cx="48" cy="52" r="22" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
              <circle cx="41" cy="48" r="2.8" fill="#1F2937" />
              <circle cx="55" cy="48" r="2.8" fill="#1F2937" />
              <circle cx="48" cy="57" r="3.5" fill="#FB7185" />
            </svg>
          </button>

          {/* Lion (Loud/Strong) */}
          <button
            type="button"
            aria-label="Leão som forte"
            onClick={() => {
              soundEngine.playTap();
              setVolume('loud');
              onComplete();
              void soundEngine.speak('g72_lion');
            }}
            className={`flex h-40 w-48 short:h-24 short:w-36 cursor-pointer flex-col items-center justify-center rounded-[2rem] short:rounded-2xl bg-white shadow-xl ring-4 transition-all hover:scale-105 active:scale-95 touch-none ${
              volume === 'loud' ? 'ring-[#EA580C] bg-orange-50 scale-105' : 'ring-[#E2D4BC]'
            }`}
          >
            <svg width={compact ? 70 : 106} height={compact ? 64 : 96} viewBox="0 0 106 96">
              <circle cx="53" cy="48" r="38" fill="#D97706" stroke="#78350F" strokeWidth="3" />
              <circle cx="53" cy="50" r="25" fill="#FDE047" stroke="#A16207" strokeWidth="2.5" />
              <circle cx="44" cy="46" r="3.2" fill="#1F2937" />
              <circle cx="62" cy="46" r="3.2" fill="#1F2937" />
              <polygon points="48,54 58,54 53,60" fill="#78350F" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
