import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Sparkles, ZoomIn, X, Calculator, ArrowUpRight } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';
import { DeepDiveTarget } from '../types';
import { MathFormula } from './MathFormula';

interface BlockInfo {
  id: Exclude<DeepDiveTarget, null>;
  stepNum: number;
  title: string;
  subtitle: string;
  color: string;
  beginnerText: string;
  technicalText: string;
  formula?: string;
}

const TRANSFORMER_BLOCKS: BlockInfo[] = [
  {
    id: 'input-embeddings',
    stepNum: 1,
    title: 'Input Embeddings',
    subtitle: 'Word meaning vectors',
    color: '#22d3ee',
    beginnerText: 'Each token enters as a list of numbers capturing its general meaning.',
    technicalText: 'Dense lookup vectors X ∈ ℝ^(n × d_model) enter the bottom of the Transformer stack.',
    formula: 'X = E[\\text{tokens}] \\in \\mathbb{R}^{n \\times d}',
  },
  {
    id: 'positional',
    stepNum: 2,
    title: 'Positional Information',
    subtitle: 'Adding word order',
    color: '#38bdf8',
    beginnerText: 'Since Transformers read all tokens at once, position signals tag who came 1st, 2nd, and 3rd.',
    technicalText: 'Positional encodings (or rotary embeddings like RoPE in many modern LLMs) inject sequence order.',
    formula: 'H^{(0)} = X + P_{\\text{pos}}',
  },
  {
    id: 'self-attention',
    stepNum: 3,
    title: 'Multi-Head Self-Attention',
    subtitle: 'Tokens share clues (Q, K, V)',
    color: '#a855f7',
    beginnerText: 'Every token sends out a search question (Query), compares against every token’s tag (Key), and collects useful info (Value).',
    technicalText: 'Multiple attention heads project H into Q, K, V subspaces in parallel and compute scaled dot-product attention.',
    formula: '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V',
  },
  {
    id: 'residual-norm',
    stepNum: 4,
    title: 'Residual + LayerNorm',
    subtitle: 'Preserve & stabilize signal',
    color: '#ec4899',
    beginnerText: 'A shortcut ("residual") keeps the original message safe while adding new clues, then LayerNorm keeps numbers balanced.',
    technicalText: 'Skip connections prevent vanishing gradients and LayerNorm/RMSNorm stabilizes activation scale across features.',
    formula: 'Z = \\text{LayerNorm}\\bigl(H + \\text{Sublayer}(H)\\bigr)',
  },
  {
    id: 'ffn',
    stepNum: 5,
    title: 'Feedforward Network (MLP)',
    subtitle: 'Deep pattern thinking',
    color: '#f59e0b',
    beginnerText: 'After sharing clues, each token goes through a mini neural network to process facts and nuances.',
    technicalText: 'A two-layer position-wise neural network (often gated SwiGLU in modern LLMs) transforms each token vector independently.',
    formula: '\\text{FFN}(z) = W_2\\,\\sigma(W_1 z + b_1) + b_2',
  },
  {
    id: 'transformer-stack',
    stepNum: 6,
    title: 'Stacked Transformer Blocks (×L)',
    subtitle: 'Repeated layers of insight',
    color: '#10b981',
    beginnerText: 'This whole cycle repeats dozens of times! Early blocks grasp grammar; deeper blocks grasp big-picture ideas.',
    technicalText: 'Production models stack 24–96+ Transformer blocks; output of block l feeds block l+1.',
    formula: 'H^{(l+1)} = \\text{TransformerBlock}_l\\bigl(H^{(l)}\\bigr)',
  },
];

