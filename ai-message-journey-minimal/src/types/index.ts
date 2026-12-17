export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type CameraPhase = 'overview' | 'inside';
export type CreativityPreset = 'focused' | 'balanced' | 'wild';
export type ThemeMode = 'dark' | 'light';

export interface PlaygroundToken {
  index: number;
  text: string;
  displayText: string;
  id: number;
  color: string;
  isSubword: boolean;
  isPunctuation: boolean;
  category: 'concept' | 'action' | 'modifier' | 'entity' | 'syntax' | 'punctuation';
  xy: { x: number; y: number }; // 0..1 inside Meaning Galaxy
  neighbors: string[];
}

export interface AttentionLink {
  targetIndex: number;
  weight: number; // 0..1
}

export interface StageStory {
  id: StageId;
  shortTitle: string;
  curiosityTitle: string;
  curiosityBite: string;
  secretMathTitle: string;
  secretMathFormula?: string;
  secretMathNote: string;
  accentColor: string;
}

export interface ProbabilityOption {
  token: string;
  logit: number;
  probability: number;
  isSelected: boolean;
}

export interface PlaygroundSimulation {
  userMessage: string;
  tokens: PlaygroundToken[];
  attentionMatrix: number[][];
  firstTokenLogits: { token: string; logit: number }[];
  generatedTokens: string[];
  finalResponse: string;
}
