import { describe, expect, it } from 'vitest';
import { tokenizeEducational } from './tokenizer';
import { generateEmbeddings } from './embeddings';
import { generateAttentionData } from './attention';
import { computeProbabilities } from './probability';
import { buildSimulation, STAGE_METADATA } from './simulation';

describe('AI Message Journey educational engine', () => {
  it('tokenizes text into subword-aware tokens with deterministic IDs', () => {
    const first = tokenizeEducational('Explain how black holes work.');
    const second = tokenizeEducational('Explain how black holes work.');

    expect(first.naiveWordCount).toBe(5);
    expect(first.tokens.length).toBeGreaterThan(first.naiveWordCount);
    expect(first.tokens.map((t) => t.id)).toEqual(second.tokens.map((t) => t.id));
    expect(first.tokens.some((t) => t.isSubword)).toBe(true);
    expect(first.tokens.some((t) => t.isPunctuation)).toBe(true);
  });

  it('generates embeddings with matching length and valid 2D coordinates', () => {
    const { tokens } = tokenizeEducational('Explain how black holes work.');
    const embeddings = generateEmbeddings(tokens);

    expect(embeddings).toHaveLength(tokens.length);
    for (const emb of embeddings) {
      expect(emb.values).toHaveLength(6);
      expect(emb.projected2D.x).toBeGreaterThanOrEqual(0);
      expect(emb.projected2D.x).toBeLessThanOrEqual(1);
      expect(emb.projected2D.y).toBeGreaterThanOrEqual(0);
      expect(emb.projected2D.y).toBeLessThanOrEqual(1);
    }
  });

  it('computes normalized attention weights per row across 3 heads', () => {
    const { tokens } = tokenizeEducational('Explain how black holes work.');
    const embeddings = generateEmbeddings(tokens);
    const attention = generateAttentionData(tokens, embeddings);

    expect(attention.heads).toHaveLength(3);
    expect(attention.layers).toHaveLength(3);
    for (const head of attention.heads) {
      expect(head.weights).toHaveLength(tokens.length);
      for (const row of head.weights) {
        const sum = row.reduce((a, b) => a + b, 0);
        expect(sum).toBeCloseTo(1, 1);
      }
    }
  });

  it('adjusts probability distribution sharply when temperature changes', () => {
    const logits = [
      { token: 'A', logit: 4.8 },
      { token: 'Black', logit: 3.9 },
      { token: 'The', logit: 3.1 },
      { token: 'Space', logit: 2.0 },
    ];

    const lowTemp = computeProbabilities(logits, 0.2, 0.9, 'temperature', 0);
    const highTemp = computeProbabilities(logits, 1.8, 0.9, 'temperature', 0);

    // At low temperature, top token dominates far more than at high temperature
    expect(lowTemp[0].probability).toBeGreaterThan(highTemp[0].probability);
    expect(lowTemp.filter((c) => c.isSelected)).toHaveLength(1);
    expect(highTemp.filter((c) => c.isSelected)).toHaveLength(1);

    const totalLow = lowTemp.reduce((s, c) => s + c.probability, 0);
    expect(totalLow).toBeCloseTo(1, 4);
  });

  it('builds a full 9-stage simulation for both curated and custom messages', () => {
    expect(STAGE_METADATA).toHaveLength(9);

    const blackHoleSim = buildSimulation('Explain how black holes work.');
    expect(blackHoleSim.generationSteps.length).toBeGreaterThan(10);
    expect(blackHoleSim.finalResponse).toContain('event horizon');

    const customSim = buildSimulation('Tell me about ocean tides!');
    expect(customSim.tokens.length).toBeGreaterThan(3);
    expect(customSim.generationSteps.length).toBeGreaterThan(10);
    expect(customSim.finalResponse).toContain('ocean tides');
  });
});
