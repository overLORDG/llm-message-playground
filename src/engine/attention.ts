import {
  AttentionData,
  AttentionHead,
  EmbeddingVector,
  LayerRepresentation,
  QKVSample,
  Token,
} from '../types';

function softmaxRow(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => Number((e / sum).toFixed(3)));
}

function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function buildHead(
  id: number,
  name: string,
  focusDescription: string,
  tokens: Token[],
  embeddings: EmbeddingVector[],
  mode: 'semantic' | 'syntax' | 'topic'
): AttentionHead {
  const n = tokens.length;
  const rawScores: number[][] = [];
  const weights: number[][] = [];

  for (let i = 0; i < n; i++) {
    const rowScores: number[] = [];
    for (let j = 0; j < n; j++) {
      const ti = tokens[i];
      const tj = tokens[j];
      const ei = embeddings[i]?.values ?? [0.5];
      const ej = embeddings[j]?.values ?? [0.5];

      let score = dotProduct(ei, ej) * 1.4;

      if (mode === 'semantic') {
        if (tj.category === 'concept' || tj.category === 'entity') score += 0.9;
        if (tj.isPunctuation || tj.category === 'syntax') score -= 0.65;
        if (i !== j && ti.category === 'action' && (tj.category === 'concept' || tj.category === 'entity')) {
          score += 0.85;
        }
        // Subword pieces strongly attend to their root word
        if (ti.isSubword && j === i - 1) score += 1.4;
        if (tj.isSubword && i === j - 1) score += 1.1;
      } else if (mode === 'syntax') {
        const dist = Math.abs(i - j);
        score += Math.max(0, 1.3 - dist * 0.35);
        if (i === j) score += 0.4;
      } else {
        // topic / global context
        if (tj.category === 'concept') score += 1.25;
        if (ti.isPunctuation && tj.category !== 'punctuation') score += 0.65;
        if (j === 0) score += 0.45; // BOS/intent anchor
      }

      rowScores.push(Number(score.toFixed(2)));
    }
    rawScores.push(rowScores);
    weights.push(softmaxRow(rowScores));
  }

  return { id, name, focusDescription, rawScores, weights };
}

export function generateAttentionData(
  tokens: Token[],
  embeddings: EmbeddingVector[]
): AttentionData {
  if (tokens.length === 0) {
    return { heads: [], qkvSamples: [], layers: [] };
  }

  const heads: AttentionHead[] = [
    buildHead(
      1,
      'Head 1 · Meaning & Topic',
      'Connects action words and questions to the key topic nouns (like "black" ↔ "hole").',
      tokens,
      embeddings,
      'semantic'
    ),
    buildHead(
      2,
      'Head 2 · Neighbor & Grammar',
      'Focuses on adjacent tokens and subword pieces so fragments stay glued together.',
      tokens,
      embeddings,
      'syntax'
    ),
    buildHead(
      3,
      'Head 3 · Global Intent',
      'Links the overall question intent ("Explain", "Why", "How") with the core subject.',
      tokens,
      embeddings,
      'topic'
    ),
  ];

  const qkvSamples: QKVSample[] = tokens.map((token, idx) => {
    const emb = embeddings[idx]?.values ?? [0.4, 0.3, 0.5, 0.2];
    const q = emb.slice(0, 4).map((v, k) => Number(Math.min(0.99, v * 0.85 + (k === 1 ? 0.18 : 0.05)).toFixed(2)));
    const k = emb.slice(0, 4).map((v, idxK) => Number(Math.min(0.99, v * 0.9 + (idxK === 0 ? 0.12 : 0.02)).toFixed(2)));
    const v = emb.slice(0, 4).map((val, idxV) => Number(Math.min(0.99, val * 0.78 + (idxV === 2 ? 0.2 : 0.08)).toFixed(2)));
    return {
      tokenIndex: token.index,
      tokenText: token.displayText,
      query: q,
      key: k,
      value: v,
    };
  });

  const conceptTokens = tokens
    .filter((t) => t.category === 'concept' || t.category === 'entity')
    .map((t) => t.displayText.replace('·', ''));
  const subjectLabel = conceptTokens.slice(0, 2).join(' ') || 'the prompt';

  const layers: LayerRepresentation[] = [
    {
      layerIndex: 1,
      layerName: 'Early Layers (1–4)',
      focusArea: 'Local grammar & subword glue',
      summary: `Reassembles subword tokens and identifies parts of speech across "${subjectLabel}".`,
      salienceByToken: tokens.map((t) => (t.isSubword || t.category === 'syntax' ? 0.82 : 0.48)),
    },
    {
      layerIndex: 2,
      layerName: 'Middle Layers (5–16)',
      focusArea: 'Concept & relationship binding',
      summary: `Connects the user's intent to key concepts (${subjectLabel}) and recalls learned factual associations.`,
      salienceByToken: tokens.map((t) =>
        t.category === 'concept' || t.category === 'entity' ? 0.94 : t.category === 'action' ? 0.72 : 0.34
      ),
    },
    {
      layerIndex: 3,
      layerName: 'Deep Layers (17–32+)',
      focusArea: 'Response planning & next-token synthesis',
      summary: `Shapes the combined context vector so the final prediction head knows how to begin answering.`,
      salienceByToken: tokens.map((t, idx) =>
        idx === tokens.length - 1 ? 0.96 : t.category === 'concept' ? 0.88 : 0.5
      ),
    },
  ];

  return { heads, qkvSamples, layers };
}
