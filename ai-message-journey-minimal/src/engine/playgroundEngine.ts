import { PlaygroundSimulation, PlaygroundToken, ProbabilityOption, StageId, StageStory } from '../types';

export const STARTER_PROMPTS = [
  { id: 'black-holes', emoji: '🕳️', label: 'Black Holes', prompt: 'Explain how black holes work.' },
  { id: 'blue-sky', emoji: '🌌', label: 'Blue Sky', prompt: 'Why is the sky blue?' },
  { id: 'robot-haiku', emoji: '🤖', label: 'Robot Haiku', prompt: 'Write a haiku about a curious robot.' },
];

export const STAGE_STORIES: StageStory[] = [
  {
    id: 1,
    shortTitle: 'Launch Message',
    curiosityTitle: 'Stage 1 · Your Message Launches!',
    curiosityBite: 'The instant you press Enter, your question turns into a digital packet racing into the AI’s pipeline.',
    secretMathTitle: 'Turn Capture',
    secretMathNote: 'The chat app packages your text string plus conversation state into a single request (no proprietary model internals exposed).',
    accentColor: '#22d3ee',
  },
  {
    id: 2,
    shortTitle: 'Pack Context',
    curiosityTitle: 'Stage 2 · Packing Context Together',
    curiosityBite: 'Your question doesn’t travel alone—the app snaps hidden rules and chat memory onto it like train cars.',
    secretMathTitle: 'Structured Prompt Sequence',
    secretMathNote: 'Different AI assistants (ChatGPT, Grok, Claude) use their own private formats to combine instructions, memory, and your message.',
    accentColor: '#38bdf8',
  },
  {
    id: 3,
    shortTitle: 'Word Slicer',
    curiosityTitle: 'Stage 3 · Slicing Words into Tokens',
    curiosityBite: 'AI doesn’t read whole sentences—it slices words into reusable puzzle pieces called tokens, like "hole" + "s"!',
    secretMathTitle: 'Subword Tokenization',
    secretMathFormula: '\\text{Text} \\;\\longrightarrow\\; [t_1, t_2, \\dots, t_n]',
    secretMathNote: 'This playground uses a simplified educational slicer; real AI models use private vocabularies with tens of thousands of tokens.',
    accentColor: '#818cf8',
  },
  {
    id: 4,
    shortTitle: 'Meaning Galaxy',
    curiosityTitle: 'Stage 4 · Mapping Words to a Meaning Galaxy',
    curiosityBite: 'Each token turns into GPS coordinates in a galaxy of ideas—so "black" and "hole" orbit near "gravity" and "star"!',
    secretMathTitle: 'Vector Embeddings',
    secretMathFormula: '\\mathbf{e}_i = E[t_i] \\in \\mathbb{R}^d',
    secretMathNote: 'Instead of 2 coordinates on this screen, real models place words inside spaces with thousands of dimensions.',
    accentColor: '#a855f7',
  },
  {
    id: 5,
    shortTitle: 'Brain Connections',
    curiosityTitle: 'Stage 5 · The Attention Lens',
    curiosityBite: 'Just like magnets, "black" pulls strongly on "holes" so the AI knows you mean deep space—not black paint!',
    secretMathTitle: 'Scaled Dot-Product Attention',
    secretMathFormula: '\\text{Attention}(Q,K,V)=\\text{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V',
    secretMathNote: 'Every word asks a Query (Q) and matches Keys (K) to gather useful Values (V) from other words in your sentence.',
    accentColor: '#ec4899',
  },
  {
    id: 6,
    shortTitle: 'Deep Layers',
    curiosityTitle: 'Stage 6 · Thinking Through Deeper Layers',
    curiosityBite: 'Instead of looking up a prewritten answer, signals ripple through many layers—first grammar, then big ideas, then a plan.',
    secretMathTitle: 'Stacked Transformer Layers',
    secretMathFormula: 'h^{(l+1)} = \\text{Block}_l\\bigl(h^{(l)}\\bigr)',
    secretMathNote: 'This is a playful illustration of how hidden states evolve across layers—not private chain-of-thought.',
    accentColor: '#f472b6',
  },
  {
    id: 7,
    shortTitle: 'Word Spinner',
    curiosityTitle: 'Stage 7 · Guessing the Best Next Word',
    curiosityBite: 'The AI scores thousands of possible next words and spins a weighted wheel—try changing Creativity to watch the odds shift!',
    secretMathTitle: 'Temperature Softmax',
    secretMathFormula: 'P(w_i)=\\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}',
    secretMathNote: 'These percentages are simulated educational examples showing how temperature T affects word choice.',
    accentColor: '#f59e0b',
  },
  {
    id: 8,
    shortTitle: 'Boomerang Writer',
    curiosityTitle: 'Stage 8 · Writing One Word at a Time',
    curiosityBite: 'AI writes like a boomerang—each new word flies back into the model to help predict the very next word!',
    secretMathTitle: 'Autoregressive Generation',
    secretMathFormula: 'P(y_1,\\dots,y_m\\mid x)=\\prod_{t=1}^m P(y_t\\mid x,y_{<t})',
    secretMathNote: 'The model repeats this predict-and-append loop until it hits a stop signal.',
    accentColor: '#10b981',
  },
  {
    id: 9,
    shortTitle: 'Answer Delivered',
    curiosityTitle: 'Stage 9 · Checked, Polished & Delivered!',
    curiosityBite: 'Finally, number tokens turn back into crisp readable words, pass quick safety checks, and stream right into your chat!',
    secretMathTitle: 'Detokenization & Delivery',
    secretMathNote: 'Exact safety filters and formatting rules differ between ChatGPT, Grok, Claude, and other providers.',
    accentColor: '#06b6d4',
  },
];

