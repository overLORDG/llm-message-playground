import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  Layers,
  Cpu,
  ShieldCheck,
  Sparkles,
  FileCode2,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';
import { TokenVisualizer } from './TokenVisualizer';
import { EmbeddingVisualizer } from './EmbeddingVisualizer';
import { AttentionVisualizer } from './AttentionVisualizer';
import { ProbabilityVisualizer } from './ProbabilityVisualizer';
import { GenerationVisualizer } from './GenerationVisualizer';

export function StageViewport() {
  const currentStage = useSimulationStore((s) => s.currentStage);
  const simulation = useSimulationStore((s) => s.simulation);
  const selectedLayer = useSimulationStore((s) => s.selectedLayer);
  const setSelectedLayer = useSimulationStore((s) => s.setSelectedLayer);
  const [includeHistory, setIncludeHistory] = useState(true);
  const [includeTools, setIncludeTools] = useState(false);

  if (currentStage === 1) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-cyan-200 dark:border-cyan-500/30 bg-white/80 dark:bg-slate-900/75 p-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            {/* Chat Input Box Visual */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full md:w-5/12 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                <span>1. User presses Enter</span>
                <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-cyan-600 dark:text-cyan-300 font-mono">
                  Enter ↵
                </span>
              </div>
              <div className="rounded-lg border border-cyan-400/50 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-white shadow-sm">
                “{simulation.userMessage}”
              </div>
            </motion.div>

            {/* Flying Packet Animation */}
            <div className="flex items-center justify-center md:w-2/12 py-2">
              <div className="relative flex items-center w-full max-w-[140px]">
                <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 rounded-full" />
                <motion.div
                  animate={{ x: [0, 88, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-0 flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-glow-cyan"
                >
                  <Send className="h-3.5 w-3.5" />
                </motion.div>
              </div>
            </div>

            {/* Entering AI Pipeline */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full md:w-5/12 rounded-xl border border-purple-300 dark:border-purple-500/30 bg-purple-50/60 dark:bg-purple-950/20 p-4 space-y-2"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                2. Conversation Request Created
              </div>
              <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Captures your new message text</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Attaches prior chat turns (if any)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Sends request into the AI processing pipeline</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStage === 2) {
    const visibleBlocks = simulation.requestBlocks.filter((b) => {
      if (b.role === 'history' && !includeHistory) return false;
      if (b.role === 'tool' && !includeTools) return false;
      return true;
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Toggle optional context blocks entering the request stream:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIncludeHistory((v) => !v)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-all ${
                includeHistory
                  ? 'border-blue-400 bg-blue-500/20 text-blue-700 dark:text-blue-200'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500'
              }`}
            >
              {includeHistory ? '✓' : '+'} Conversation History
            </button>
            <button
              type="button"
              onClick={() => setIncludeTools((v) => !v)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-all ${
                includeTools
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                  : 'border-slate-300 dark:border-slate-700 text-slate-500'
              }`}
            >
              {includeTools ? '✓' : '+'} Tool / Multimodal Context
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Separate message blocks */}
          <div className="lg:col-span-6 space-y-2">
            {visibleBlocks.map((block, idx) => (
              <motion.div
                key={block.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-xl border p-3 flex items-start gap-3 bg-white/85 dark:bg-slate-900/80"
                style={{ borderColor: `${block.color}66` }}
              >
                <span
                  className="mt-0.5 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-950 shrink-0"
                  style={{ backgroundColor: block.color }}
                >
                  {block.role}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {block.label}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {block.preview}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-1 flex justify-center">
            <motion.div
              animate={{ x: [0, 6, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="rounded-full bg-cyan-500/15 p-2 text-cyan-500"
            >
              <ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" />
            </motion.div>
          </div>

          {/* Combined conversation stream */}
          <div className="lg:col-span-5 rounded-2xl border border-cyan-300/50 dark:border-cyan-500/30 bg-slate-950 text-slate-100 p-4 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-[11px] text-cyan-300">
              <span>Combined Conversation Stream (Illustrative)</span>
              <span>{visibleBlocks.length} blocks</span>
            </div>
            <div className="space-y-1.5 border-l-2 border-cyan-500/40 pl-3">
              {visibleBlocks.map((b) => (
                <div key={`stream-${b.id}`}>
                  <span style={{ color: b.color }} className="font-bold">
                    &lt;|{b.role}|&gt;{' '}
                  </span>
                  <span className="text-slate-300">{b.preview}</span>
                </div>
              ))}
              <div className="text-emerald-400 font-bold">&lt;|assistant|&gt; ...</div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-blue-200 dark:border-blue-500/25 bg-blue-50/70 dark:bg-blue-950/20 px-3.5 py-2.5 text-xs text-blue-800 dark:text-blue-200">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            <strong>Provider differences:</strong> While most modern chat assistants organize requests into roles like system, developer, user, and assistant, the exact markup and formatting vary between ChatGPT, Grok, Claude, and other providers.
          </span>
        </div>
      </div>
    );
  }

  if (currentStage === 3) return <TokenVisualizer />;
  if (currentStage === 4) return <EmbeddingVisualizer />;
  if (currentStage === 5) return <AttentionVisualizer />;

  if (currentStage === 6) {
    const layers = simulation.attention.layers;
    const activeLayer = layers.find((l) => l.layerIndex === selectedLayer) ?? layers[0];
    const usedTokens = simulation.tokens.length + 28; // illustrative system+prompt tokens
    const contextCapacity = 128000;

    return (
      <div className="space-y-4">
        {/* Context Window Bar */}
        <div className="rounded-2xl border border-slate-200 dark:border-pink-500/25 bg-white/80 dark:bg-slate-900/75 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-pink-600 dark:text-pink-300 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              Model Context Window (Short-Term Working Memory)
            </span>
            <span className="font-mono text-slate-600 dark:text-slate-300">
              ~{usedTokens} active tokens / {contextCapacity.toLocaleString()} example capacity
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
            <div className="h-full bg-purple-500 w-[8%]" title="System & Developer Instructions" />
            <div className="h-full bg-blue-500 w-[6%]" title="Previous Chat Turns" />
            <div className="h-full bg-cyan-400 w-[5%]" title="Your Current Message" />
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-purple-500" /> Instructions</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-500" /> Chat History</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyan-400" /> Your Prompt</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-400/50" /> Remaining Space</span>
          </div>
        </div>

        {/* Intermediate Representation Layers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {layers.map((layer) => {
            const isSelected = layer.layerIndex === selectedLayer;
            return (
              <button
                key={layer.layerIndex}
                type="button"
                onClick={() => setSelectedLayer(layer.layerIndex)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-pink-400 bg-pink-500/15 ring-2 ring-pink-400/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/70 hover:border-pink-400/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-pink-600 dark:text-pink-300 flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" />
                    {layer.layerName}
                  </span>
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {layer.focusArea}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {layer.summary}
                </p>
              </button>
            );
          })}
        </div>

        {activeLayer && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-pink-400" />
                Illustrative Token Activation in {activeLayer.layerName}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Not a prewritten lookup—synthesized dynamically
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {simulation.tokens.map((tok, idx) => {
                const strength = activeLayer.salienceByToken[idx] ?? 0.5;
                return (
                  <div
                    key={`${tok.id}-${idx}`}
                    className="rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all"
                    style={{
                      borderColor: `rgba(236, 72, 153, ${0.25 + strength * 0.7})`,
                      backgroundColor: `rgba(236, 72, 153, ${strength * 0.28})`,
                    }}
                  >
                    <span className="font-bold text-slate-900 dark:text-white">{tok.displayText}</span>
                    <span className="ml-1.5 text-[10px] text-pink-600 dark:text-pink-300">
                      {Math.round(strength * 100)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-500/25 bg-amber-50/70 dark:bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <Info className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            <strong>Important note:</strong> These layer highlights are simplified educational illustrations of hidden states. They do not reveal or reproduce a model’s private internal reasoning or hidden chain-of-thought.
          </span>
        </div>
      </div>
    );
  }

  if (currentStage === 7) return <ProbabilityVisualizer />;
  if (currentStage === 8) return <GenerationVisualizer />;

  // Stage 9: Post-processing & Response Delivery
  const deliverySteps = [
    {
      icon: FileCode2,
      title: '1. Output Decoding',
      desc: `Converts ${simulation.generationSteps.length} generated token IDs back into clean UTF-8 text.`,
      color: '#22d3ee',
    },
    {
      icon: Sparkles,
      title: '2. Formatting & Layout',
      desc: 'Applies readable paragraphs, line breaks, lists, or code blocks for the chat UI.',
      color: '#a855f7',
    },
    {
      icon: ShieldCheck,
      title: '3. Safety & Policy Checks',
      desc: 'Provider middleware may inspect responses for safety, policy compliance, or citations.',
      color: '#10b981',
    },
    {
      icon: MessageSquare,
      title: '4. Streamed to Chat UI',
      desc: 'Delivered smoothly to the simulated chat window on the left!',
      color: '#3b82f6',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {deliverySteps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="rounded-2xl border bg-white/80 dark:bg-slate-900/75 p-4 space-y-2"
              style={{ borderColor: `${step.color}55` }}
            >
              <div
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ backgroundColor: `${step.color}20`, color: step.color }}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">{step.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.desc}
              </p>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.25 }}
        className="rounded-2xl border border-cyan-300/60 dark:border-cyan-500/35 bg-gradient-to-br from-cyan-50/80 to-purple-50/70 dark:from-cyan-950/30 dark:to-purple-950/30 p-4 space-y-2"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            Final Delivered Assistant Response
          </span>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            ✓ Appeared in Chat Simulator
          </span>
        </div>
        <p className="whitespace-pre-line text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
          {simulation.finalResponse}
        </p>
      </motion.div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-200 dark:border-blue-500/25 bg-blue-50/70 dark:bg-blue-950/20 px-3.5 py-2.5 text-xs text-blue-800 dark:text-blue-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Provider differences:</strong> Post-processing steps—including safety classifiers, refusal behavior, and UI formatting—differ between ChatGPT, Grok, Claude, and other systems and are not fully public.
        </span>
      </div>
    </div>
  );
}
