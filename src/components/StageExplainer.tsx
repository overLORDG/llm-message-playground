import { useEffect, useState } from 'react';
import { Lightbulb, Cpu, Calculator, ShieldAlert, Sparkles } from 'lucide-react';
import { getStageMeta } from '../engine/simulation';
import { useSimulationStore } from '../store/simulationStore';
import { MathFormula } from './MathFormula';

export function StageExplainer() {
  const currentStage = useSimulationStore((s) => s.currentStage);
  const explanationLevel = useSimulationStore((s) => s.explanationLevel);
  const setExplanationLevel = useSimulationStore((s) => s.setExplanationLevel);
  const [showFormula, setShowFormula] = useState(false);

  const meta = getStageMeta(currentStage);

  useEffect(() => {
    setShowFormula(explanationLevel === 'technical');
  }, [currentStage, explanationLevel]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Step-by-Step Simple Explanation Panel */}
      <section className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-cyan-500/25 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold text-slate-950"
              style={{ backgroundColor: meta.accentColor }}
            >
              {meta.id}
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {meta.title}
            </h3>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setExplanationLevel('beginner')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                explanationLevel === 'beginner'
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Beginner
            </button>
            <button
              type="button"
              onClick={() => setExplanationLevel('technical')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                explanationLevel === 'technical'
                  ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-300 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Technical
            </button>
          </div>
        </div>

        {/* One-sentence beginner-friendly explanation */}
        <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">
          {meta.oneLineBeginner}
        </p>

        {/* Detailed explanation */}
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {explanationLevel === 'beginner' ? meta.detailedBeginner : meta.detailedTechnical}
        </p>

        {/* Real-world analogy */}
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 dark:border-amber-500/25 bg-amber-50/70 dark:bg-amber-950/20 px-3.5 py-2.5">
          <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 dark:text-amber-100">
            <span className="font-bold">Real-world analogy: </span>
            {meta.analogy}
          </div>
        </div>
      </section>

      {/* Processing Information & Technical Concepts Panel */}
      <section className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-purple-500/25 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">
            <Cpu className="h-4 w-4" />
            Processing Concepts
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700 dark:text-purple-200">
            <Sparkles className="h-3 w-3" />
            {meta.technicalTerm}
          </span>
        </div>

        {/* Progressive math formula reveal */}
        {meta.formula ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {meta.formulaLabel ?? 'Mathematical intuition'}
              </span>
              <button
                type="button"
                onClick={() => setShowFormula((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-purple-400"
              >
                <Calculator className="h-3 w-3 text-purple-400" />
                {showFormula ? 'Hide Math' : 'Reveal Math'}
              </button>
            </div>
            {showFormula ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/90 px-3 py-2 text-slate-900 dark:text-cyan-200">
                <MathFormula formula={meta.formula} />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-3 py-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
                Math hidden in Beginner view — click “Reveal Math” whenever you’re curious!
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
            This stage focuses on conversation packaging and orchestration rather than matrix math.
          </div>
        )}

        {/* Scientific accuracy & provider note */}
        <div className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-3.5 py-2.5">
          <ShieldAlert className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-slate-800 dark:text-slate-100">Model honesty: </span>
            {meta.accuracyNote}
          </p>
        </div>
      </section>
    </div>
  );
}
