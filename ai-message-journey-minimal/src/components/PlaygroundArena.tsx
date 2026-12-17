import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomOut, SlidersHorizontal } from 'lucide-react';
import { STAGE_STORIES } from '../engine/playgroundEngine';
import { usePlaygroundStore } from '../store/playgroundStore';
import { CosmicCanvas } from './CosmicCanvas';
import { StationInterior } from './StationInterior';

export function PlaygroundArena() {
  const currentStage = usePlaygroundStore((s) => s.currentStage);
  const cameraPhase = usePlaygroundStore((s) => s.cameraPhase);
  const pendingTargetStage = usePlaygroundStore((s) => s.pendingTargetStage);
  const completeOverviewGlide = usePlaygroundStore((s) => s.completeOverviewGlide);
  const speed = usePlaygroundStore((s) => s.speed);
  const zoomToStage = usePlaygroundStore((s) => s.zoomToStage);
  const zoomOutToOverview = usePlaygroundStore((s) => s.zoomOutToOverview);
  const creativity = usePlaygroundStore((s) => s.creativity);
  const cycleCreativity = usePlaygroundStore((s) => s.cycleCreativity);

  // When camera zooms out to overview with a pendingTargetStage, glide the orb and zoom right back in!
  useEffect(() => {
    if (cameraPhase !== 'overview' || pendingTargetStage === null) return;
    const glideMs = Math.max(260, Math.round(680 / speed));
    const timer = window.setTimeout(() => {
      completeOverviewGlide();
    }, glideMs);
    return () => window.clearTimeout(timer);
  }, [cameraPhase, pendingTargetStage, completeOverviewGlide, speed]);

  const orbStage = pendingTargetStage ?? currentStage;

  return (
    <div className="relative flex flex-col rounded-3xl border border-slate-200/80 dark:border-cyan-500/25 bg-white/80 dark:bg-slate-900/65 backdrop-blur-xl shadow-lg overflow-hidden min-h-[370px] sm:min-h-[410px]">
      {/* Living Cursor-Reactive Starlight Canvas */}
      <CosmicCanvas />

      {/* Top Overlay Header inside Arena */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5">
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
            Interactive Playground Arena
          </span>
          {cameraPhase === 'inside' ? (
            <button
              type="button"
              onClick={zoomOutToOverview}
              className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 dark:text-cyan-200 hover:bg-cyan-500/25 transition-colors"
            >
              <ZoomOut className="h-3 w-3" />
              Zoom Out to Map
            </button>
          ) : (
            <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700 dark:text-purple-200">
              Panoramic Map · Click any station to zoom in
            </span>
          )}
        </div>

        {/* Single Playful Creativity Pill */}
        <button
          type="button"
          onClick={cycleCreativity}
          title="Changes how adventurous the AI's word guesses are in Stage 7"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/80 px-3 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-400 transition-colors"
        >
          <SlidersHorizontal className="h-3 w-3 text-amber-400" />
          Creativity: <span className="capitalize text-cyan-600 dark:text-cyan-300">{creativity}</span>
        </button>
      </div>

      {/* Camera Viewport: Zoomed-Out Panoramic Map <-> Zoomed-In Station Interior */}
      <div className="relative z-10 flex-1 p-4 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {cameraPhase === 'overview' ? (
            <motion.div
              key="camera-overview"
              initial={{ opacity: 0, scale: 1.18 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.42, ease: 'easeInOut' }}
              className="w-full max-w-2xl space-y-5"
            >
              <div className="text-center text-xs font-medium text-slate-500 dark:text-slate-300">
                {pendingTargetStage
                  ? `Gliding into Station ${pendingTargetStage}…`
                  : 'Zoomed out — click any glowing station orb to dive inside!'}
              </div>

              {/* 9-Station Cosmic Light-Rail */}
              <div className="relative py-6 px-2">
                <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 rounded-full bg-gradient-to-r from-cyan-400/35 via-purple-500/45 to-emerald-400/35" />

                <div className="relative grid grid-cols-9 gap-1 items-center">
                  {STAGE_STORIES.map((st) => {
                    const isTarget = st.id === orbStage;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => zoomToStage(st.id)}
                        className="group relative flex flex-col items-center focus:outline-none"
                      >
                        {isTarget && (
                          <motion.span
                            layoutId="gliding-comet-orb"
                            transition={{ type: 'spring', stiffness: 190, damping: 20 }}
                            className="absolute -top-3 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_14px_#22d3ee]"
                          />
                        )}
                        <span
                          className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 text-xs sm:text-sm font-extrabold transition-transform group-hover:scale-110 ${
                            isTarget
                              ? 'scale-110 text-slate-950 shadow-lg'
                              : 'bg-white/90 dark:bg-slate-950/90 text-slate-700 dark:text-slate-200'
                          }`}
                          style={{
                            borderColor: st.accentColor,
                            backgroundColor: isTarget ? st.accentColor : undefined,
                          }}
                        >
                          {st.id}
                        </span>
                        <span className="mt-2 hidden sm:block text-[10px] font-semibold text-slate-600 dark:text-slate-300 text-center leading-tight">
                          {st.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`camera-inside-${currentStage}`}
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ type: 'spring', stiffness: 210, damping: 22 }}
              className="w-full h-full flex flex-col justify-center"
            >
              <StationInterior />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
