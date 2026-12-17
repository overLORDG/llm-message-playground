import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { X, Calculator } from 'lucide-react';
import { getStageStory } from '../engine/playgroundEngine';
import { usePlaygroundStore } from '../store/playgroundStore';

export function MathModal() {
  const showMathModal = usePlaygroundStore((s) => s.showMathModal);
  const setShowMathModal = usePlaygroundStore((s) => s.setShowMathModal);
  const currentStage = usePlaygroundStore((s) => s.currentStage);

  const story = getStageStory(currentStage);

  const formulaHtml = useMemo(() => {
    if (!story.secretMathFormula) return '';
    try {
      return katex.renderToString(story.secretMathFormula, {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return story.secretMathFormula;
    }
  }, [story.secretMathFormula]);

  if (!showMathModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={() => setShowMathModal(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-purple-400/40 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-purple-600 dark:text-purple-300">
            <Calculator className="h-4 w-4" />
            Secret Math · {story.secretMathTitle}
          </div>
          <button
            type="button"
            onClick={() => setShowMathModal(false)}
            aria-label="Close secret math"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {formulaHtml && (
          <div
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 overflow-x-auto text-slate-900 dark:text-cyan-200"
            dangerouslySetInnerHTML={{ __html: formulaHtml }}
          />
        )}

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {story.secretMathNote}
        </p>
      </div>
    </div>
  );
}
