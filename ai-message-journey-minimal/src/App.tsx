import { useEffect } from 'react';
import {
  BrainCircuit,
  Lightbulb,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Sun,
  Moon,
  ArrowRight,
  Gauge,
} from 'lucide-react';
import { getStageStory } from './engine/playgroundEngine';
import { usePlaygroundStore } from './store/playgroundStore';
import { JourneyRail } from './components/JourneyRail';
import { PromptPanel } from './components/PromptPanel';
import { PlaygroundArena } from './components/PlaygroundArena';
import { MathModal } from './components/MathModal';

export function App() {
  const theme = usePlaygroundStore((s) => s.theme);
  const toggleTheme = usePlaygroundStore((s) => s.toggleTheme);
  const currentStage = usePlaygroundStore((s) => s.currentStage);
  const cameraPhase = usePlaygroundStore((s) => s.cameraPhase);
  const isPlaying = usePlaygroundStore((s) => s.isPlaying);
  const speed = usePlaygroundStore((s) => s.speed);
  const setSpeed = usePlaygroundStore((s) => s.setSpeed);
  const nextStep = usePlaygroundStore((s) => s.nextStep);
  const prevStep = usePlaygroundStore((s) => s.prevStep);
  const playJourney = usePlaygroundStore((s) => s.playJourney);
  const pauseJourney = usePlaygroundStore((s) => s.pauseJourney);
  const replayJourney = usePlaygroundStore((s) => s.replayJourney);
  const setShowMathModal = usePlaygroundStore((s) => s.setShowMathModal);

  const story = getStageStory(currentStage);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Auto-play choreography: sit inside each zoomed-in station briefly, then zoom out -> glide -> zoom in to next!
  useEffect(() => {
    if (!isPlaying || cameraPhase !== 'inside') return;
    const baseMs = currentStage === 8 ? 5200 : currentStage === 5 ? 3600 : 2600;
    const waitMs = Math.max(800, Math.round(baseMs / speed));
    const timer = window.setTimeout(() => {
      if (currentStage < 9) {
        nextStep();
      } else {
        pauseJourney();
      }
    }, waitMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, cameraPhase, currentStage, speed, nextStep, pauseJourney]);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        theme === 'dark' ? 'cosmic-bg-dark text-slate-100' : 'cosmic-bg-light text-slate-900'
      }`}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-4 space-y-4">
        {/* Clean Minimal Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                AI Message Journey
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                A playful playground for how AI thinks
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-amber-300 hover:border-cyan-400 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-200">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              Playground Mode
            </span>
          </div>
        </header>

        {/* Sleek 9-Dot Light-Rail */}
        <JourneyRail />

        {/* Two-Column Interactive Workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-4 xl:col-span-3">
            <PromptPanel />
          </div>
          <div className="lg:col-span-8 xl:col-span-9">
            <PlaygroundArena />
          </div>
        </main>

        {/* Single Curiosity Bite Strip + Simple Playback Buttons */}
        <footer className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex-1 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 backdrop-blur-md px-4 py-3">
            <div className="flex items-start gap-2.5 max-w-2xl">
              <Lightbulb className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <span className="font-bold text-slate-900 dark:text-white">Curiosity Bite: </span>
                {story.curiosityBite}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMathModal(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-purple-400 transition-colors shrink-0"
            >
              See the Secret Math
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStage <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-cyan-400 transition-all"
            >
              <SkipBack className="h-3.5 w-3.5" />
              Back
            </button>

            {isPlaying ? (
              <button
                type="button"
                onClick={pauseJourney}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm hover:brightness-110 transition-all"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={playJourney}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:brightness-110 transition-all"
              >
                <Play className="h-3.5 w-3.5" />
                Play Journey
              </button>
            )}

            <button
              type="button"
              onClick={nextStep}
              disabled={currentStage >= 9 && cameraPhase === 'inside'}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-cyan-400 transition-all"
            >
              Next
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={replayJourney}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-purple-400 transition-all"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>

            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5">
              <Gauge className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              <label
                htmlFor="minimal-speed-slider"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Speed
              </label>
              <input
                id="minimal-speed-slider"
                type="range"
                min={0.5}
                max={2}
                step={0.25}
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-16 sm:w-20 accent-cyan-400 cursor-pointer"
              />
              <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-300 w-9 text-right">
                {speed}x
              </span>
            </div>
          </div>
        </footer>
      </div>

      <MathModal />
    </div>
  );
}

export default App;
