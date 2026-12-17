import { create } from 'zustand';
import { buildMinimalSimulation } from '../engine/playgroundEngine';
import {
  CameraPhase,
  CreativityPreset,
  PlaygroundSimulation,
  StageId,
  ThemeMode,
} from '../types';

interface PlaygroundState {
  inputText: string;
  submittedMessage: string;
  simulation: PlaygroundSimulation;
  deliveredRunId: number;
  runId: number;
  launchPulseId: number;

  currentStage: StageId;
  cameraPhase: CameraPhase;
  pendingTargetStage: StageId | null;

  isPlaying: boolean;
  speed: number;
  creativity: CreativityPreset;
  theme: ThemeMode;

  selectedTokenIndex: number;
  generationCount: number;
  showMathModal: boolean;

  // Actions
  setInputText: (text: string) => void;
  launchMessage: (message?: string, autoPlay?: boolean) => void;

  zoomToStage: (stage: StageId) => void;
  zoomOutToOverview: () => void;
  completeOverviewGlide: () => void;

  nextStep: () => void;
  prevStep: () => void;
  playJourney: () => void;
  pauseJourney: () => void;
  replayJourney: () => void;

  setSpeed: (speed: number) => void;
  cycleSpeed: () => void;
  cycleCreativity: () => void;
  toggleTheme: () => void;
  setSelectedTokenIndex: (idx: number) => void;
  advanceGeneration: () => boolean;
  resetGeneration: () => void;
  setShowMathModal: (open: boolean) => void;
  markDelivered: () => void;
}

const INITIAL_PROMPT = 'Explain how black holes work.';

export const usePlaygroundStore = create<PlaygroundState>((set, get) => ({
  inputText: INITIAL_PROMPT,
  submittedMessage: INITIAL_PROMPT,
  simulation: buildMinimalSimulation(INITIAL_PROMPT),
  deliveredRunId: 0,
  runId: 1,
  launchPulseId: 1,

  currentStage: 1,
  cameraPhase: 'inside',
  pendingTargetStage: null,

  isPlaying: false,
  speed: 1,
  creativity: 'balanced',
  theme: 'dark',

  selectedTokenIndex: 2,
  generationCount: 1,
  showMathModal: false,

  setInputText: (inputText) => set({ inputText }),

  launchMessage: (message, autoPlay = true) => {
    const state = get();
    const clean = (message ?? state.inputText).trim();
    if (!clean) return;

    const sim = buildMinimalSimulation(clean);
    const nextRunId = state.runId + 1;

    set({
      inputText: clean,
      submittedMessage: clean,
      simulation: sim,
      runId: nextRunId,
      launchPulseId: state.launchPulseId + 1,
      currentStage: 1,
      cameraPhase: 'overview',
      pendingTargetStage: 1,
      isPlaying: autoPlay,
      selectedTokenIndex: Math.min(2, Math.max(0, sim.tokens.length - 1)),
      generationCount: 1,
      showMathModal: false,
    });
  },

  zoomToStage: (stage) => {
    const { currentStage, cameraPhase, markDelivered } = get();
    if (stage === currentStage && cameraPhase === 'inside') return;

    if (cameraPhase === 'inside') {
      // Zoom out first, glide to target, then zoom in!
      set({
        cameraPhase: 'overview',
        pendingTargetStage: stage,
        showMathModal: false,
      });
    } else {
      set({
        currentStage: stage,
        cameraPhase: 'inside',
        pendingTargetStage: null,
        showMathModal: false,
      });
      if (stage === 9) markDelivered();
    }
  },

  zoomOutToOverview: () => {
    set({
      cameraPhase: 'overview',
      pendingTargetStage: null,
      isPlaying: false,
      showMathModal: false,
    });
  },

  completeOverviewGlide: () => {
    const { pendingTargetStage, markDelivered } = get();
    if (pendingTargetStage === null) return;
    set({
      currentStage: pendingTargetStage,
      cameraPhase: 'inside',
      pendingTargetStage: null,
      generationCount: pendingTargetStage === 8 ? 1 : get().generationCount,
    });
    if (pendingTargetStage === 9) {
      markDelivered();
    }
  },

  nextStep: () => {
    const { currentStage, cameraPhase, zoomToStage } = get();
    if (cameraPhase === 'overview') {
      zoomToStage(currentStage);
      return;
    }
    if (currentStage < 9) {
      zoomToStage((currentStage + 1) as StageId);
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { currentStage, zoomToStage } = get();
    set({ isPlaying: false });
    if (currentStage > 1) {
      zoomToStage((currentStage - 1) as StageId);
    }
  },

  playJourney: () => {
    const { currentStage, cameraPhase } = get();
    if (currentStage === 9 && cameraPhase === 'inside') {
      get().replayJourney();
      return;
    }
    if (cameraPhase === 'overview') {
      set({ isPlaying: true, pendingTargetStage: currentStage });
    } else {
      set({ isPlaying: true });
    }
  },

  pauseJourney: () => set({ isPlaying: false }),

  replayJourney: () => {
    get().launchMessage(get().submittedMessage, true);
  },

  setSpeed: (speed) => set({ speed }),

  cycleSpeed: () =>
    set((s) => {
      const steps = [0.5, 1, 1.5, 2];
      const idx = steps.indexOf(s.speed);
      return { speed: steps[(idx + 1) % steps.length] };
    }),

  cycleCreativity: () =>
    set((s) => ({
      creativity:
        s.creativity === 'focused'
          ? 'balanced'
          : s.creativity === 'balanced'
            ? 'wild'
            : 'focused',
    })),

  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

  setSelectedTokenIndex: (selectedTokenIndex) => set({ selectedTokenIndex }),

  advanceGeneration: () => {
    const { generationCount, simulation } = get();
    if (generationCount < simulation.generatedTokens.length) {
      set({ generationCount: generationCount + 1 });
      return true;
    }
    return false;
  },

  resetGeneration: () => set({ generationCount: 1 }),

  setShowMathModal: (showMathModal) => set({ showMathModal }),

  markDelivered: () => {
    const { runId } = get();
    set({ deliveredRunId: runId });
  },
}));
