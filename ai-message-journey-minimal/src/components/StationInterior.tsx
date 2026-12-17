import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Scissors, Send, CheckCircle2, Layers } from 'lucide-react';
import { computeCreativeOdds } from '../engine/playgroundEngine';
import { usePlaygroundStore } from '../store/playgroundStore';

export function StationInterior() {
  const currentStage = usePlaygroundStore((s) => s.currentStage);
  const simulation = usePlaygroundStore((s) => s.simulation);
  const selectedTokenIndex = usePlaygroundStore((s) => s.selectedTokenIndex);
  const setSelectedTokenIndex = usePlaygroundStore((s) => s.setSelectedTokenIndex);
  const creativity = usePlaygroundStore((s) => s.creativity);
  const cycleCreativity = usePlaygroundStore((s) => s.cycleCreativity);
  const generationCount = usePlaygroundStore((s) => s.generationCount);
  const advanceGeneration = usePlaygroundStore((s) => s.advanceGeneration);
  const speed = usePlaygroundStore((s) => s.speed);

  const [packed, setPacked] = useState(true);
  const [sliced, setSliced] = useState(true);
  const [activeLayer, setActiveLayer] = useState(2);

  useEffect(() => {
    if (currentStage === 2) {
      setPacked(false);
      const t = window.setTimeout(() => setPacked(true), 450);
      return () => window.clearTimeout(t);
    }
    if (currentStage === 3) {
      setSliced(false);
      const t = window.setTimeout(() => setSliced(true), 420);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [currentStage, simulation.userMessage]);

  useEffect(() => {
    if (currentStage !== 8) return;
    if (generationCount >= simulation.generatedTokens.length) return;
    const stepMs = Math.max(110, Math.round(320 / speed));
    const timer = window.setInterval(() => {
      advanceGeneration();
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [currentStage, generationCount, simulation.generatedTokens.length, advanceGeneration, speed]);

  const creativeOdds = useMemo(
    () => computeCreativeOdds(simulation.firstTokenLogits, creativity),
    [simulation.firstTokenLogits, creativity]
  );

  // Stage 1: Launch Message
  if (currentStage === 1) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-6 text-center space-y-5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-600 dark:text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" />
          Step 1 · Message Capsule Ready
        </div>

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative rounded-2xl border border-cyan-400/60 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 px-6 py-4 shadow-[0_0_32px_rgba(34,211,238,0.28)] max-w-md"
        >
          <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            “{simulation.userMessage}”
          </div>
          <motion.div
            animate={{ x: [0, 10, 0], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-300"
          >
            <Send className="h-3.5 w-3.5" />
            Launching into AI pipeline…
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Stage 2: Magnetic Context Packing
  if (currentStage === 2) {
    const blocks = [
      { label: 'Safety Rules', color: '#a855f7', hint: 'Be helpful & honest' },
      { label: 'Chat Memory', color: '#3b82f6', hint: 'Recent messages' },
      { label: 'Your Question', color: '#22d3ee', hint: simulation.userMessage },
    ];
    return (
      <div className="flex flex-col items-center justify-center h-full py-4 space-y-5">
        <button
          type="button"
          onClick={() => setPacked((p) => !p)}
          className="rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 transition-colors"
        >
          ✨ {packed ? 'Tap to unpack blocks' : 'Tap to snap blocks together!'}
        </button>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xl">
          {blocks.map((b, idx) => (
            <motion.div
              key={b.label}
              animate={{
                x: packed ? 0 : (idx - 1) * 18,
                y: packed ? 0 : idx % 2 === 0 ? -12 : 12,
                scale: packed ? 1 : 0.95,
              }}
              transition={{ type: 'spring', stiffness: 200, damping: 18 }}
              className="w-full sm:w-44 rounded-2xl border p-3.5 text-center backdrop-blur-md"
              style={{
                borderColor: `${b.color}88`,
                backgroundColor: `${b.color}18`,
                boxShadow: packed ? `0 0 22px ${b.color}25` : 'none',
              }}
            >
              <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: b.color }}>
                {b.label}
              </div>
              <div className="mt-1 text-xs text-slate-700 dark:text-slate-200 truncate">
                {b.hint}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          {packed ? '🧲 Snapped into one clean request packet!' : 'Blocks floating separately before assembly…'}
        </div>
      </div>
    );
  }

  // Stage 3: Laser Word Slicer
  if (currentStage === 3) {
    const tokens = simulation.tokens.slice(0, 10);
    const active = tokens[selectedTokenIndex] ?? tokens[0];
    return (
      <div className="flex flex-col items-center justify-center h-full py-3 space-y-5">
        <button
          type="button"
          onClick={() => setSliced((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/25 transition-all"
        >
          <Scissors className="h-3.5 w-3.5" />
          {sliced ? 'Click to re-slice with laser!' : 'Slicing into tokens…'}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-2xl px-2">
          {tokens.map((tok, idx) => {
            const isSelected = idx === selectedTokenIndex;
            return (
              <motion.button
                key={`${tok.id}-${idx}`}
                type="button"
                whileHover={{ y: -4, scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                  x: sliced ? 0 : idx % 2 === 0 ? -8 : 8,
                  rotate: sliced ? 0 : idx % 2 === 0 ? -2 : 2,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: idx * 0.04 }}
                onClick={() => setSelectedTokenIndex(idx)}
                className={`rounded-2xl border px-4 py-2.5 font-mono text-sm font-bold backdrop-blur-md transition-shadow ${
                  isSelected ? 'ring-2 ring-cyan-400 shadow-[0_0_24px_rgba(34,211,238,0.4)]' : ''
                }`}
                style={{
                  borderColor: `${tok.color}99`,
                  backgroundColor: `${tok.color}20`,
                  color: undefined,
                }}
              >
                <span className="text-slate-900 dark:text-white">{tok.displayText}</span>
                {tok.isSubword && (
                  <span className="ml-1.5 rounded bg-amber-400/25 px-1.5 py-0.5 text-[10px] text-amber-700 dark:text-amber-300">
                    piece
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {active && (
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white/75 dark:bg-slate-900/75 px-4 py-2 text-xs text-slate-700 dark:text-slate-200">
            Token <strong className="font-mono text-cyan-600 dark:text-cyan-300">“{active.displayText}”</strong> → Secret ID number <strong className="font-mono">#{active.id}</strong>
          </div>
        )}
      </div>
    );
  }

  // Stage 4: Meaning Galaxy
  if (currentStage === 4) {
    const anchors = [
      { word: 'gravity', x: 0.8, y: 0.22 },
      { word: 'star', x: 0.86, y: 0.36 },
      { word: 'coffee', x: 0.18, y: 0.78 },
    ];
    const tokens = simulation.tokens.slice(0, 7);
    const active = tokens[selectedTokenIndex] ?? tokens[0];

    return (
      <div className="flex flex-col items-center justify-center h-full py-2 space-y-2">
        <div className="rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-700 dark:text-purple-200">
          ✨ Tap any planet-word to see its Meaning Neighbors!
        </div>

        <div className="relative w-full max-w-xl h-56 rounded-2xl border border-purple-400/25 bg-slate-950/60 overflow-hidden">
          <svg viewBox="0 0 500 220" className="w-full h-full">
            {anchors.map((a) => (
              <g key={a.word}>
                <circle cx={a.x * 460 + 20} cy={a.y * 180 + 20} r={4} fill="#94a3b8" opacity={0.6} />
                <text x={a.x * 460 + 28} y={a.y * 180 + 24} className="fill-slate-400 text-[10px] font-mono">
                  {a.word}
                </text>
              </g>
            ))}

            {/* Elastic tether from active token to nearby anchors */}
            {active &&
              anchors.slice(0, 2).map((a) => (
                <motion.line
                  key={`tether-${a.word}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.55 }}
                  x1={active.xy.x * 460 + 20}
                  y1={active.xy.y * 180 + 20}
                  x2={a.x * 460 + 20}
                  y2={a.y * 180 + 20}
                  stroke="#a855f7"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              ))}

            {tokens.map((tok, idx) => {
              const cx = tok.xy.x * 460 + 20;
              const cy = tok.xy.y * 180 + 20;
              const isSelected = idx === selectedTokenIndex;
              return (
                <g
                  key={`${tok.id}-${idx}`}
                  className="cursor-pointer"
                  onClick={() => setSelectedTokenIndex(idx)}
                >
                  {isSelected && (
                    <circle cx={cx} cy={cy} r={18} fill="rgba(168,85,247,0.22)" stroke="#c084fc" strokeWidth={1.5} />
                  )}
                  <circle cx={cx} cy={cy} r={isSelected ? 8 : 6} fill={tok.color} />
                  <text
                    x={cx}
                    y={cy - 11}
                    textAnchor="middle"
                    className="fill-white text-[11px] font-mono font-bold"
                  >
                    {tok.displayText}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  // Stage 5: Hero Showcase — Attention Lens & Rainbow Beams!
  if (currentStage === 5) {
    const tokens = simulation.tokens.filter((t) => !t.isPunctuation).slice(0, 6);
    const safeIdx = Math.min(selectedTokenIndex, Math.max(0, tokens.length - 1));
    const weights = simulation.attentionMatrix[safeIdx] ?? [];

    // Arrange tokens around the central Attention Lens ring
    const positions = tokens.map((_, idx) => {
      const angle = ((idx / Math.max(1, tokens.length)) * Math.PI * 2) - Math.PI * 0.78;
      return {
        x: 280 + Math.cos(angle) * 175,
        y: 120 + Math.sin(angle) * 76,
      };
    });

    const sourcePos = positions[safeIdx] ?? { x: 160, y: 120 };
    const lensCenter = { x: 280, y: 120 };

    return (
      <div className="relative flex flex-col items-center justify-center h-full py-2 space-y-2">
        <div className="rounded-full border border-cyan-400/35 bg-slate-900/75 px-3.5 py-1 text-xs font-medium text-cyan-200 shadow-sm">
          ✨ Hover or tap any glowing word!
        </div>

        <div className="relative w-full max-w-2xl h-60">
          <svg viewBox="0 0 560 240" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="rainbowBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>

            {/* Rainbow energy beams curving from focused word through the Attention Lens */}
            {tokens.map((_, targetIdx) => {
              if (targetIdx === safeIdx) return null;
              const w = weights[targetIdx] ?? 0.15;
              if (w < 0.08) return null;
              const targetPos = positions[targetIdx];
              const pathD = `M ${sourcePos.x} ${sourcePos.y} Q ${lensCenter.x} ${lensCenter.y}, ${targetPos.x} ${targetPos.y}`;
              return (
                <g key={`beam-${safeIdx}-${targetIdx}`}>
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke="url(#rainbowBeam)"
                    strokeWidth={1.8 + w * 7}
                    strokeLinecap="round"
                    initial={{ opacity: 0.15 }}
                    animate={{ opacity: Math.min(0.95, 0.35 + w * 1.3) }}
                    transition={{ duration: 0.35 }}
                  />
                  <motion.circle
                    r={3.5}
                    fill="#ffffff"
                    animate={{
                      cx: [sourcePos.x, lensCenter.x, targetPos.x],
                      cy: [sourcePos.y, lensCenter.y, targetPos.y],
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: targetIdx * 0.18, ease: 'easeInOut' }}
                  />
                </g>
              );
            })}

            {/* Central Spinning Crystal Attention Lens */}
            <g transform={`translate(${lensCenter.x}, ${lensCenter.y})`}>
              <motion.circle
                r={36}
                fill="rgba(168,85,247,0.12)"
                stroke="#22d3ee"
                strokeWidth={2}
                strokeDasharray="8 5"
                animate={{ rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              />
              <motion.circle
                r={24}
                fill="rgba(34,211,238,0.15)"
                stroke="#c084fc"
                strokeWidth={2}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              />
              <text y={4} textAnchor="middle" className="fill-white text-[9px] font-bold tracking-wide">
                LENS
              </text>
              <text y={50} textAnchor="middle" className="fill-cyan-300 text-[10px] font-semibold">
                Attention Lens
              </text>
            </g>

            {/* Floating Interactive Word Tiles */}
            {tokens.map((tok, idx) => {
              const pos = positions[idx];
              const isFocus = idx === safeIdx;
              return (
                <g
                  key={`tile-${tok.id}-${idx}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setSelectedTokenIndex(idx)}
                  onClick={() => setSelectedTokenIndex(idx)}
                >
                  <rect
                    x={pos.x - 44}
                    y={pos.y - 18}
                    width={88}
                    height={36}
                    rx={14}
                    fill={isFocus ? 'rgba(34, 211, 238, 0.28)' : 'rgba(15, 23, 42, 0.85)'}
                    stroke={isFocus ? '#22d3ee' : tok.color}
                    strokeWidth={isFocus ? 2.5 : 1.5}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 5}
                    textAnchor="middle"
                    className="fill-white text-[13px] font-bold"
                  >
                    {tok.displayText}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  // Stage 6: Thinking Through Deeper Layers
  if (currentStage === 6) {
    const layers = [
      { id: 1, name: '1. Grammar Check', desc: 'Spots verbs, nouns & word order', color: '#22d3ee' },
      { id: 2, name: '2. Big Ideas', desc: 'Connects concepts across your prompt', color: '#a855f7' },
      { id: 3, name: '3. Answer Plan', desc: 'Prepares the best opening direction', color: '#ec4899' },
    ];
    return (
      <div className="flex flex-col items-center justify-center h-full py-4 space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/35 bg-pink-500/15 px-3 py-1 text-xs font-semibold text-pink-600 dark:text-pink-200">
          <Layers className="h-3.5 w-3.5" />
          Tap any layer to zoom into that depth
        </div>

        <div className="w-full max-w-md space-y-2.5">
          {layers.map((l) => {
            const active = l.id === activeLayer;
            return (
              <motion.button
                key={l.id}
                type="button"
                whileHover={{ scale: 1.02 }}
                onClick={() => setActiveLayer(l.id)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                  active ? 'ring-2 ring-pink-400 shadow-lg' : 'opacity-75 hover:opacity-100'
                }`}
                style={{
                  borderColor: `${l.color}88`,
                  backgroundColor: `${l.color}${active ? '25' : '12'}`,
                }}
              >
                <div className="text-sm font-bold text-slate-900 dark:text-white">{l.name}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">{l.desc}</div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // Stage 7: Word Spinner (Creativity Dial Playground)
  if (currentStage === 7) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-3 space-y-4">
        <button
          type="button"
          onClick={cycleCreativity}
          className="rounded-full border border-amber-400/45 bg-amber-500/15 px-4 py-1 text-xs font-bold text-amber-700 dark:text-amber-200 hover:bg-amber-500/25 transition-all"
        >
          🎛️ Tap to switch Creativity: <span className="uppercase">{creativity}</span>
        </button>

        <div className="w-full max-w-md space-y-2.5">
          {creativeOdds.map((opt) => {
            const pct = Math.round(opt.probability * 100);
            return (
              <div key={opt.token} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="font-mono text-slate-900 dark:text-white">
                    “{opt.token}” {opt.isSelected && '✨ Chosen!'}
                  </span>
                  <span className="font-mono text-amber-600 dark:text-amber-300">{pct}%</span>
                </div>
                <div className="h-3.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    animate={{ width: `${Math.max(4, pct)}%` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                    className={`h-full rounded-full ${
                      opt.isSelected
                        ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                        : 'bg-gradient-to-r from-amber-400 to-pink-500 opacity-75'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Simulated educational probabilities (not live model output).
        </div>
      </div>
    );
  }

  // Stage 8: Boomerang Writer (One Token at a Time)
  if (currentStage === 8) {
    const visible = simulation.generatedTokens.slice(0, generationCount);
    return (
      <div className="flex flex-col items-center justify-center h-full py-4 space-y-4">
        <div className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-200">
          🪃 Adding 1 word at a time ({visible.length}/{simulation.generatedTokens.length})
        </div>

        <div className="w-full max-w-xl rounded-2xl border border-emerald-400/35 bg-white/80 dark:bg-slate-950/75 p-4 min-h-[110px] leading-relaxed">
          <div className="flex flex-wrap gap-y-1.5 items-baseline">
            {visible.map((tok, i) => (
              <motion.span
                key={`${i}-${tok}`}
                initial={{ opacity: 0, scale: 0.75, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`rounded px-1 font-mono text-sm whitespace-pre ${
                  i === visible.length - 1
                    ? 'bg-emerald-400/25 text-emerald-700 dark:text-emerald-200 font-bold ring-1 ring-emerald-400'
                    : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {tok}
              </motion.span>
            ))}
            {visible.length < simulation.generatedTokens.length && (
              <span className="ml-1 inline-block h-4 w-2 rounded-sm bg-emerald-400 animate-pulse" />
            )}
          </div>
        </div>
      </div>
    );
  }

  // Stage 9: Answer Delivered!
  return (
    <div className="flex flex-col items-center justify-center h-full py-4 space-y-4 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-4 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-200"
      >
        <CheckCircle2 className="h-4 w-4" />
        Decoded, Checked &amp; Sent to Chat!
      </motion.div>

      <div className="max-w-xl rounded-2xl border border-cyan-400/35 bg-white/85 dark:bg-slate-900/80 p-4 text-left text-sm text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed shadow-lg">
        {simulation.finalResponse}
      </div>
    </div>
  );
}
