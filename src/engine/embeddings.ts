import { AnchorConcept, EmbeddingDimension, EmbeddingVector, Token } from '../types';

const DIMENSION_LABELS = [
  'Science / Physics',
  'Action / Intent',
  'Object / Entity',
  'Abstract Concept',
  'Cosmos / Nature',
  'Grammar / Link',
];

export const ANCHOR_CONCEPTS: AnchorConcept[] = [
  { word: 'gravity', x: 0.78, y: 0.24, cluster: 'science' },
  { word: 'star', x: 0.84, y: 0.31, cluster: 'science' },
  { word: 'galaxy', x: 0.88, y: 0.19, cluster: 'science' },
  { word: 'quantum', x: 0.71, y: 0.15, cluster: 'science' },
  { word: 'neuron', x: 0.66, y: 0.36, cluster: 'science' },
  { word: 'explain', x: 0.25, y: 0.28, cluster: 'language' },
  { word: 'describe', x: 0.21, y: 0.35, cluster: 'language' },
  { word: 'story', x: 0.31, y: 0.44, cluster: 'language' },
  { word: 'think', x: 0.39, y: 0.25, cluster: 'abstract' },
  { word: 'meaning', x: 0.45, y: 0.19, cluster: 'abstract' },
  { word: 'coffee', x: 0.22, y: 0.78, cluster: 'everyday' },
  { word: 'guitar', x: 0.34, y: 0.82, cluster: 'everyday' },
  { word: 'bicycle', x: 0.16, y: 0.69, cluster: 'everyday' },
];

const SEMANTIC_OVERRIDES: Record<
  string,
  { dims: number[]; xy: { x: number; y: number }; neighbors: string[] }
> = {
  explain: {
    dims: [0.22, 0.91, 0.14, 0.64, 0.11, 0.32],
    xy: { x: 0.27, y: 0.31 },
    neighbors: ['describe', 'clarify', 'teach'],
  },
  how: {
    dims: [0.18, 0.42, 0.09, 0.55, 0.08, 0.86],
    xy: { x: 0.34, y: 0.56 },
    neighbors: ['why', 'mechanism', 'process'],
  },
  black: {
    dims: [0.64, 0.12, 0.72, 0.48, 0.76, 0.15],
    xy: { x: 0.74, y: 0.33 },
    neighbors: ['dark', 'void', 'hole'],
  },
  hole: {
    dims: [0.79, 0.16, 0.84, 0.51, 0.82, 0.12],
    xy: { x: 0.79, y: 0.29 },
    neighbors: ['gravity', 'singularity', 'space'],
  },
  holes: {
    dims: [0.79, 0.16, 0.84, 0.51, 0.82, 0.12],
    xy: { x: 0.79, y: 0.29 },
    neighbors: ['gravity', 'singularity', 'space'],
  },
  work: {
    dims: [0.38, 0.84, 0.28, 0.62, 0.19, 0.41],
    xy: { x: 0.42, y: 0.45 },
    neighbors: ['operate', 'function', 'behave'],
  },
  sky: {
    dims: [0.61, 0.11, 0.74, 0.33, 0.91, 0.18],
    xy: { x: 0.81, y: 0.39 },
    neighbors: ['atmosphere', 'blue', 'clouds'],
  },
  blue: {
    dims: [0.46, 0.09, 0.58, 0.29, 0.77, 0.21],
    xy: { x: 0.75, y: 0.44 },
    neighbors: ['azure', 'wavelength', 'sky'],
  },
  robot: {
    dims: [0.73, 0.31, 0.89, 0.44, 0.26, 0.14],
    xy: { x: 0.64, y: 0.41 },
    neighbors: ['machine', 'sensor', 'circuit'],
  },
  haiku: {
    dims: [0.12, 0.36, 0.63, 0.71, 0.28, 0.44],
    xy: { x: 0.33, y: 0.49 },
    neighbors: ['poem', 'verse', 'syllable'],
  },
  neur: {
    dims: [0.87, 0.25, 0.69, 0.74, 0.31, 0.19],
    xy: { x: 0.68, y: 0.34 },
    neighbors: ['neuron', 'brain', 'synapse'],
  },
  network: {
    dims: [0.83, 0.29, 0.77, 0.68, 0.24, 0.22],
    xy: { x: 0.65, y: 0.39 },
    neighbors: ['graph', 'layer', 'nodes'],
  },
  learn: {
    dims: [0.54, 0.88, 0.22, 0.79, 0.18, 0.29],
    xy: { x: 0.46, y: 0.31 },
    neighbors: ['adapt', 'train', 'study'],
  },
};

function pseudoRandom01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function generateEmbeddings(tokens: Token[]): EmbeddingVector[] {
  return tokens.map((token) => {
    const clean = token.text.trim().toLowerCase();
    const override = SEMANTIC_OVERRIDES[clean];

    let values: number[];
    let projected2D: { x: number; y: number };
    let nearestNeighbors: string[];

    if (override) {
      values = override.dims;
      projected2D = override.xy;
      nearestNeighbors = override.neighbors;
    } else if (token.isPunctuation) {
      values = [0.05, 0.11, 0.08, 0.19, 0.04, 0.94];
      projected2D = { x: 0.52, y: 0.74 };
      nearestNeighbors = ['comma', 'pause', 'clause'];
    } else if (token.category === 'syntax') {
      const n = pseudoRandom01(token.id);
      values = [0.12, 0.21, 0.14, 0.28, 0.09, 0.82 + n * 0.12].map((v) =>
        Number(v.toFixed(2))
      );
      projected2D = {
        x: Number((0.44 + n * 0.16).toFixed(2)),
        y: Number((0.58 + n * 0.14).toFixed(2)),
      };
      nearestNeighbors = ['connector', 'phrase', 'context'];
    } else {
      values = DIMENSION_LABELS.map((_, dimIdx) => {
        const base = pseudoRandom01(token.id + dimIdx * 97);
        const categoryBoost =
          (token.category === 'concept' && dimIdx === 0) ||
          (token.category === 'action' && dimIdx === 1) ||
          (token.category === 'entity' && dimIdx === 2)
            ? 0.25
            : 0;
        return Number(Math.min(0.96, 0.14 + base * 0.68 + categoryBoost).toFixed(2));
      });
      projected2D = {
        x: Number((0.25 + pseudoRandom01(token.id + 11) * 0.55).toFixed(2)),
        y: Number((0.2 + pseudoRandom01(token.id + 29) * 0.55).toFixed(2)),
      };
      nearestNeighbors =
        token.category === 'concept'
          ? ['theory', 'model', 'pattern']
          : token.category === 'action'
            ? ['process', 'transform', 'build']
            : ['word', 'token', 'fragment'];
    }

    const dimensions: EmbeddingDimension[] = DIMENSION_LABELS.map((label, idx) => ({
      label,
      value: values[idx],
    }));

    const magnitude = Number(
      Math.sqrt(values.reduce((sum, v) => sum + v * v, 0)).toFixed(2)
    );

    return {
      tokenIndex: token.index,
      tokenText: token.displayText,
      values,
      dimensions,
      projected2D,
      magnitude,
      nearestNeighbors,
    };
  });
}
