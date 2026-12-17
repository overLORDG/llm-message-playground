import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Filter, CheckCircle2, Info } from 'lucide-react';
import { computeProbabilities } from '../engine/probability';
import { useSimulationStore } from '../store/simulationStore';
import { SamplingStrategy } from '../types';

export function ProbabilityVisualizer() {
  const simulation = useSimulationStore((s) => s.simulation);
  const temperature = useSimulationStore((s) => s.temperature);
  const setTemperature = useSimulationStore((s) => s.setTemperature);
  const topP = useSimulationStore((s) => s.topP);
  const setTopP = useSimulationStore((s) => s.setTopP);
  const samplingStrategy = useSimulationStore((s) => s.samplingStrategy);
  const setSamplingStrategy = useSimulationStore((s) => s.setSamplingStrategy);

  const candidates = useMemo(
    () =>
      computeProbabilities(
        simulation.firstTokenCandidates,
        temperature,
        topP,
        samplingStrategy,
        0
      ),
    [simulation.firstTokenCandidates, temperature, topP, samplingStrategy]
  );

  const selected = candidates.find((c) => c.isSelected) ?? candidates[0];

  const strategies: { id: SamplingStrategy; label: string; desc: string }[] = [
    { id: 'temperature', label: 'Temperature', desc: 'Balances predictability & creativity' },
    { id: 'top_p', label: 'Top-p (Nucleus)', desc: 'Keeps top cumulative probability pool' },
    { id: 'greedy', label: 'Greedy', desc: 'Always picks #1 highest score' },
  ];

  return (
    <div className="space-y-4">
      {/* Live Sampling Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-amber-500/25 bg-white/80 dark:bg-slate-900/75 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="prob-temp-slider"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Temperature
            </label>
            <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-300">
              {temperature.toFixed(2)}
            </span>
          </div>
          <input
            id="prob-temp-slider"
            type="range"
            min={0.1}
            max={2.0}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>0.1 Focused</span>
            <span>0.7 Balanced</span>
            <span>2.0 Creative</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-white/80 dark:bg-slate-900/75 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="prob-topp-slider"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
            >
              <Filter className="h-3.5 w-3.5 text-cyan-500" />
              Top-p Threshold
            </label>
            <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-300">
              {Math.round(topP * 100)}%
            </span>
          </div>
          <input
            id="prob-topp-slider"
            type="range"
            min={0.2}
            max={1.0}
            step={0.05}
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            Only tokens inside the top {Math.round(topP * 100)}% cumulative mass stay eligible in Top-p mode.
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-purple-500/25 bg-white/80 dark:bg-slate-900/75 p-3.5 space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Decoding Strategy
          </div>
          <div className="flex flex-wrap gap-1.5">
            {strategies.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSamplingStrategy(st.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-all ${
                  samplingStrategy === st.id
                    ? 'border-purple-400 bg-purple-500/20 text-purple-700 dark:text-purple-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-400/50'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            {strategies.find((s) => s.id === samplingStrategy)?.desc}
          </div>
        </div>
      </div>

      {/* Probability Bars */}
      <div className="rounded-2xl border border-slate-200 dark:border-amber-500/25 bg-white/80 dark:bg-slate-900/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
            Illustrative Next-Token Probability Distribution
          </div>
          {selected && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Selected token: <span className="font-mono">“{selected.token}”</span>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          {candidates.map((cand) => {
            const pct = Math.round(cand.probability * 1000) / 10;
            return (
              <div key={cand.token} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block min-w-[74px] rounded-md px-2 py-0.5 font-mono font-bold border ${
                        cand.isSelected
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      “{cand.token}”
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      logit {cand.logit.toFixed(2)}
                    </span>
                    {cand.inTopP && (
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                        in top-p
                      </span>
                    )}
                    {cand.isSelected && (
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                        chosen
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {pct.toFixed(1)}%
                  </span>
                </div>

                <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${Math.max(2, pct)}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                    className={`h-full rounded-full ${
                      cand.isSelected
                        ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                        : cand.inTopP
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                          : 'bg-slate-400/60 dark:bg-slate-600'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-500/25 bg-amber-50/70 dark:bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Simulated educational example:</strong> These probabilities are illustrative local values designed to show how softmax, temperature, and top-p affect token selection—not live probabilities from a commercial model.
        </span>
      </div>
    </div>
  );
}
