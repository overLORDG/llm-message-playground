import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Gauge, Play, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export function GenerationVisualizer() {
  const simulation = useSimulationStore((s) => s.simulation);
  const generationStepIndex = useSimulationStore((s) => s.generationStepIndex);
  const setGenerationStepIndex = useSimulationStore((s) => s.setGenerationStepIndex);
  const advanceGenerationStep = useSimulationStore((s) => s.advanceGenerationStep);
  const generationSpeed = useSimulationStore((s) => s.generationSpeed);
  const setGenerationSpeed = useSimulationStore((s) => s.setGenerationSpeed);

  const steps = simulation.generationSteps;
  const visibleCount = Math.min(steps.length, Math.max(1, generationStepIndex));
  const currentStep = steps[visibleCount - 1];
  const isComplete = visibleCount >= steps.length;

  useEffect(() => {
    if (isComplete) return;
    const intervalMs = Math.max(160, Math.round(620 / generationSpeed));
    const timer = window.setInterval(() => {
      advanceGenerationStep();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isComplete, generationSpeed, advanceGenerationStep]);

  return (
    <div className="space-y-4">
      {/* Generation Loop Diagram */}
      <div className="rounded-2xl border border-slate-200 dark:border-emerald-500/25 bg-white/80 dark:bg-slate-900/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
            <RefreshCw className={`h-4 w-4 ${!isComplete ? 'animate-spin' : ''}`} />
            Autoregressive Generation Loop ({visibleCount} / {steps.length} tokens)
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Gauge className="h-3.5 w-3.5 text-emerald-500" />
              <label htmlFor="gen-speed-slider" className="text-xs text-slate-600 dark:text-slate-300">
                Token Speed
              </label>
              <input
                id="gen-speed-slider"
                type="range"
                min={0.5}
                max={3.0}
                step={0.25}
                value={generationSpeed}
                onChange={(e) => setGenerationSpeed(parseFloat(e.target.value))}
                className="w-24 accent-emerald-400 cursor-pointer"
              />
              <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-300">
                {generationSpeed}x
              </span>
            </div>

            <button
              type="button"
              onClick={() => setGenerationStepIndex(1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400"
            >
              <RotateCcw className="h-3 w-3" />
              Restart Loop
            </button>
          </div>
        </div>

        {/* 4-step feedback loop cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[
            { num: 1, title: 'Read Sequence', detail: `Input + ${visibleCount - 1} generated tokens` },
            { num: 2, title: 'Run Transformer', detail: 'Compute context & scores' },
            { num: 3, title: 'Pick Next Token', detail: currentStep ? `Sampled “${currentStep.nextToken}”` : 'Sampling' },
            { num: 4, title: 'Append & Repeat', detail: isComplete ? 'Stop token reached!' : 'Feed back into step 1' },
          ].map((box) => (
            <div
              key={box.num}
              className="rounded-xl border border-emerald-300/40 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5"
            >
              <div className="font-bold text-emerald-700 dark:text-emerald-300">
                {box.num}. {box.title}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                {box.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Token-by-Token Stream */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-950/85 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Generated Output Sequence (hover tokens to see order)
          </span>
          {!isComplete && (
            <button
              type="button"
              onClick={() => setGenerationStepIndex(steps.length)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-300 hover:underline"
            >
              <Play className="h-3 w-3" />
              Complete instantly
            </button>
          )}
        </div>

        <div className="min-h-[84px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3.5 leading-relaxed">
          <div className="flex flex-wrap items-baseline gap-y-1.5">
            {steps.slice(0, visibleCount).map((st, idx) => {
              const isLatest = idx === visibleCount - 1;
              return (
                <motion.span
                  key={`${st.stepIndex}-${st.nextToken}`}
                  initial={{ opacity: 0, scale: 0.85, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  title={`Step ${idx + 1}: "${st.nextToken}"`}
                  className={`inline-block rounded px-1 py-0.5 font-mono text-sm whitespace-pre ${
                    isLatest
                      ? 'bg-emerald-500/25 text-emerald-700 dark:text-emerald-200 ring-1 ring-emerald-400 font-bold'
                      : 'text-slate-800 dark:text-slate-100 hover:bg-cyan-500/15'
                  }`}
                >
                  {st.nextToken}
                </motion.span>
              );
            })}
            {!isComplete && (
              <span className="ml-1 inline-block h-4 w-2 bg-emerald-400 animate-pulse rounded-sm" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