export function AttentionVisualizer() {
  const [showFormulaInDeepDive, setShowFormulaInDeepDive] = useState(false);

  const simulation = useSimulationStore((s) => s.simulation);
  const selectedTokenIndex = useSimulationStore((s) => s.selectedTokenIndex);
  const setSelectedTokenIndex = useSimulationStore((s) => s.setSelectedTokenIndex);
  const selectedAttentionHead = useSimulationStore((s) => s.selectedAttentionHead);
  const setSelectedAttentionHead = useSimulationStore((s) => s.setSelectedAttentionHead);
  const deepDiveTarget = useSimulationStore((s) => s.deepDiveTarget);
  const openDeepDive = useSimulationStore((s) => s.openDeepDive);
  const closeDeepDive = useSimulationStore((s) => s.closeDeepDive);
  const explanationLevel = useSimulationStore((s) => s.explanationLevel);

  const { tokens, attention } = simulation;
  const heads = attention.heads;
  const activeHead = heads[selectedAttentionHead] ?? heads[0];
  const displayTokens = tokens.slice(0, 9); // Keep matrix readable while supporting long prompts
  const safeTokenIdx = Math.min(selectedTokenIndex, Math.max(0, displayTokens.length - 1));
  const rowWeights = activeHead?.weights[safeTokenIdx] ?? [];
  const qkv = attention.qkvSamples[safeTokenIdx];

  const activeDeepBlock = TRANSFORMER_BLOCKS.find((b) => b.id === deepDiveTarget);

  return (
    <div className="space-y-4">
      {/* Architecture Flow Strip (Click any block to enter Deep Dive Mode) */}
      <div className="rounded-2xl border border-slate-200 dark:border-purple-500/25 bg-white/80 dark:bg-slate-900/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">
            <Layers className="h-4 w-4" />
            Transformer Architecture Flow
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-300">
            <ZoomIn className="h-3.5 w-3.5" />
            Click any block for Deep Dive Mode
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {TRANSFORMER_BLOCKS.map((block, idx) => {
            const isActive = deepDiveTarget === block.id;
            return (
              <motion.button
                key={block.id}
                type="button"
                whileHover={{ y: -2 }}
                onClick={() => openDeepDive(block.id)}
                className={`group relative rounded-xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'ring-2 ring-purple-400 shadow-lg'
                    : 'hover:border-purple-400/60'
                }`}
                style={{
                  borderColor: isActive ? block.color : `${block.color}45`,
                  backgroundColor: `${block.color}12`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: block.color }}
                  >
                    {block.stepNum}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {block.title}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-600 dark:text-slate-300">
                  {block.subtitle}
                </div>
                {idx < TRANSFORMER_BLOCKS.length - 1 && (
                  <motion.span
                    animate={{ opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.2 }}
                    className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 h-2 w-2 rounded-full"
                    style={{ backgroundColor: block.color }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Deep Dive Drawer / Inspector when a Transformer block is clicked */}
      <AnimatePresence>
        {activeDeepBlock && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                borderColor: `${activeDeepBlock.color}66`,
                backgroundColor: `${activeDeepBlock.color}10`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-200">
                      Deep Dive Mode
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {activeDeepBlock.title}
                    </h4>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {explanationLevel === 'beginner'
                      ? activeDeepBlock.beginnerText
                      : activeDeepBlock.technicalText}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeDeepDive}
                  aria-label="Close deep dive"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Extra Q, K, V breakdown for self-attention or qkv deep dive */}
              {(activeDeepBlock.id === 'self-attention' || activeDeepBlock.id === 'qkv') && qkv && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="rounded-xl border border-cyan-400/30 bg-white/70 dark:bg-slate-950/60 p-3">
                    <div className="text-[11px] font-bold text-cyan-600 dark:text-cyan-300">
                      Query (Q) — “What am I looking for?”
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-200">
                      [{qkv.query.join(', ')}]
                    </div>
                  </div>
                  <div className="rounded-xl border border-purple-400/30 bg-white/70 dark:bg-slate-950/60 p-3">
                    <div className="text-[11px] font-bold text-purple-600 dark:text-purple-300">
                      Key (K) — “What topic do I offer?”
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-200">
                      [{qkv.key.join(', ')}]
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/30 bg-white/70 dark:bg-slate-950/60 p-3">
                    <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                      Value (V) — “What info do I share?”
                    </div>
                    <div className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-200">
                      [{qkv.value.join(', ')}]
                    </div>
                  </div>
                </div>
              )}

              {activeDeepBlock.formula && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowFormulaInDeepDive((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-400"
                  >
                    <Calculator className="h-3.5 w-3.5 text-purple-400" />
                    {showFormulaInDeepDive ? 'Hide Math Intuition' : 'Reveal Math Formula'}
                  </button>
                  {showFormulaInDeepDive && (
                    <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 px-3 py-2">
                      <MathFormula formula={activeDeepBlock.formula} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Self-Attention Playground: Arcs + Heatmap */}
      {activeHead && displayTokens.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Left: Interactive Token-to-Token Attention Arcs */}
          <div className="xl:col-span-7 rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/80 dark:bg-slate-900/75 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Interactive Self-Attention Connections
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {activeHead.focusDescription}
                </p>
              </div>
              <div className="flex gap-1">
                {heads.map((h, idx) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedAttentionHead(idx)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-all ${
                      idx === selectedAttentionHead
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-cyan-400/50'
                    }`}
                  >
                    Head {h.id}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Attention Arcs */}
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 p-3 overflow-x-auto">
              <svg
                viewBox={`0 0 ${Math.max(460, displayTokens.length * 64)} 135`}
                className="w-full h-32 min-w-[420px]"
              >
                {displayTokens.map((_, targetIdx) => {
                  const weight = rowWeights[targetIdx] ?? 0;
                  const x1 = 36 + safeTokenIdx * 60;
                  const x2 = 36 + targetIdx * 60;
                  const midX = (x1 + x2) / 2;
                  const arcHeight = Math.max(22, Math.abs(x2 - x1) * 0.36);
                  const yBase = 102;

                  if (weight < 0.05) return null;

                  return (
                    <motion.path
                      key={`arc-${safeTokenIdx}-${targetIdx}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: Math.min(0.95, 0.2 + weight * 1.4) }}
                      transition={{ duration: 0.45 }}
                      d={
                        targetIdx === safeTokenIdx
                          ? `M ${x1} ${yBase} C ${x1 - 18} ${yBase - 42}, ${x1 + 18} ${yBase - 42}, ${x1} ${yBase}`
                          : `M ${x1} ${yBase} Q ${midX} ${yBase - arcHeight}, ${x2} ${yBase}`
                      }
                      fill="none"
                      stroke={targetIdx === safeTokenIdx ? '#22d3ee' : '#a855f7'}
                      strokeWidth={1.2 + weight * 6}
                      strokeLinecap="round"
                    />
                  );
                })}

                {/* Token pills along bottom */}
                {displayTokens.map((tok, idx) => {
                  const cx = 36 + idx * 60;
                  const isFocus = idx === safeTokenIdx;
                  const weight = rowWeights[idx] ?? 0;
                  return (
                    <g
                      key={`node-${tok.id}-${idx}`}
                      className="cursor-pointer"
                      onClick={() => setSelectedTokenIndex(idx)}
                    >
                      <rect
                        x={cx - 26}
                        y={104}
                        width={52}
                        height={24}
                        rx={7}
                        fill={isFocus ? '#22d3ee' : 'rgba(168, 85, 247, 0.16)'}
                        stroke={isFocus ? '#22d3ee' : `rgba(168, 85, 247, ${0.25 + weight})`}
                        strokeWidth={isFocus ? 2 : 1}
                      />
                      <text
                        x={cx}
                        y={119}
                        textAnchor="middle"
                        className={`text-[10px] font-mono font-bold ${
                          isFocus ? 'fill-slate-950' : 'fill-slate-700 dark:fill-slate-200'
                        }`}
                      >
                        {tok.displayText.slice(0, 7)}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
                Click any token pill above to see which clues{' '}
                <strong className="text-cyan-600 dark:text-cyan-300">
                  “{displayTokens[safeTokenIdx]?.displayText}”
                </strong>{' '}
                is paying attention to.
              </div>
            </div>
          </div>

          {/* Right: Simplified Attention Heatmap */}
          <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-purple-500/25 bg-white/80 dark:bg-slate-900/75 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                Attention Weight Heatmap
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Brighter = stronger link
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[10px] font-mono">
                <thead>
                  <tr>
                    <th className="p-1 text-left text-slate-400">Q \ K</th>
                    {displayTokens.map((t, j) => (
                      <th
                        key={`col-${j}`}
                        className="p-1 text-center text-slate-600 dark:text-slate-300 font-semibold"
                      >
                        {t.displayText.slice(0, 5)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayTokens.map((rowTok, i) => {
                    const isRowSelected = i === safeTokenIdx;
                    return (
                      <tr
                        key={`row-${i}`}
                        onClick={() => setSelectedTokenIndex(i)}
                        className={`cursor-pointer transition-colors ${
                          isRowSelected ? 'ring-1 ring-cyan-400' : ''
                        }`}
                      >
                        <td className="p-1 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          {rowTok.displayText.slice(0, 6)}
                        </td>
                        {displayTokens.map((_, j) => {
                          const w = activeHead.weights[i]?.[j] ?? 0;
                          return (
                            <td key={`cell-${i}-${j}`} className="p-0.5">
                              <div
                                title={`${rowTok.displayText} → ${displayTokens[j].displayText}: ${Math.round(w * 100)}%`}
                                className="h-6 min-w-[26px] rounded flex items-center justify-center text-[9px] font-semibold"
                                style={{
                                  backgroundColor: `rgba(168, 85, 247, ${0.08 + w * 0.85})`,
                                  color: w > 0.32 ? '#ffffff' : undefined,
                                }}
                              >
                                {Math.round(w * 100)}%
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
