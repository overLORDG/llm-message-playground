import { create } from 'zustand';
import { buildSimulation } from '../engine/simulation';
import {
  ChatMessage,
  DeepDiveTarget,
  ExplanationLevel,
  PlayMode,
  SamplingStrategy,
  SimulationData,
  StageId,
  ThemeMode,
} from '../types';

interface SimulationState {
  inputText: string;
  submittedMessage: string;
  simulation: SimulationData;
  chatHistory: ChatMessage[];
  deliveredForRunId: number;
  runId: number;

  currentStage: StageId;
  isPlaying: boolean;
  playMode: PlayMode;
  animationSpeed: number; // 0.5 to 2.5
  generationSpeed: number; // 0.5 to 3.0

  temperature: number; // 0.1 to 2.0
  topP: number; // 0.2 to 1.0
  samplingStrategy: SamplingStrategy;

  theme: ThemeMode;
  explanationLevel: ExplanationLevel;

  selectedTokenIndex: number;
  selectedAttentionHead: number;
  selectedLayer: number;
  deepDiveTarget: DeepDiveTarget;
  generationStepIndex: number;

  // Actions
  setInputText: (text: string) => void;
  submitMessage: (message?: string, autoPlay?: boolean) => void;
  selectExample: (prompt: string) => void;

  goToStage: (stage: StageId) => void;
  nextStage: () => void;
  prevStage: () => void;
  play: () => void;
  pause: () => void;
  replay: () => void;

  setPlayMode: (mode: PlayMode) => void;
  setAnimationSpeed: (speed: number) => void;
  setGenerationSpeed: (speed: number) => void;
  setTemperature: (temp: number) => void;
  setTopP: (topP: number) => void;
  setSamplingStrategy: (strategy: SamplingStrategy) => void;
  toggleTheme: () => void;
  setExplanationLevel: (level: ExplanationLevel) => void;

  setSelectedTokenIndex: (index: number) => void;
  setSelectedAttentionHead: (headIndex: number) => void;
  setSelectedLayer: (layerIndex: number) => void;
  openDeepDive: (target: Exclude<DeepDiveTarget, null>) => void;
  closeDeepDive: () => void;

  setGenerationStepIndex: (step: number) => void;
  advanceGenerationStep: () => boolean;
  markDeliveredInChat: () => void;
}

