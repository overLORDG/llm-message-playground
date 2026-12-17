import { ProbabilityCandidate, SamplingStrategy } from '../types';

/**
 * Applies temperature scaling and softmax to raw educational logits,
 * then highlights top-p nucleus candidates and picks a deterministic or
 * temperature-sensitive simulated next token.
 */
export function computeProbabilities(
  candidates: { token: string; logit: number }[],
  temperature: number,
  topP: number,
  strategy: SamplingStrategy,
  stepSeed = 0
): ProbabilityCandidate[] {
  if (candidates.length === 0) return [];

  const safeTemp = Math.max(0.05, temperature);
  const scaled = candidates.map((c) => c.logit / safeTemp);
  const maxLogit = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxLogit));
  const sumExp = exps.reduce((a, b) => a + b, 0);

  const withProb = candidates.map((c, idx) => ({
    token: c.token,
    logit: c.logit,
    probability: exps[idx] / sumExp,
    inTopP: false,
    isSelected: false,
  }));

  // Sort descending for clean visualization & cumulative top-p marking
  withProb.sort((a, b) => b.probability - a.probability);

  let cumulative = 0;
  for (let i = 0; i < withProb.length; i++) {
    cumulative += withProb[i].probability;
    withProb[i].inTopP = i === 0 || cumulative - withProb[i].probability < topP;
  }

  // Deterministic educational selection rule that responds visibly to temperature & strategy:
  let selectedIndex = 0;
  if (strategy === 'greedy' || safeTemp <= 0.35) {
    selectedIndex = 0;
  } else {
    const pool = withProb.filter((c) => (strategy === 'top_p' ? c.inTopP : true));
    // As temperature rises above 1.0, allow lower-ranked candidates to win deterministically
    const pseudoRoll =
      ((Math.sin((stepSeed + 1) * 43.17 + safeTemp * 7.3) + 1) / 2) *
      Math.min(1, (safeTemp - 0.35) / 1.4);

    let running = 0;
    const poolSum = pool.reduce((acc, item) => acc + item.probability, 0);
    const target = pseudoRoll * poolSum;

    for (let i = 0; i < pool.length; i++) {
      running += pool[i].probability;
      if (running >= target) {
        selectedIndex = i;
        break;
      }
    }
  }

  withProb[selectedIndex].isSelected = true;
  return withProb;
}
