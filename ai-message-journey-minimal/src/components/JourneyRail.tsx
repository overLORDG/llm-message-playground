import { motion } from 'framer-motion';
import { STAGE_STORIES } from '../engine/playgroundEngine';
import { usePlaygroundStore } from '../store/playgroundStore';

export function JourneyRail() {
  const currentStage = usePlaygroundStore((s) => s.currentStage);
  const zoomToStage = usePlaygroundStore((s) => s.zoomToStage);

  const activeStory = STAGE_STORIES.find((s) => s.id === currentStage) ?? STAGE_STORIES[0];

  return (
    <div className="space-y-1.5">
      <div className="relative flex items-center justify-between px-3 sm:px-6">
        {/* Background rail */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-slate-300/60 dark:bg-slate-800 rounded-full" />

        {/* Active glowing progress trail */}
        <motion.div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-0.5 rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400"
          animate={{ width: `${((currentStage - 1) / 8) * 92}%` }}
          transition={{ type: 'spring', stiffness: 160, damping: 22 }}
        />

        {STAGE_STORIES.map((st) => {
          const isCurrent = st.id === currentStage;
          const isDone = st.id < currentStage;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => zoomToStage(st.id)}
              title={`Jump to Stage ${st.id}: ${st.shortTitle}`}
              aria-label={`Stage ${st.id}: ${st.shortTitle}`}
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                isCurrent
                  ? 'scale-115 text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.55)]'
                  : isDone
                    ? 'bg-slate-100 dark:bg-slate-900 text-cyan-600 dark:text-cyan-300 border-cyan-400/70'
                    : 'bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:border-cyan-400/60'
              }`}
              style={
                isCurrent
                  ? { backgroundColor: st.accentColor, borderColor: '#ffffff' }
                  : undefined
              }
            >
              {st.id}
            </button>
          );
        })}
      </div>

      {/* Only active station title shown underneath */}
      <div className="text-center text-xs font-bold tracking-wide text-amber-600 dark:text-amber-300">
        {activeStory.id} · {activeStory.shortTitle}
      </div>
    </div>
  );
}