export function getStageStory(id: StageId): StageStory {
  return STAGE_STORIES.find((s) => s.id === id) ?? STAGE_STORIES[0];
}

const COLORS = ['#22d3ee', '#a855f7', '#3b82f6', '#ec4899', '#10b981', '#f59e0b'];

function hashId(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 90000) + 1000;
}

const GALAXY_MAP: Record<string, { x: number; y: number; neighbors: string[] }> = {
  explain: { x: 0.24, y: 0.32, neighbors: ['teach', 'describe'] },
  how: { x: 0.32, y: 0.62, neighbors: ['why', 'process'] },
  black: { x: 0.72, y: 0.3, neighbors: ['hole', 'dark', 'space'] },
  hole: { x: 0.79, y: 0.24, neighbors: ['gravity', 'star'] },
  s: { x: 0.83, y: 0.34, neighbors: ['many', 'plural'] },
  work: { x: 0.48, y: 0.48, neighbors: ['operate', 'behave'] },
  sky: { x: 0.78, y: 0.36, neighbors: ['blue', 'clouds'] },
  blue: { x: 0.72, y: 0.45, neighbors: ['sky', 'light'] },
  robot: { x: 0.65, y: 0.38, neighbors: ['machine', 'circuits'] },
  haiku: { x: 0.34, y: 0.44, neighbors: ['poem', 'verse'] },
  curi: { x: 0.42, y: 0.28, neighbors: ['wonder', 'ask'] },
  ous: { x: 0.47, y: 0.34, neighbors: ['quality', 'trait'] },
};

const STOP = new Set(['the', 'a', 'is', 'are', 'to', 'of', 'in', 'how', 'why', 'about']);

