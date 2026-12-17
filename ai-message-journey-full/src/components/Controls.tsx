import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Sun,
  Moon,
  Flame,
  Gauge,
  Microscope,
  Footprints,
  Sparkles,
} from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';
import { PlayMode } from '../types';

export function Controls() {
  const currentStage = useSimulationStore((s) => s.currentStage);
  const isPlaying = useSimulationStore((s) => s.isPlaying);
  const playMode = useSimulationStore((s) => s.playMode);
  const animationSpeed = useSimulationStore((s) => s.animationSpeed);
  const temperature = useSimulationStore((s) => s.temperature);
  const theme = useSimulationStore((s) => s.theme);
  const explanationLevel = useSimulationStore((s) => s.explanationLevel);

  const play = useSimulationStore((s) => s.play);
  const pause = useSimulationStore((s) => s.pause);
  const nextStage = useSimulationStore((s) => s.nextStage);
  const prevStage = useSimulationStore((s) => s.prevStage);
  const replay = useSimulationStore((s) => s.replay);
  const setPlayMode = useSimulationStore((s) => s.setPlayMode);
  const setAnimationSpeed = useSimulationStore((s) => s.setAnimationSpeed);
  const setTemperature = useSimulationStore((s) => s.setTemperature);
  const toggleTheme = useSimulationStore((s) => s.toggleTheme);
  const setExplanationLevel = useSimulationStore((s) => s.setExplanationLevel);

  const modes: { id: PlayMode; label: string; icon: typeof Footprints }[] = [
    { id: 'step', label: 'Step-by-Step', icon: Footprints },
    { id: 'auto', label: 'Automatic', icon: Sparkles },
    { id: 'deep-dive', label: 'Deep Dive', icon: Microscope },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      {/* Transport Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={prevStage}
          disabled={currentStage <= 1}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-cyan-400 transition-all"
        >
          <SkipBack className="h-3.5 w-3.5" />
          Previous Step
        </button>

        {isPlaying ? (
          <button
            type="button"
            onClick={pause}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-sm hover:brightness-110 transition-all"
          >
            <Pause className="h-3.5 w-3.5" />
            Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={play}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-sm hover:brightness-110 transition-all"
          >
            <Play className="h-3.5 w-3.5" />
            Play
          </button>
        )}

        <button
          type="button"
          onClick={nextStage}
          disabled={currentStage >= 9}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-cyan-400 transition-all"
        >
          Next Step
          <SkipForward className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={replay}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-purple-400 transition-all"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-0.5">
        {modes.map((m) => {
          const Icon = m.icon;
          const active = playMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setPlayMode(m.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                active
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Sliders & Toggles */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Gauge className="h-3.5 w-3.5 text-cyan-500" />
          <label htmlFor="anim-speed-slider" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Speed
          </label>
          <input
            id="anim-speed-slider"
            type="range"
            min={0.5}
            max={2.5}
            step={0.25}
            value={animationSpeed}
            onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
            className="w-20 accent-cyan-400 cursor-pointer"
          />
          <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-300 w-9">
            {animationSpeed}x
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Flame className="h-3.5 w-3.5 text-amber-500" />
          <label htmlFor="global-temp-slider" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Temp
          </label>
          <input
            id="global-temp-slider"
            type="range"
            min={0.1}
            max={2.0}
            step={0.1}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-20 accent-amber-500 cursor-pointer"
          />
          <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-300 w-7">
            {temperature.toFixed(1)}
          </span>
        </div>

        {/* Beginner / Technical quick toggle */}
        <button
          type="button"
          onClick={() =>
            setExplanationLevel(explanationLevel === 'beginner' ? 'technical' : 'beginner')
          }
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-purple-400 transition-all"
        >
          {explanationLevel === 'beginner' ? 'Mode: Beginner' : 'Mode: Technical'}
        </button>

        {/* Light / Dark theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:border-cyan-400 transition-all"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
