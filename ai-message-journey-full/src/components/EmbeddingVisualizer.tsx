import { motion } from 'framer-motion';
import { Compass, Sparkles } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export function EmbeddingVisualizer() {
  const simulation = useSimulationStore((s) => s.simulation);
  const selectedTokenIndex = useSimulationStore((s) => s.selectedTokenIndex);
  const setSelectedTokenIndex = useSimulationStore((s) => s.setSelectedTokenIndex);

  const { tokens, embeddings, anchorConcepts } = simulation;
  const activeVec = embeddings[selectedTokenIndex] ?? embeddings[0];
  const activeToken = tokens[selectedTokenIndex] ?? tokens[0];

  if (!activeVec || !activeToken) return null;

  return (
    <div className="space-y-4">
      {/* Token selector strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
          Inspect vector for:
        </span>
        {tokens.map((t, idx) => {
          const active = idx === selectedTokenIndex;
          return (
            <button
              key={`${t.id}-${idx}`}
              type="button"
              onClick={() => setSelectedTokenIndex(idx)}
              className={`rounded-lg px-2.5 py-1 text-xs font-mono font-semibold transition-all border ${
                active
                  ? 'border-purple-400 bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm'
                  : 'border-slate-200 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:border-purple-400/50'
              }`}
            >
              {t.displayText}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Numerical vector & semantic dimensions */}
        <div className="rounded-2xl border border-slate-200 dark:border-purple-500/25 bg-white/80 dark:bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-purple-600 dark:text-purple-300">
                Token #{activeToken.id} → Number Vector
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                “{activeToken.displayText}” as 6 simplified coordinates
              </div>
            </div>
            <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-purple-600 dark:text-purple-300">
              ‖v‖ = {activeVec.magnitude}
            </span>
          </div>

          {/* Raw array badge */}
          <div className="rounded-xl bg-slate-100 dark:bg-slate-950/80 px-3 py-2 font-mono text-xs text-cyan-700 dark:text-cyan-300 overflow-x-auto">
            e[{activeToken.id}] = [{activeVec.values.map((v) => v.toFixed(2)).join(', ')}]
          </div>

          {/* Dimension bars */}
          <div className="space-y-2">
            {activeVec.dimensions.map((dim, idx) => (
              <div key={dim.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">{dim.label}</span>
                  <span className="font-mono font-semibold text-purple-600 dark:text-purple-300">
                    {dim.value.toFixed(2)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round(dim.value * 100)}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1 flex items-center gap-1.5 flex-wrap text-xs text-slate-600 dark:text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span>Nearby concepts in vector space:</span>
            {activeVec.nearestNeighbors.map((n) => (
              <span
                key={n}
                className="rounded-md bg-purple-500/15 px-2 py-0.5 font-mono text-[11px] text-purple-700 dark:text-purple-200"
              >
                {n}
              </span>
            ))}
          </div>
        </div>

        {/* Right: 2D Vector Space Map */}
        <div className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/80 dark:bg-slate-900/75 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" />
              2D Meaning Map (Semantic Space)
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Similar ideas cluster together
            </span>
          </div>

          <div className="relative flex-1 min-h-[220px] rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 overflow-hidden">
            <svg viewBox="0 0 400 240" className="h-full w-full">
              {/* Subtle grid */}
              {[60, 120, 180].map((y) => (
                <line
                  key={`h-${y}`}
                  x1={0}
                  y1={y}
                  x2={400}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800/70"
                  strokeDasharray="3 3"
                />
              ))}
              {[100, 200, 300].map((x) => (
                <line
                  key={`v-${x}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={240}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800/70"
                  strokeDasharray="3 3"
                />
              ))}

              {/* Science cluster halo */}
              <ellipse
                cx={310}
                cy={72}
                rx={68}
                ry={44}
                fill="rgba(34, 211, 238, 0.08)"
                stroke="rgba(34, 211, 238, 0.25)"
                strokeDasharray="4 3"
              />
              <text x={310} y={24} textAnchor="middle" className="fill-cyan-500/80 text-[9px] font-semibold">
                Science &amp; Cosmos Neighborhood
              </text>

              {/* Everyday cluster halo */}
              <ellipse
                cx={96}
                cy={186}
                rx={62}
                ry={34}
                fill="rgba(245, 158, 11, 0.08)"
                stroke="rgba(245, 158, 11, 0.25)"
                strokeDasharray="4 3"
              />
              <text x={96} y={228} textAnchor="middle" className="fill-amber-500/80 text-[9px] font-semibold">
                Everyday Objects
              </text>

              {/* Anchor concepts */}
              {anchorConcepts.map((anchor) => {
                const cx = anchor.x * 360 + 20;
                const cy = anchor.y * 200 + 20;
                return (
                  <g key={anchor.word}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={3.5}
                      className="fill-slate-400/70 dark:fill-slate-500"
                    />
                    <text
                      x={cx + 6}
                      y={cy + 3}
                      className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono"
                    >
                      {anchor.word}
                    </text>
                  </g>
                );
              })}

              {/* Prompt token points */}
              {embeddings.map((vec, idx) => {
                const cx = vec.projected2D.x * 360 + 20;
                const cy = vec.projected2D.y * 200 + 20;
                const isSelected = idx === selectedTokenIndex;
                const tok = tokens[idx];
                return (
                  <g
                    key={`${vec.tokenIndex}-${vec.tokenText}`}
                    className="cursor-pointer"
                    onClick={() => setSelectedTokenIndex(idx)}
                  >
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={13}
                        fill="rgba(168, 85, 247, 0.22)"
                        stroke="#a855f7"
                        strokeWidth={1.5}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 6 : 4.5}
                      fill={tok?.color ?? '#22d3ee'}
                    />
                    <text
                      x={cx}
                      y={cy - 9}
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        isSelected
                          ? 'fill-purple-600 dark:fill-purple-300'
                          : 'fill-slate-700 dark:fill-slate-200'
                      }`}
                    >
                      {vec.tokenText}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
