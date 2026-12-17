import { Check } from 'lucide-react';
import { STAGE_METADATA } from '../engine/simulation';
import { useSimulationStore } from '../store/simulationStore';

export function ProgressIndicator() {
  const currentStage = useSimulationStore((s) => s.currentStage);
  const goToStage = useSimulationStore((s) => s.goToStage);

  return (
    <nav
      aria-label="Pipeline stage progress"
      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 backdrop-blur-md px-3 py-2.5 overflow-x-auto"
    >
      <ol className="flex items-center justify-between gap-1.5 min-w-[680px]">
        {STAGE_METADATA.map((stage, idx) => {
          const isCurrent = stage.id === currentStage;
          const isDone = stage.id < currentStage;
          return (
            <li key={stage.id} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                onClick={() => goToStage(stage.id)}
                className={`group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-all text-left ${
                  isCurrent
                    ? 'bg-cyan-500/15 ring-1 ring-cyan-400/70'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                    isCurrent
                      ? 'text-slate-950 shadow-sm'
                      : isDone
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-400/40'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                  style={isCurrent ? { backgroundColor: stage.accentColor } : undefined}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : stage.id}
                </span>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${
                    isCurrent
                      ? 'text-slate-900 dark:text-white'
                      : isDone
                        ? 'text-slate-700 dark:text-slate-300'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {stage.shortTitle}
                </span>
              </button>

              {idx < STAGE_METADATA.length - 1 && (
                <div
                  className={`mx-1 h-0.5 flex-1 rounded-full transition-colors ${
                    isDone ? 'bg-emerald-400/60' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
