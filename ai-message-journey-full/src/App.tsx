import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Sparkles } from 'lucide-react';
import { useSimulationStore } from './store/simulationStore';
import { ChatSimulator } from './components/ChatSimulator';
import { PipelineCanvas } from './components/PipelineCanvas';
import { ProgressIndicator } from './components/ProgressIndicator';
import { Controls } from './components/Controls';
import { StageViewport } from './components/StageViewport';
import { StageExplainer } from './components/StageExplainer';

export function App() {
  const theme = useSimulationStore((s) => s.theme);
  const currentStage = useSimulationStore((s) => s.currentStage);
  const isPlaying = useSimulationStore((s) => s.isPlaying);
  const animationSpeed = useSimulationStore((s) => s.animationSpeed);
  const nextStage = useSimulationStore((s) => s.nextStage);
  const simulation = useSimulationStore((s) => s.simulation);
  const generationStepIndex = useSimulationStore((s) => s.generationStepIndex);
  const setGenerationStepIndex = useSimulationStore((s) => s.setGenerationStepIndex);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Automatic playback timer across stages 1..9
  useEffect(() => {
    if (!isPlaying) return;

    // Give Stage 8 enough time for tokens to appear, or finish when tokens complete
    const baseMs = currentStage === 5 ? 4200 : currentStage === 8 ? 4800 : 2800;
    const delayMs = Math.max(900, Math.round(baseMs / animationSpeed));

    const timer = window.setTimeout(() => {
      if (currentStage === 8 && generationStepIndex < simulation.generationSteps.length) {
        setGenerationStepIndex(simulation.generationSteps.length);
      }
      nextStage();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    isPlaying,
    currentStage,
    animationSpeed,
    nextStage,
    generationStepIndex,
    simulation.generationSteps.length,
    setGenerationStepIndex,
  ]);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-void text-slate-100 cyber-grid-dark'
          : 'bg-slate-100 text-slate-900 cyber-grid-light'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-4 sm:py-6 space-y-4">
        {/* Top Banner */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 text-slate-950 shadow-glow-cyan">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  AI Message Journey
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-600 dark:text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                  Interactive Science Playground
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Watch how modern transformer-based AI assistants process a message — offline, step by step.
              </p>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md text-left sm:text-right">
            Educational visualization of general LLM architecture (ChatGPT, Grok, Claude &amp; others differ in private implementation details).
          </div>
        </header>

        {/* Controls Bar */}
        <Controls />

        {/* Persistent 9-Stage Progress Indicator */}
        <ProgressIndicator />

        {/* Main Interactive Workspace: Chat Left + Central Pipeline Visualization Right */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-4">
            <ChatSimulator />
          </div>

          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            {/* Hand-written animated HTML5 Canvas neural highway */}
            <PipelineCanvas />

            {/* Interactive Stage Visualization */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`stage-view-${currentStage}-${simulation.userMessage}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <StageViewport />
              </motion.div>
            </AnimatePresence>

            {/* Step-by-Step Explanation & Processing Info Panels */}
            <StageExplainer />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
