export type StageId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type PlayMode = 'step' | 'auto' | 'deep-dive';
export type ExplanationLevel = 'beginner' | 'technical';
export type ThemeMode = 'dark' | 'light';
export type SamplingStrategy = 'temperature' | 'top_p' | 'greedy';

export type DeepDiveTarget =
  | 'input-embeddings'
  | 'positional'
  | 'qkv'
  | 'self-attention'
  | 'residual-norm'
  | 'ffn'
  | 'transformer-stack'
  | null;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export interface RequestBlock {
  id: string;
  role: 'system' | 'developer' | 'history' | 'tool' | 'user';
  label: string;
  preview: string;
  color: string;
  optional?: boolean;
}

export interface Token {
  index: number;
  text: string;
  displayText: string;
  id: number;
  color: string;
  isSubword: boolean;
  isPunctuation: boolean;
  byteLength: number;
  category: 'concept' | 'action' | 'modifier' | 'entity' | 'syntax' | 'punctuation';
}

export interface EmbeddingDimension {
  label: string;
  value: number;
}

export interface EmbeddingVector {
  tokenIndex: number;
  tokenText: string;
  values: number[];
  dimensions: EmbeddingDimension[];
  projected2D: { x: number; y: number };
  magnitude: number;
  nearestNeighbors: string[];
}

export interface AnchorConcept {
  word: string;
  x: number;
  y: number;
  cluster: 'science' | 'language' | 'abstract' | 'everyday';
}

export interface AttentionHead {
  id: number;
  name: string;
  focusDescription: string;
  weights: number[][]; // [queryTokenIdx][keyTokenIdx], rows sum to 1
  rawScores: number[][];
}

export interface QKVSample {
  tokenIndex: number;
  tokenText: string;
  query: number[];
  key: number[];
  value: number[];
}

export interface LayerRepresentation {
  layerIndex: number;
  layerName: string;
  focusArea: string;
  summary: string;
  salienceByToken: number[];
}

export interface AttentionData {
  heads: AttentionHead[];
  qkvSamples: QKVSample[];
  layers: LayerRepresentation[];
}

export interface ProbabilityCandidate {
  token: string;
  logit: number;
  probability: number;
  inTopP: boolean;
  isSelected: boolean;
}

export interface GenerationStep {
  stepIndex: number;
  prefix: string;
  nextToken: string;
  candidates: { token: string; logit: number }[];
}

export interface StageMetadata {
  id: StageId;
  shortTitle: string;
  title: string;
  oneLineBeginner: string;
  detailedBeginner: string;
  detailedTechnical: string;
  technicalTerm: string;
  formula?: string;
  formulaLabel?: string;
  analogy: string;
  accuracyNote: string;
  accentColor: string;
}

export interface ExamplePrompt {
  id: string;
  label: string;
  prompt: string;
  category: string;
}

export interface SimulationData {
  userMessage: string;
  requestBlocks: RequestBlock[];
  tokens: Token[];
  naiveWordCount: number;
  embeddings: EmbeddingVector[];
  anchorConcepts: AnchorConcept[];
  attention: AttentionData;
  firstTokenCandidates: { token: string; logit: number }[];
  generationSteps: GenerationStep[];
  finalResponse: string;
}
