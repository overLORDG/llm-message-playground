import { FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Bot } from 'lucide-react';
import { STARTER_PROMPTS } from '../engine/playgroundEngine';
import { usePlaygroundStore } from '../store/playgroundStore';

export function PromptPanel() {
  const inputText = usePlaygroundStore((s) => s.inputText);
  const setInputText = usePlaygroundStore((s) => s.setInputText);
  const submittedMessage = usePlaygroundStore((s) => s.submittedMessage);
  const launchMessage = usePlaygroundStore((s) => s.launchMessage);
  const simulation = usePlaygroundStore((s) => s.simulation);
  const currentStage = usePlaygroundStore((s) => s.currentStage);
  const launchPulseId = usePlaygroundStore((s) => s.launchPulseId);
  const deliveredRunId = usePlaygroundStore((s) => s.deliveredRunId);
  const runId = usePlaygroundStore((s) => s.runId);

  const isDelivered = deliveredRunId === runId || currentStage === 9;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    launchMessage(inputText, true);
  };

  return (
    <aside className="relative flex flex-col justify-between rounded-3xl border border-slate-200/80 dark:border-cyan-500/25 bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl p-4 shadow-lg min-h-[370px] sm:min-h-[410px]">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Try a Prompt
          </h2>
        </div>

        {/* 3 Simple Starter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((item) => {
            const active = submittedMessage === item.prompt;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => launchMessage(item.prompt, true)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-all ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.25)]'
                    : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-950/60 text-slate-600 dark:text-slate-300 hover:border-cyan-400/60'
                }`}
              >
                {item.emoji} {item.label}
              </button>
            );
          })}
        </div>

        {/* Active Message Bubble + Launch Comet Cue */}
        <div className="pt-2 space-y-3">
          <div className="flex justify-end">
            <motion.div
              key={`bubble-${launchPulseId}`}
              initial={{ scale: 0.94, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative rounded-2xl border border-cyan-400/50 bg-gradient-to-br from-cyan-500/20 to-blue-600/25 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-900 dark:text-white shadow-[0_0_20px_rgba(34,211,238,0.2)] max-w-[92%]"
            >
              {submittedMessage}
              {/* Subtle glowing comet stream exiting toward the arena */}
              <motion.span
                key={`comet-${launchPulseId}`}
                initial={{ opacity: 0.95, x: 0, scaleX: 0.3 }}
                animate={{ opacity: 0, x: 42, scaleX: 1.4 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="hidden lg:block pointer-events-none absolute -right-8 top-1/2 -translate-y-1/2 h-1.5 w-10 rounded-full bg-gradient-to-r from-cyan-400 to-purple-400 blur-[1px]"
              />
            </motion.div>
          </div>

          {/* Reply or Traveling Status */}
          {isDelivered ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2"
            >
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-purple-500 dark:text-purple-300">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/80 px-3 py-2 text-xs text-slate-700 dark:text-slate-100 whitespace-pre-line leading-relaxed">
                {simulation.finalResponse}
              </div>
            </motion.div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
              Exploring Stage {currentStage} of 9…
            </div>
          )}
        </div>
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type your own query…"
          aria-label="Type your own question"
          className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/90 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.4)] hover:brightness-110 active:scale-95 transition-all"
        >
          Launch ✦
        </button>
      </form>
    </aside>
  );
}
