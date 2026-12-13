import { create } from 'zustand';
import type { ReplayDetail, PlaybackSpeed } from '../lib/types';
import { BASE_STEP_INTERVAL_MS } from '../lib/types';
import type { ReplayTimeline } from '../lib/timeline.types';
import { buildReplayTimeline, timelineMoveCount } from '../lib/timeline';

interface ReplayState {
  replay: ReplayDetail | null;
  timeline: ReplayTimeline | null;
  /** Number of steppable moves (0 when the replay cannot be stepped). */
  totalSteps: number;
  currentStep: number;
  isPlaying: boolean;
  playbackSpeed: PlaybackSpeed;
  loading: boolean;
  error: string | null;

  loadReplay: (replay: ReplayDetail) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  goToStep: (step: number) => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  reset: () => void;
}

let playbackTimer: ReturnType<typeof setInterval> | null = null;

function clearPlayback(): void {
  if (playbackTimer !== null) {
    clearInterval(playbackTimer);
    playbackTimer = null;
  }
}

const INITIAL = {
  replay: null,
  timeline: null,
  totalSteps: 0,
  currentStep: 0,
  isPlaying: false,
  playbackSpeed: 1 as PlaybackSpeed,
  loading: false,
  error: null,
};

export const useReplayStore = create<ReplayState>((set, get) => {
  const startTimer = (speed: PlaybackSpeed) => {
    clearPlayback();
    playbackTimer = setInterval(() => {
      const state = get();
      if (!state.replay || !state.isPlaying) {
        clearPlayback();
        return;
      }
      const nextStep = state.currentStep + 1;
      if (nextStep > state.totalSteps) {
        clearPlayback();
        set({ isPlaying: false });
        return;
      }
      set({ currentStep: nextStep });
    }, BASE_STEP_INTERVAL_MS / speed);
  };

  return {
    ...INITIAL,

    loadReplay: (replay: ReplayDetail) => {
      clearPlayback();
      const timeline = buildReplayTimeline(replay);
      set({
        replay,
        timeline,
        totalSteps: timelineMoveCount(timeline),
        currentStep: 0,
        isPlaying: false,
        loading: false,
        error: null,
      });
    },

    play: () => {
      const { replay, currentStep, totalSteps, playbackSpeed } = get();
      if (!replay || totalSteps === 0) return;
      if (currentStep >= totalSteps) set({ currentStep: 0 });
      set({ isPlaying: true });
      startTimer(playbackSpeed);
    },

    pause: () => {
      clearPlayback();
      set({ isPlaying: false });
    },

    togglePlay: () => {
      if (get().isPlaying) get().pause();
      else get().play();
    },

    stepForward: () => {
      const { replay, currentStep, totalSteps } = get();
      if (!replay) return;
      if (currentStep < totalSteps) {
        clearPlayback();
        set({ currentStep: currentStep + 1, isPlaying: false });
      }
    },

    stepBackward: () => {
      const { currentStep } = get();
      if (currentStep > 0) {
        clearPlayback();
        set({ currentStep: currentStep - 1, isPlaying: false });
      }
    },

    goToStep: (step: number) => {
      const { replay, totalSteps } = get();
      if (!replay) return;
      const clamped = Math.max(0, Math.min(step, totalSteps));
      clearPlayback();
      set({ currentStep: clamped, isPlaying: false });
    },

    setSpeed: (speed: PlaybackSpeed) => {
      set({ playbackSpeed: speed });
      if (get().isPlaying) startTimer(speed);
    },

    reset: () => {
      clearPlayback();
      set({ ...INITIAL });
    },
  };
});
