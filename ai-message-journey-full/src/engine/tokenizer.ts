import { Token } from '../types';

const TOKEN_COLORS = [
  '#22d3ee', // cyan
  '#a855f7', // purple
  '#3b82f6', // blue
  '#ec4899', // pink
  '#10b981', // emerald
  '#f59e0b', // amber
  '#6366f1', // indigo
  '#14b8a6', // teal
];

// Curated vocabulary IDs so common educational prompts have memorable, deterministic IDs
const KNOWN_VOCAB_IDS: Record<string, number> = {
  Explain: 18421,
  ' how': 703,
  ' black': 2042,
  ' hole': 9104,
  s: 82,
  ' work': 670,
  '.': 13,
  '?': 30,
  '!': 0,
  ',': 11,
  Write: 10944,
  ' a': 264,
  ' haiku': 54120,
  ' about': 922,
  ' curi': 28311,
  ous: 516,
  ' robot': 12585,
  Why: 5195,
  ' is': 374,
  ' the': 279,
  ' sky': 13180,
  ' blue': 6437,
  How: 4438,
  ' do': 656,
  ' neur': 31405,
  al: 278,
  ' network': 4009,
  ' learn': 4048,
  ' gravity': 21048,
  ' quantum': 32910,
  ' comput': 9123,
  ing: 287,
  tion: 365,
  ment: 1280,
  ed: 292,
  ly: 398,
};

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'is',
  'are',
  'was',
  'were',
  'to',
  'of',
  'in',
  'on',
  'for',
  'and',
  'or',
  'how',
  'why',
  'what',
  'do',
  'does',
  'about',
  'with',
]);

const ACTION_WORDS = new Set([
  'explain',
  'write',
  'work',
  'learn',
  'create',
  'make',
  'think',
  'bend',
  'pull',
  'scatter',
  'compute',
  'predict',
  'generate',
  'run',
  'teach',
]);

const MODIFIER_SUFFIXES = ['ing', 'tion', 'ment', 'ness', 'ous', 'able', 'ly', 'ed', 'al', 's'];

function stableHashId(piece: string): number {
  if (KNOWN_VOCAB_IDS[piece] !== undefined) {
    return KNOWN_VOCAB_IDS[piece];
  }
  let hash = 2166136261;
  for (let i = 0; i < piece.length; i++) {
    hash ^= piece.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 98000) + 1000;
}

function classifyCategory(raw: string, isSubword: boolean, isPunct: boolean): Token['category'] {
  if (isPunct) return 'punctuation';
  const clean = raw.trim().toLowerCase();
  if (STOP_WORDS.has(clean)) return 'syntax';
  if (ACTION_WORDS.has(clean)) return 'action';
  if (isSubword || MODIFIER_SUFFIXES.includes(clean)) return 'modifier';
  if (clean.length >= 5) return 'concept';
  return 'entity';
}

/**
 * Splits a single word into simplified educational subword chunks so users see
 * how BPE/WordPiece-style tokenizers differ from naive space-splitting.
 * Note: This is an educational approximation, NOT an exact model tokenizer.
 */
function splitIntoSubwords(word: string, leadingSpace: boolean): { text: string; isSubword: boolean }[] {
  const prefix = leadingSpace ? ' ' : '';
  const lower = word.toLowerCase();

  // Explicit illustrative splits for engaging pedagogy
  if (lower === 'holes') {
    return [
      { text: `${prefix}${word.slice(0, 4)}`, isSubword: false },
      { text: word.slice(4), isSubword: true },
    ];
  }
  if (lower === 'curious') {
    return [
      { text: `${prefix}${word.slice(0, 4)}`, isSubword: false },
      { text: word.slice(4), isSubword: true },
    ];
  }
  if (lower === 'neural' || lower === 'networks' || lower === 'computing') {
    if (lower === 'neural') {
      return [
        { text: `${prefix}${word.slice(0, 4)}`, isSubword: false },
        { text: word.slice(4), isSubword: true },
      ];
    }
    if (lower === 'networks') {
      return [
        { text: `${prefix}${word.slice(0, 7)}`, isSubword: false },
        { text: word.slice(7), isSubword: true },
      ];
    }
  }

  // General suffix splitting for longer words (>= 7 chars)
  const suffixes = ['tion', 'ment', 'ness', 'able', 'ing', 'ous', 'ers', 'ies', 'ed', 'ly', 'al'];
  if (word.length >= 7) {
    for (const suffix of suffixes) {
      if (lower.endsWith(suffix) && word.length - suffix.length >= 3) {
        const stem = word.slice(0, word.length - suffix.length);
        const tail = word.slice(word.length - suffix.length);
        return [
          { text: `${prefix}${stem}`, isSubword: false },
          { text: tail, isSubword: true },
        ];
      }
    }
  }

  // Split very long words (> 10 chars) into 2 subword pieces
  if (word.length > 10) {
    const mid = Math.ceil(word.length * 0.6);
    return [
      { text: `${prefix}${word.slice(0, mid)}`, isSubword: false },
      { text: word.slice(mid), isSubword: true },
    ];
  }

  return [{ text: `${prefix}${word}`, isSubword: false }];
}

export function tokenizeEducational(input: string): {
  tokens: Token[];
  naiveWordCount: number;
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { tokens: [], naiveWordCount: 0 };
  }

  const naiveWordCount = trimmed.split(/\s+/).filter(Boolean).length;

  // Match optional leading space + word characters OR punctuation/symbols
  const matches = trimmed.match(/\s?[A-Za-z0-9]+|\s?[^\sA-Za-z0-9]/g) ?? [];
  const tokens: Token[] = [];
  let tokenIndex = 0;

  for (const segment of matches) {
    const leadingSpace = segment.startsWith(' ');
    const core = leadingSpace ? segment.slice(1) : segment;
    const isPunct = /^[^\w\s]+$/.test(core);

    if (isPunct) {
      const text = segment;
      tokens.push({
        index: tokenIndex,
        text,
        displayText: text.startsWith(' ') ? `·${core}` : core,
        id: stableHashId(text),
        color: TOKEN_COLORS[tokenIndex % TOKEN_COLORS.length],
        isSubword: false,
        isPunctuation: true,
        byteLength: new TextEncoder().encode(text).length,
        category: 'punctuation',
      });
      tokenIndex++;
      continue;
    }

    const pieces = splitIntoSubwords(core, leadingSpace);
    for (const piece of pieces) {
      const displayText = piece.text.startsWith(' ')
        ? `·${piece.text.slice(1)}`
        : piece.text;

      tokens.push({
        index: tokenIndex,
        text: piece.text,
        displayText,
        id: stableHashId(piece.text),
        color: TOKEN_COLORS[tokenIndex % TOKEN_COLORS.length],
        isSubword: piece.isSubword,
        isPunctuation: false,
        byteLength: new TextEncoder().encode(piece.text).length,
        category: classifyCategory(piece.text, piece.isSubword, false),
      });
      tokenIndex++;
    }
  }

  return { tokens, naiveWordCount };
}
