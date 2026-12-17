import { motion } from 'framer-motion';
import { Scissors, Hash, Info } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export function TokenVisualizer() {
  const simulation = useSimulationStore((s) => s.simulation);
  const selectedTokenIndex = useSimulationStore((s) => s.selectedTokenIndex);
  const setSelectedTokenIndex = useSimulationStore((s) => s.setSelectedTokenIndex);

  const { tokens, userMessage, naiveWordCount } = simulation;
  const activeToken = tokens[selectedTokenIndex] ?? tokens[0];
  const naiveWords = userMessage.trim().split(/\s+/).filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Source sentence transformation header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            1. Ordinary Word Splitting ({naiveWordCount} words)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {naiveWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-700 dark:text-slate-300"
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-cyan-200 dark:border-cyan-500/30 bg-cyan-50/60 dark:bg-cyan-950/20 p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
              <Scissors className="h-3.5 w-3.5" />
              2. AI Subword Tokens (~{tokens.length} tokens)
            </span>
            <span className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
              Click any token to inspect
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Notice how spaces, punctuation, and endings like <code className="font-mono text-cyan-600 dark:text-cyan-300">-s</code> or <code className="font-mono text-cyan-600 dark:text-cyan-300">-ous</code> become separate pieces!
          </p>
        </div>
      </div>

      {/* Animated colored token blocks */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4">
        <div className="flex flex-wrap gap-2.5 items-center">
          {tokens.map((token, idx) => {
            const isSelected = idx === selectedTokenIndex;
            return (
              <motion.button
                key={`${token.id}-${idx}`}
                type="button"
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: isSelected ? 1.06 : 1 }}
                transition={{ delay: idx * 0.05, type: 'spring', stiffness: 260, damping: 20 }}
                onClick={() => setSelectedTokenIndex(idx)}
                className={`group relative flex flex-col items-start rounded-xl px-3 py-2 text-left transition-all border ${
                  isSelected
                    ? 'ring-2 ring-cyan-400 shadow-lg'
                    : 'hover:scale-[1.03]'
                }`}
                style={{
                  borderColor: isSelected ? token.color : `${token.color}66`,
                  backgroundColor: `${token.color}18`,
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono text-sm font-bold text-slate-900 dark:text-white"
                  >
                    {token.displayText}
                  </span>
                  {token.isSubword && (
                    <span className="rounded px-1 py-0.2 text-[9px] font-semibold uppercase bg-amber-500/20 text-amber-600 dark:text-amber-300">
                      subword
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  <Hash className="h-3 w-3 opacity-70" />
                  <span>{token.id}</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected token inspector */}
      {activeToken && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Selected Piece</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
              “{activeToken.text}”
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Simulated Token ID</div>
            <div className="mt-0.5 font-mono text-base font-bold text-cyan-600 dark:text-cyan-300">
              #{activeToken.id}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Role / Type</div>
            <div className="mt-0.5 text-sm font-semibold capitalize text-purple-600 dark:text-purple-300">
              {activeToken.category}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">UTF-8 Bytes</div>
            <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
              {activeToken.byteLength} B
            </div>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-500/25 bg-amber-50/70 dark:bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Educational approximation:</strong> The splits and token IDs above are generated by a simplified local tokenizer for learning. ChatGPT, Grok, and Claude each use their own proprietary tokenizers and vocabulary tables.
        </span>
      </div>
    </div>
  );
}
