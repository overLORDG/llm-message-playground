import { GenerationStep } from '../types';

interface CuratedScenario {
  match: RegExp;
  firstCandidates: { token: string; logit: number }[];
  tokens: string[];
  finalResponse: string;
}

const CURATED_SCENARIOS: CuratedScenario[] = [
  {
    match: /black\s*hole/i,
    firstCandidates: [
      { token: 'A', logit: 4.85 },
      { token: 'Black', logit: 3.92 },
      { token: 'The', logit: 3.18 },
      { token: 'Space', logit: 2.05 },
      { token: 'Gravity', logit: 1.72 },
    ],
    tokens: [
      'A',
      ' black',
      ' hole',
      ' is',
      ' a',
      ' region',
      ' of',
      ' space',
      ' where',
      ' gravity',
      ' is',
      ' so',
      ' intense',
      ' that',
      ' nothing',
      '—not',
      ' even',
      ' light',
      '—can',
      ' escape',
      ' once',
      ' it',
      ' crosses',
      ' the',
      ' event',
      ' horizon',
      '.',
    ],
    finalResponse:
      'A black hole is a region of space where gravity is so intense that nothing—not even light—can escape once it crosses the event horizon.\n\nIt usually forms when a massive star collapses under its own weight at the end of its life, packing enormous mass into a tiny space and deeply curving spacetime around it.',
  },
  {
    match: /haiku|robot/i,
    firstCandidates: [
      { token: 'Metal', logit: 4.42 },
      { token: 'Tiny', logit: 3.88 },
      { token: 'Silver', logit: 3.51 },
      { token: 'A', logit: 2.94 },
      { token: 'Wires', logit: 1.89 },
    ],
    tokens: [
      'Metal',
      ' eyes',
      ' blink',
      ' bright',
      ',',
      ' asking',
      ' why',
      ' the',
      ' stars',
      ' shine',
      ' far',
      '—',
      ' circuits',
      ' dream',
      ' of',
      ' dawn',
      '.',
    ],
    finalResponse:
      'Metal eyes blink bright,\nAsking why the stars shine far—\nCircuits dream of dawn.',
  },
  {
    match: /sky.*blue|blue.*sky/i,
    firstCandidates: [
      { token: 'The', logit: 4.71 },
      { token: 'Sunlight', logit: 4.05 },
      { token: 'Our', logit: 3.12 },
      { token: 'Blue', logit: 2.44 },
      { token: 'When', logit: 1.98 },
    ],
    tokens: [
      'The',
      ' sky',
      ' looks',
      ' blue',
      ' because',
      ' Earth’s',
      ' atmosphere',
      ' scatters',
      ' short',
      ' blue',
      ' light',
      ' waves',
      ' from',
      ' the',
      ' Sun',
      ' in',
      ' every',
      ' direction',
      '.',
    ],
    finalResponse:
      'The sky looks blue because Earth’s atmosphere scatters short blue light waves from the Sun in every direction.\n\nSunlight contains all colors of the rainbow, but blue wavelengths bump into air molecules much more often than red ones, filling the daytime sky with blue.',
  },
  {
    match: /neural\s*network|learn/i,
    firstCandidates: [
      { token: 'Neural', logit: 4.63 },
      { token: 'A', logit: 3.95 },
      { token: 'They', logit: 3.22 },
      { token: 'Think', logit: 2.41 },
      { token: 'Modern', logit: 1.91 },
    ],
    tokens: [
      'Neural',
      ' networks',
      ' learn',
      ' by',
      ' making',
      ' predictions',
      ',',
      ' measuring',
      ' their',
      ' mistakes',
      ',',
      ' and',
      ' gently',
      ' tuning',
      ' millions',
      ' of',
      ' weights',
      '.',
    ],
    finalResponse:
      'Neural networks learn by making predictions, measuring their mistakes, and gently tuning millions of weights.\n\nOver thousands of examples, small mathematical adjustments help the network recognize patterns—from grammar and facts to how concepts relate.',
  },
];

function buildCandidatesForStep(chosenToken: string, stepIdx: number): { token: string; logit: number }[] {
  const clean = chosenToken.trim();
  const distractorsPool = [
    [' the', ' a', ' this', ' an'],
    [' system', ' process', ' pattern', ' idea'],
    [' works', ' forms', ' creates', ' connects'],
    [' with', ' through', ' inside', ' around'],
    ['!', '.', '—', ','],
  ];
  const pool = distractorsPool[stepIdx % distractorsPool.length].filter(
    (d) => d.trim().toLowerCase() !== clean.toLowerCase()
  );

  return [
    { token: chosenToken, logit: 4.6 },
    { token: pool[0] ?? ' that', logit: 3.2 },
    { token: pool[1] ?? ' and', logit: 2.4 },
    { token: pool[2] ?? ' in', logit: 1.6 },
  ];
}

export function buildGenerationPlan(userMessage: string): {
  firstTokenCandidates: { token: string; logit: number }[];
  generationSteps: GenerationStep[];
  finalResponse: string;
} {
  const matched = CURATED_SCENARIOS.find((s) => s.match.test(userMessage));

  if (matched) {
    let prefix = '';
    const generationSteps: GenerationStep[] = matched.tokens.map((tok, idx) => {
      const step: GenerationStep = {
        stepIndex: idx,
        prefix,
        nextToken: tok,
        candidates: idx === 0 ? matched.firstCandidates : buildCandidatesForStep(tok, idx),
      };
      prefix += tok;
      return step;
    });

    return {
      firstTokenCandidates: matched.firstCandidates,
      generationSteps,
      finalResponse: matched.finalResponse,
    };
  }

  // Deterministic custom-message generator
  const cleanedTopic = userMessage
    .trim()
    .replace(/[?.!]+$/, '')
    .split(/\s+/)
    .slice(0, 6)
    .join(' ');
  const topicPhrase = cleanedTopic || 'your question';

  const firstTokenCandidates = [
    { token: 'Here', logit: 4.55 },
    { token: 'To', logit: 3.74 },
    { token: 'Your', logit: 3.05 },
    { token: 'Let’s', logit: 2.42 },
    { token: 'Great', logit: 1.88 },
  ];

  const customTokens = [
    'Here',
    ' is',
    ' a',
    ' clear',
    ' way',
    ' to',
    ' explore',
    ` "${topicPhrase}"`,
    ':',
    ' the',
    ' model',
    ' connects',
    ' your',
    ' words',
    ' to',
    ' learned',
    ' patterns',
    ' and',
    ' builds',
    ' an',
    ' answer',
    ' token',
    ' by',
    ' token',
    '.',
  ];

  let prefix = '';
  const generationSteps: GenerationStep[] = customTokens.map((tok, idx) => {
    const step: GenerationStep = {
      stepIndex: idx,
      prefix,
      nextToken: tok,
      candidates: idx === 0 ? firstTokenCandidates : buildCandidatesForStep(tok, idx),
    };
    prefix += tok;
    return step;
  });

  const finalResponse = `${customTokens.join('')}\n\nNote: This playground uses an offline educational simulator to illustrate the pipeline—real AI assistants run billions of learned parameters on specialized servers to answer your specific topic in full detail.`;

  return {
    firstTokenCandidates,
    generationSteps,
    finalResponse,
  };
}
