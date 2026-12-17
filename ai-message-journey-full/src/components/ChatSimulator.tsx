import { FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../engine/simulation';
import { useSimulationStore } from '../store/simulationStore';

export function ChatSimulator() {
  const inputText = useSimulationStore((s) => s.inputText);
  const setInputText = useSimulationStore((s) => s.setInputText);
  const submitMessage = useSimulationStore((s) => s.submitMessage);
  const selectExample = useSimulationStore((s) => s.selectExample);
  const chatHistory = useSimulationStore((s) => s.chatHistory);
  const currentStage = useSimulationStore((s) => s.currentStage);
  const submittedMessage = useSimulationStore((s) => s.submittedMessage);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitMessage(inputText, true);
  };

  const isProcessing = currentStage < 9;

  return (
    <aside className="flex flex-col rounded-2xl border border-slate-200/80 dark:border-cyan-500/25 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md shadow-sm dark:shadow-glow-cyan overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 text-slate-950">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-none">
              Simulated AI Chat
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Offline educational simulator
            </span>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            isProcessing
              ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isProcessing ? 'bg-cyan-400 animate-ping' : 'bg-emerald-400'
            }`}
          />
          {isProcessing ? `Stage ${currentStage}/9` : 'Delivered'}
        </span>
      </div>

      {/* Example Message Selector */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5 bg-slate-50/70 dark:bg-slate-950/40">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
          <Sparkles className="h-3 w-3 text-purple-400" />
          Try an example prompt (restarts journey):
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_PROMPTS.map((ex) => {
            const isSelected = submittedMessage === ex.prompt;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => selectExample(ex.prompt)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-cyan-400/60'
                }`}
              >
                {ex.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 min-h-[200px] max-h-[340px] overflow-y-auto p-4 space-y-3">
        <AnimatePresence initial={false}>
          {chatHistory.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-purple-600 dark:text-purple-300">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm'
                    : 'border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.content}
              </div>

              {msg.role === 'user' && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                  <User className="h-4 w-4" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-purple-600 dark:text-purple-300">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl border border-dashed border-cyan-400/50 bg-cyan-500/5 px-3.5 py-2 text-xs text-cyan-700 dark:text-cyan-300 flex items-center gap-2">
              <span>Traveling through Stage {currentStage} of 9…</span>
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-200/80 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-950/60"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type any question and press Enter…"
            aria-label="Ask the simulated AI a question"
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 px-3.5 py-2 text-sm font-bold text-slate-950 shadow-sm hover:brightness-110 active:scale-95 transition-all"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </div>
      </form>
    </aside>
  );
}
