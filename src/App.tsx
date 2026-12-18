import { useCallback, useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { VOICE_ENTRIES } from './audio/voiceManifest';
import { AreaSelectorView } from './components/AreaSelectorView';
import { GlobalHud } from './components/GlobalHud';
import { ParkHub } from './components/ParkHub';
import { UrsinhoBento } from './components/UrsinhoBento';
import { useCompactHeight } from './hooks/useCompactHeight';
import { FarmGames } from './components/games/FarmGames';
import { HouseGames } from './components/games/HouseGames';
import { KitchenGames } from './components/games/KitchenGames';
import { MusicGames } from './components/games/MusicGames';
import { StoriesGames } from './components/games/StoriesGames';
import { ToyboxGames } from './components/games/ToyboxGames';
import { TreehouseGames } from './components/games/TreehouseGames';
import { BACKDROPS, type AreaId, type MinigameId } from './types/game';

const STORAGE_KEY = 'ursinho_bento_completed_v1';

function loadCompleted(): Set<MinigameId> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as MinigameId[];
    return new Set(arr);
  } catch {
    return new Set();
  }
}

export function App() {
  const [started, setStarted] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [activeArea, setActiveArea] = useState<AreaId | null>(null);
  const [activeMinigame, setActiveMinigame] = useState<MinigameId | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [repeatTrigger, setRepeatTrigger] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<MinigameId>>(() => loadCompleted());
  const compact = useCompactHeight();

  useEffect(() => {
    const unsub = soundEngine.onSpeakChange(setIsSpeaking);
    soundEngine.preloadVoices(VOICE_ENTRIES.slice(0, 12).map((v) => v.id));
    return unsub;
  }, []);

  const handleStart = () => {
    soundEngine.unlock();
    soundEngine.playCelebration();
    setStarted(true);
  };

  const handleSelectArea = (areaId: AreaId) => {
    soundEngine.stopSpeech();
    setRepeatTrigger(0);
    setIsFirstVisit(false);
    setActiveArea(areaId);
    setActiveMinigame(null);
  };

  const handleSelectMinigame = (mgId: MinigameId) => {
    soundEngine.stopSpeech();
    setRepeatTrigger(0);
    setActiveMinigame(mgId);
  };

  const handleExitToPark = () => {
    soundEngine.stopSpeech();
    soundEngine.stopMusicLoop();
    soundEngine.stopPouring();
    setRepeatTrigger(0);
    setActiveMinigame(null);
    setActiveArea(null);
  };

  const handleCompleteMinigame = useCallback((id: MinigameId) => {
    setCompletedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  if (!started) {
    return (
      <main className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-[#EAF6FF]">
        <img
          src={BACKDROPS.hub}
          alt="O Parque do Ursinho Bento"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#FFFBF2]/30" />

        <div className="relative z-10 flex flex-col items-center gap-6 short:gap-3 rounded-[3rem] short:rounded-[2rem] bg-[#FFFBF2]/95 px-12 py-10 short:px-8 short:py-4 shadow-2xl ring-8 short:ring-4 ring-white animate-pop-in">
          <UrsinhoBento size={compact ? 118 : 210} waving mood="happy" />
          <h1 className="font-display text-4xl sm:text-5xl short:text-2xl font-bold tracking-tight text-[#7C431E] text-center">
            O Parque do Ursinho Bento
          </h1>
          <button
            type="button"
            onClick={handleStart}
            aria-label="Começar a brincar"
            className="flex h-24 w-56 short:h-14 short:w-44 cursor-pointer items-center justify-center gap-3 short:gap-2 rounded-full bg-[#16A34A] text-white shadow-xl ring-4 ring-white transition-transform hover:scale-105 active:scale-95 touch-none"
          >
            <Play className="h-12 w-12 short:h-7 short:w-7 fill-white" />
            <span className="font-display text-3xl short:text-2xl font-bold">Brincar!</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#EAF6FF]">
      <GlobalHud
        activeArea={activeArea}
        activeMinigame={activeMinigame}
        isSpeaking={isSpeaking}
        onExitToPark={handleExitToPark}
        onSelectMinigame={handleSelectMinigame}
        onRepeatInstruction={() => setRepeatTrigger((n) => n + 1)}
        completedIds={completedIds}
      />

      {!activeArea && (
        <ParkHub
          isFirstVisit={isFirstVisit}
          isSpeaking={isSpeaking}
          onSelectArea={handleSelectArea}
          completedIds={completedIds}
          repeatTrigger={repeatTrigger}
        />
      )}

      {activeArea && !activeMinigame && (
        <AreaSelectorView
          areaId={activeArea}
          isSpeaking={isSpeaking}
          completedIds={completedIds}
          onSelectMinigame={handleSelectMinigame}
          repeatTrigger={repeatTrigger}
        />
      )}

      {activeArea === 'treehouse' && activeMinigame && (
        <TreehouseGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}

      {activeArea === 'kitchen' && activeMinigame && (
        <KitchenGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}

      {activeArea === 'toybox' && activeMinigame && (
        <ToyboxGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}

      {activeArea === 'farm' && activeMinigame && (
        <FarmGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}

      {activeArea === 'house' && activeMinigame && (
        <HouseGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}

      {activeArea === 'stories' && activeMinigame && (
        <StoriesGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}

      {activeArea === 'music' && activeMinigame && (
        <MusicGames
          minigameId={activeMinigame}
          repeatTrigger={repeatTrigger}
          onComplete={handleCompleteMinigame}
        />
      )}
    </main>
  );
}

export default App;