export function buildMinimalSimulation(rawMessage: string): PlaygroundSimulation {
  const userMessage = rawMessage.trim() || 'Explain how black holes work.';
  const matches = userMessage.match(/\s?[A-Za-z0-9]+|\s?[^\sA-Za-z0-9]/g) ?? [];

  const tokens: PlaygroundToken[] = [];
  let idx = 0;

  for (const seg of matches) {
    const lead = seg.startsWith(' ');
    const core = lead ? seg.slice(1) : seg;
    const isPunct = /^[^\w\s]+$/.test(core);

    const pieces: { text: string; sub: boolean }[] = [];
    if (isPunct) {
      pieces.push({ text: seg, sub: false });
    } else if (core.toLowerCase() === 'holes') {
      pieces.push({ text: `${lead ? ' ' : ''}hole`, sub: false }, { text: 's', sub: true });
    } else if (core.toLowerCase() === 'curious') {
      pieces.push({ text: `${lead ? ' ' : ''}curi`, sub: false }, { text: 'ous', sub: true });
    } else if (core.length >= 8) {
      const cut = Math.ceil(core.length * 0.62);
      pieces.push(
        { text: `${lead ? ' ' : ''}${core.slice(0, cut)}`, sub: false },
        { text: core.slice(cut), sub: true }
      );
    } else {
      pieces.push({ text: seg, sub: false });
    }

    for (const p of pieces) {
      const clean = p.text.trim().toLowerCase();
      const mapEntry = GALAXY_MAP[clean];
      const category: PlaygroundToken['category'] = isPunct
        ? 'punctuation'
        : p.sub
          ? 'modifier'
          : STOP.has(clean)
            ? 'syntax'
            : clean === 'explain' || clean === 'write' || clean === 'work'
              ? 'action'
              : 'concept';

      const id = hashId(p.text);
      const xy = mapEntry
        ? { x: mapEntry.x, y: mapEntry.y }
        : isPunct
          ? { x: 0.5, y: 0.78 }
          : {
              x: 0.25 + ((id % 55) / 100),
              y: 0.22 + (((id >> 3) % 52) / 100),
            };

      tokens.push({
        index: idx,
        text: p.text,
        displayText: p.text.startsWith(' ') ? p.text.slice(1) : p.text,
        id,
        color: COLORS[idx % COLORS.length],
        isSubword: p.sub,
        isPunctuation: isPunct,
        category,
        xy,
        neighbors: mapEntry?.neighbors ?? ['context', 'meaning'],
      });
      idx++;
    }
  }

  // Attention matrix (rows normalized)
  const attentionMatrix: number[][] = tokens.map((ti, i) => {
    const raw = tokens.map((tj, j) => {
      let score = 0.25;
      if (i === j) score += 0.35;
      if (tj.category === 'concept') score += 0.9;
      if (ti.category === 'action' && tj.category === 'concept') score += 0.85;
      if (ti.isSubword && j === i - 1) score += 1.4;
      if (tj.isSubword && i === j - 1) score += 1.1;
      if (tj.isPunctuation || tj.category === 'syntax') score -= 0.15;
      return Math.exp(score);
    });
    const sum = raw.reduce((a, b) => a + b, 0);
    return raw.map((v) => Number((v / sum).toFixed(3)));
  });

  // Curated responses
  if (/black\s*hole/i.test(userMessage)) {
    return {
      userMessage,
      tokens,
      attentionMatrix,
      firstTokenLogits: [
        { token: 'A', logit: 4.8 },
        { token: 'Black', logit: 3.9 },
        { token: 'The', logit: 3.1 },
        { token: 'Space', logit: 2.2 },
      ],
      generatedTokens: [
        'A', ' black', ' hole', ' is', ' a', ' spot', ' in', ' space', ' where',
        ' gravity', ' pulls', ' so', ' hard', ' not', ' even', ' light', ' can', ' escape', '.',
      ],
      finalResponse:
        'A black hole is a spot in space where gravity pulls so hard that not even light can escape once it gets too close.\n\nIt usually forms when a giant star collapses into a super-tiny space!',
    };
  }

  if (/sky.*blue|blue.*sky/i.test(userMessage)) {
    return {
      userMessage,
      tokens,
      attentionMatrix,
      firstTokenLogits: [
        { token: 'The', logit: 4.7 },
        { token: 'Sunlight', logit: 4.0 },
        { token: 'Blue', logit: 2.9 },
        { token: 'Earth', logit: 2.1 },
      ],
      generatedTokens: [
        'The', ' sky', ' looks', ' blue', ' because', ' air', ' scatters', ' short',
        ' blue', ' waves', ' of', ' sunlight', ' in', ' every', ' direction', '.',
      ],
      finalResponse:
        'The sky looks blue because Earth’s air scatters short blue waves of sunlight in every direction—filling the daytime sky with blue!',
    };
  }

  if (/haiku|robot/i.test(userMessage)) {
    return {
      userMessage,
      tokens,
      attentionMatrix,
      firstTokenLogits: [
        { token: 'Metal', logit: 4.5 },
        { token: 'Silver', logit: 3.8 },
        { token: 'Tiny', logit: 3.3 },
        { token: 'A', logit: 2.4 },
      ],
      generatedTokens: [
        'Metal', ' eyes', ' blink', ' bright', ',', ' asking', ' why', ' the',
        ' stars', ' shine', ' far', '—', ' circuits', ' dream', ' of', ' dawn', '.',
      ],
      finalResponse: 'Metal eyes blink bright,\nAsking why the stars shine far—\nCircuits dream of dawn.',
    };
  }

  const topic = userMessage.replace(/[?.!]+$/, '').split(/\s+/).slice(0, 5).join(' ');
  return {
    userMessage,
    tokens,
    attentionMatrix,
    firstTokenLogits: [
      { token: 'Here', logit: 4.5 },
      { token: 'To', logit: 3.7 },
      { token: 'Let’s', logit: 3.0 },
      { token: 'Great', logit: 2.2 },
    ],
    generatedTokens: [
      'Here', ' is', ' how', ' AI', ' explores', ` "${topic}"`, ':', ' connecting',
      ' your', ' words', ' one', ' piece', ' at', ' a', ' time', '.',
    ],
    finalResponse: `Here is how AI explores "${topic}": connecting your words step by step and predicting one helpful token at a time!`,
  };
}

export function computeCreativeOdds(
  logits: { token: string; logit: number }[],
  creativity: 'focused' | 'balanced' | 'wild'
): ProbabilityOption[] {
  const temp = creativity === 'focused' ? 0.25 : creativity === 'balanced' ? 0.75 : 1.75;
  const scaled = logits.map((l) => l.logit / temp);
  const max = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);

  const selectedIndex = creativity === 'wild' ? 1 : 0;

  return logits
    .map((l, i) => ({
      token: l.token,
      logit: l.logit,
      probability: exps[i] / sum,
      isSelected: i === selectedIndex,
    }))
    .sort((a, b) => b.probability - a.probability);
}
