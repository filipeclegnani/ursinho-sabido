import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import type { VoiceId } from '../audio/voiceManifest';

interface UseMinigameLoopOptions {
  introVoice: VoiceId;
  introVoices?: VoiceId[];
  repeatVoice?: VoiceId;
  hintVoice: VoiceId;
  inactivityMs?: number;
  autoAdvanceMs?: number;
  onNextRound?: () => void;
}

export function useMinigameLoop({
  introVoice,
  introVoices,
  repeatVoice,
  hintVoice,
  inactivityMs = 7000,
  autoAdvanceMs = 2300,
  onNextRound,
}: UseMinigameLoopOptions) {
  const [showHint, setShowHint] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [round, setRound] = useState(1);

  const hintTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const celebratingRef = useRef(false);
  const hintVoiceRef = useRef(hintVoice);
  const repeatVoiceRef = useRef(repeatVoice || introVoice);
  const introVoiceRef = useRef(introVoice);

  hintVoiceRef.current = hintVoice;
  repeatVoiceRef.current = repeatVoice || introVoice;
  introVoiceRef.current = introVoice;
  celebratingRef.current = celebrating;

  const clearTimers = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const resetInactivity = useCallback(() => {
    setShowHint(false);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    if (celebratingRef.current) return;

    hintTimerRef.current = window.setTimeout(() => {
      if (celebratingRef.current) return;
      setShowHint(true);
      void soundEngine.speak(hintVoiceRef.current);
    }, inactivityMs);
  }, [inactivityMs]);

  const introKey = introVoices ? introVoices.join('|') : introVoice;

  useEffect(() => {
    if (introVoices && introVoices.length > 0) {
      void soundEngine.speakSequence(introVoices, 160);
    } else {
      void soundEngine.speak(introVoice);
    }
    resetInactivity();
    return () => {
      clearTimers();
      soundEngine.stopSpeech();
    };
  }, [introKey, round, clearTimers, resetInactivity]);

  const handleRepeat = useCallback(() => {
    soundEngine.playTap();
    resetInactivity();
    const v = Math.random() > 0.45 ? repeatVoiceRef.current : introVoiceRef.current;
    void soundEngine.speak(v);
  }, [resetInactivity]);

  const triggerCelebration = useCallback(
    (voiceIds?: VoiceId[]) => {
      clearTimers();
      setShowHint(false);
      setCelebrating(true);
      celebratingRef.current = true;
      soundEngine.playCelebration();

      if (voiceIds && voiceIds.length > 0) {
        void soundEngine.speakSequence(voiceIds);
      } else {
        const praises: VoiceId[] = ['praise_1', 'praise_2', 'praise_3', 'praise_4', 'praise_5'];
        const pick = praises[Math.floor(Math.random() * praises.length)];
        void soundEngine.speak(pick);
      }

      advanceTimerRef.current = window.setTimeout(() => {
        setCelebrating(false);
        celebratingRef.current = false;
        setRound((r) => r + 1);
        onNextRound?.();
      }, autoAdvanceMs);
    },
    [autoAdvanceMs, clearTimers, onNextRound]
  );

  return {
    round,
    showHint,
    celebrating,
    resetInactivity,
    handleRepeat,
    triggerCelebration,
  };
}