const INITIAL_PROMPT = 'Explain how black holes work.';
const initialSim = buildSimulation(INITIAL_PROMPT);

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  inputText: INITIAL_PROMPT,
  submittedMessage: INITIAL_PROMPT,
  simulation: initialSim,
  chatHistory: [
    {
      id: 'init-user',
      role: 'user',
      content: INITIAL_PROMPT,
      timestamp: 'Now',
    },
  ],
  deliveredForRunId: 0,
  runId: 1,

  currentStage: 1,
  isPlaying: false,
  playMode: 'step',
  animationSpeed: 1,
  generationSpeed: 1,

  temperature: 0.7,
  topP: 0.9,
  samplingStrategy: 'temperature',

  theme: 'dark',
  explanationLevel: 'beginner',

  selectedTokenIndex: 2, // "black" in default prompt
  selectedAttentionHead: 0,
  selectedLayer: 1,
  deepDiveTarget: null,
  generationStepIndex: 1,

  setInputText: (text) => set({ inputText: text }),

  submitMessage: (message, autoPlay = true) => {
    const state = get();
    const text = (message ?? state.inputText).trim();
    if (!text) return;

    const sim = buildSimulation(text);
    const nextRunId = state.runId + 1;

    set({
      inputText: text,
      submittedMessage: text,
      simulation: sim,
      runId: nextRunId,
      currentStage: 1,
      isPlaying: autoPlay,
      playMode: autoPlay ? 'auto' : 'step',
      deepDiveTarget: null,
      selectedTokenIndex: Math.min(2, Math.max(0, sim.tokens.length - 1)),
      generationStepIndex: 1,
      chatHistory: [
        {
          id: `user-${nextRunId}`,
          role: 'user',
          content: text,
          timestamp: nowTime(),
        },
      ],
    });
  },

  selectExample: (prompt) => {
    get().submitMessage(prompt, true);
  },

  goToStage: (stage) => {
    set((state) => ({
      currentStage: stage,
      deepDiveTarget: stage === 5 ? state.deepDiveTarget : null,
      generationStepIndex:
        stage === 8 ? Math.max(1, state.generationStepIndex) : state.generationStepIndex,
    }));
    if (stage === 9) {
      get().markDeliveredInChat();
    }
  },

  nextStage: () => {
    const { currentStage, markDeliveredInChat } = get();
    if (currentStage < 9) {
      const next = (currentStage + 1) as StageId;
      set({
        currentStage: next,
        deepDiveTarget: null,
      });
      if (next === 9) {
        markDeliveredInChat();
      }
    } else {
      set({ isPlaying: false, playMode: 'step' });
    }
  },

  prevStage: () => {
    const { currentStage } = get();
    if (currentStage > 1) {
      set({
        currentStage: (currentStage - 1) as StageId,
        isPlaying: false,
        playMode: 'step',
        deepDiveTarget: null,
      });
    }
  },

  play: () => {
    const { currentStage } = get();
    if (currentStage === 9) {
      get().replay();
      return;
    }
    set({ isPlaying: true, playMode: 'auto', deepDiveTarget: null });
  },

  pause: () => set({ isPlaying: false, playMode: 'step' }),

  replay: () => {
    const { submittedMessage } = get();
    get().submitMessage(submittedMessage, true);
  },

  setPlayMode: (mode) => {
    if (mode === 'auto') {
      set({ playMode: 'auto', isPlaying: true, deepDiveTarget: null });
    } else if (mode === 'deep-dive') {
      set({
        playMode: 'deep-dive',
        isPlaying: false,
        currentStage: 5,
        deepDiveTarget: 'self-attention',
      });
    } else {
      set({ playMode: 'step', isPlaying: false });
    }
  },

  setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
  setGenerationSpeed: (generationSpeed) => set({ generationSpeed }),
  setTemperature: (temperature) => set({ temperature }),
  setTopP: (topP) => set({ topP }),
  setSamplingStrategy: (samplingStrategy) => set({ samplingStrategy }),

  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

  setExplanationLevel: (explanationLevel) => set({ explanationLevel }),

  setSelectedTokenIndex: (selectedTokenIndex) => set({ selectedTokenIndex }),
  setSelectedAttentionHead: (selectedAttentionHead) => set({ selectedAttentionHead }),
  setSelectedLayer: (selectedLayer) => set({ selectedLayer }),

  openDeepDive: (target) =>
    set({
      isPlaying: false,
      playMode: 'deep-dive',
      deepDiveTarget: target,
    }),

  closeDeepDive: () =>
    set({
      deepDiveTarget: null,
      playMode: 'step',
    }),

  setGenerationStepIndex: (generationStepIndex) => set({ generationStepIndex }),

  advanceGenerationStep: () => {
    const { generationStepIndex, simulation } = get();
    const total = simulation.generationSteps.length;
    if (generationStepIndex < total) {
      set({ generationStepIndex: generationStepIndex + 1 });
      return true;
    }
    return false;
  },

  markDeliveredInChat: () => {
    const { runId, deliveredForRunId, simulation, chatHistory } = get();
    if (deliveredForRunId === runId) return;
    const withoutOldAssistant = chatHistory.filter((m) => m.role !== 'assistant');
    set({
      deliveredForRunId: runId,
      chatHistory: [
        ...withoutOldAssistant,
        {
          id: `assistant-${runId}`,
          role: 'assistant',
          content: simulation.finalResponse,
          timestamp: nowTime(),
        },
      ],
    });
  },
}));
