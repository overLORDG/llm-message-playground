import { ExamplePrompt, RequestBlock, SimulationData, StageId, StageMetadata } from '../types';
import { ANCHOR_CONCEPTS, generateEmbeddings } from './embeddings';
import { tokenizeEducational } from './tokenizer';
import { generateAttentionData } from './attention';
import { buildGenerationPlan } from './generation';

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: 'black-holes',
    label: 'Black Holes',
    prompt: 'Explain how black holes work.',
    category: 'Science',
  },
  {
    id: 'curious-robot',
    label: 'Robot Haiku',
    prompt: 'Write a haiku about a curious robot.',
    category: 'Creative',
  },
  {
    id: 'blue-sky',
    label: 'Blue Sky',
    prompt: 'Why is the sky blue?',
    category: 'Nature',
  },
  {
    id: 'neural-nets',
    label: 'Neural Networks',
    prompt: 'How do neural networks learn?',
    category: 'AI',
  },
];

export const STAGE_METADATA: StageMetadata[] = [
  {
    id: 1,
    shortTitle: 'User Input',
    title: 'Stage 1 · User Input',
    oneLineBeginner: 'Pressing Enter packages your message and sends it into the AI chat pipeline.',
    detailedBeginner:
      'When you type a prompt like "Explain how black holes work." and press Enter, the chat app captures your text, adds it to your active conversation thread, and kicks off a new request to the AI model.',
    detailedTechnical:
      'The client captures the raw UTF-8 prompt string, appends a user-role turn to the local conversation state, and dispatches an inference payload containing the current thread and runtime parameters.',
    technicalTerm: 'Prompt Submission & Turn Capture',
    analogy: 'Dropping a sealed letter into an express pneumatic tube at the post office.',
    accuracyNote:
      'Every AI app wraps your message in its own client interface, though the core idea of packaging your text with conversation context is universal.',
    accentColor: '#22d3ee',
  },
  {
    id: 2,
    shortTitle: 'Request Prep',
    title: 'Stage 2 · Request Preparation',
    oneLineBeginner: 'Your message is combined with hidden instructions and recent chat history into one structured request.',
    detailedBeginner:
      'Before the model sees your question, the system assembles a structured packet: general behavior rules (system instructions), app guidelines (developer instructions), past messages so the AI remembers context, optional tool or image info, and finally your new message.',
    detailedTechnical:
      'A prompt template serializes distinct role blocks (system, developer, conversation history, tool outputs/multimodal attachments, and the latest user turn) into a unified ordered sequence with special delimiter markers.',
    technicalTerm: 'Structured Context Assembly',
    analogy: 'Briefing a chef with dietary rules, previous orders, and today’s special request on one neat ticket.',
    accuracyNote:
      'ChatGPT, Grok, and Claude each use different proprietary prompt templates, special tokens, and internal orchestration formats.',
    accentColor: '#38bdf8',
  },
  {
    id: 3,
    shortTitle: 'Tokenization',
    title: 'Stage 3 · Tokenization',
    oneLineBeginner: 'The text is sliced into smaller puzzle pieces called tokens and matched to numeric IDs.',
    detailedBeginner:
      'AI models do not read whole sentences or even exact words the way humans do. Instead, a tokenizer breaks text into common chunks—sometimes whole words, sometimes word endings like "-s" or "-ing", and even punctuation—and gives each piece an ID number.',
    detailedTechnical:
      'Subword tokenization (such as Byte-Pair Encoding or similar algorithms) segments text into vocabulary units, mapping each token (including leading whitespace and punctuation) to an integer index in a fixed vocabulary.',
    technicalTerm: 'Subword Tokenization (e.g., BPE)',
    formula: '\\text{Text} \\;\\longrightarrow\\; [t_1, t_2, \\dots, t_n] \\in \\mathbb{Z}^n',
    formulaLabel: 'Text mapped to integer token IDs',
    analogy: 'Breaking words into reusable LEGO bricks instead of carving a brand-new block for every word.',
    accuracyNote:
      'This playground uses a simplified educational tokenizer. Real models like ChatGPT, Grok, and Claude use different private vocabularies and token counts.',
    accentColor: '#818cf8',
  },
  {
    id: 4,
    shortTitle: 'Embeddings',
    title: 'Stage 4 · Embeddings',
    oneLineBeginner: 'Each token ID is converted into a list of numbers that captures its meaning and vibe.',
    detailedBeginner:
      'Neural networks only understand numbers, not letters. An embedding lookup turns each token ID into a coordinate list (a vector). Words with related meanings—like "black", "hole", and "gravity"—end up living in the same neighborhood of this number space.',
    detailedTechnical:
      'Token IDs index into a learned embedding matrix E ∈ ℝ^(|V|×d_model), producing dense continuous vectors where geometric proximity and direction encode semantic and syntactic similarity.',
    technicalTerm: 'Dense Vector Embeddings',
    formula: '\\mathbf{e}_i = E[t_i] \\in \\mathbb{R}^{d_{\\text{model}}}',
    formulaLabel: 'Embedding lookup vector',
    analogy: 'Giving every word GPS coordinates on a giant map of meanings.',
    accuracyNote:
      'Here we show 6 human-readable dimensions and a 2D map. Production LLMs use thousands of abstract dimensions (for example, 4,096 or more).',
    accentColor: '#a855f7',
  },
  {
    id: 5,
    shortTitle: 'Transformer',
    title: 'Stage 5 · Transformer Processing',
    oneLineBeginner: 'Tokens exchange clues through self-attention and neural layers to understand context together.',
    detailedBeginner:
      'This is the heart of modern AI. First, positional cues record word order. Then, Self-Attention lets every token "look at" other tokens to figure out what matters (for example, linking "black" to "hole"). Residual highways, normalization, and feedforward layers refine the meaning across stacked blocks.',
    detailedTechnical:
      'Positional information is combined with embeddings and routed through stacked Transformer blocks: Multi-Head Self-Attention computes scaled dot-product weights over Q, K, V projections, followed by residual connections, LayerNorm/RMSNorm, and position-wise MLP/FFN layers.',
    technicalTerm: 'Multi-Head Self-Attention & FFN',
    formula: '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V',
    formulaLabel: 'Scaled Dot-Product Attention',
    analogy: 'A room of detectives sharing clues on sticky notes, then updating their own notebooks.',
    accuracyNote:
      'Real frontier models stack dozens of layers with billions of parameters and proprietary optimizations; this playground shows a simplified 3-head educational block.',
    accentColor: '#c084fc',
  },
  {
    id: 6,
    shortTitle: 'Context & Layers',
    title: 'Stage 6 · Context & Reasoning',
    oneLineBeginner: 'Across deeper layers, the model weaves together your conversation history and core concepts.',
    detailedBeginner:
      'Rather than looking up a prewritten answer in a database, each layer transforms the token vectors into richer representations—early layers handle grammar, middle layers connect concepts, and deep layers prepare what should be said next within the model’s context window.',
    detailedTechnical:
      'Successive hidden states h^(l) integrate long-range dependencies across the finite context window, transforming surface token features into task-relevant semantic representations without retrieving static stored answers.',
    technicalTerm: 'Contextual Hidden States & Context Window',
    formula: 'h^{(l+1)} = \\text{Block}_l\\bigl(h^{(l)}\\bigr), \\quad l = 1 \\dots L',
    formulaLabel: 'Layer-by-layer state refinement',
    analogy: 'Reading a mystery clue multiple times—first spotting words, then seeing the plot, then forming a conclusion.',
    accuracyNote:
      'These layer summaries are educational illustrations—not hidden chain-of-thought or private internal reasoning traces.',
    accentColor: '#ec4899',
  },
  {
    id: 7,
    shortTitle: 'Next-Token Prob',
    title: 'Stage 7 · Next-Token Prediction',
    oneLineBeginner: 'The model scores thousands of possible next tokens and turns those scores into probabilities.',
    detailedBeginner:
      'At the end of the network, the model assigns a score (logit) to every token in its vocabulary. Softmax converts those scores into percentages adding up to 100%. Controls like Temperature and Top-p decide whether it plays it safe or gets creative.',
    detailedTechnical:
      'The final hidden state projects via an unembedding head to vocabulary logits z. Temperature-scaled softmax yields probabilities P(w_i), which decoding strategies (greedy, top-k, or top-p nucleus sampling) filter before sampling.',
    technicalTerm: 'Logits, Softmax & Sampling',
    formula: 'P(w_i) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}',
    formulaLabel: 'Temperature-scaled softmax',
    analogy: 'Spinning a weighted prize wheel where the best-fitting words have the widest slices.',
    accuracyNote:
      'All token percentages shown here are deterministic educational examples—not live outputs from ChatGPT, Grok, or Claude.',
    accentColor: '#f59e0b',
  },
  {
    id: 8,
    shortTitle: 'Autoregressive',
    title: 'Stage 8 · Autoregressive Generation',
    oneLineBeginner: 'The AI writes one token at a time, feeding each new piece back in to predict the next one.',
    detailedBeginner:
      'An AI doesn’t generate a whole paragraph in one giant leap. It predicts one token ("A"), appends it to the sequence, runs the pipeline again to predict the next (" black"), then " hole", repeating this loop until a stop signal ends the reply.',
    detailedTechnical:
      'Autoregressive decoding appends each sampled token y_t to the conditioning sequence and computes P(y_{t+1} | x, y_{\\le t}) iteratively (typically accelerated in production via KV caching) until an EOS token or length limit.',
    technicalTerm: 'Autoregressive Decoding Loop',
    formula: 'P(y_1, \\dots, y_m \\mid x) = \\prod_{t=1}^{m} P(y_t \\mid x, y_{<t})',
    formulaLabel: 'Chain rule of next-token generation',
    analogy: 'Building a train track one rail piece at a time right in front of the moving locomotive.',
    accuracyNote:
      'Production servers speed up this loop with techniques like KV caching and speculative decoding, which are omitted here for clarity.',
    accentColor: '#10b981',
  },
  {
    id: 9,
    shortTitle: 'Delivery',
    title: 'Stage 9 · Post-processing & Response Delivery',
    oneLineBeginner: 'Token IDs are decoded back into readable text, checked, formatted, and streamed to your chat.',
    detailedBeginner:
      'Once tokens are chosen, the system converts IDs back into readable words, renders formatting like paragraphs or code blocks, runs safety and quality checks, and streams the finished answer smoothly onto your screen.',
    detailedTechnical:
      'Detokenization maps generated token IDs back to UTF-8 strings while streaming chunks over the UI transport; provider middleware may apply formatting, citation parsing, and safety/moderation classifiers before final display.',
    technicalTerm: 'Detokenization, Checks & Streaming',
    analogy: 'Translating Morse code back into clean printed paragraphs and delivering them to your screen.',
    accuracyNote:
      'Post-processing rules, safety filters, and moderation pipelines differ significantly between AI providers and are not fully public.',
    accentColor: '#06b6d4',
  },
];

export function getStageMeta(stageId: StageId): StageMetadata {
  return STAGE_METADATA.find((s) => s.id === stageId) ?? STAGE_METADATA[0];
}

export function buildSimulation(userMessage: string): SimulationData {
  const cleanMessage = userMessage.trim() || 'Explain how black holes work.';
  const { tokens, naiveWordCount } = tokenizeEducational(cleanMessage);
  const embeddings = generateEmbeddings(tokens);
  const attention = generateAttentionData(tokens, embeddings);
  const { firstTokenCandidates, generationSteps, finalResponse } =
    buildGenerationPlan(cleanMessage);

  const requestBlocks: RequestBlock[] = [
    {
      id: 'sys',
      role: 'system',
      label: 'System Instructions',
      preview: 'Be helpful, clear, accurate, and explain concepts safely.',
      color: '#a855f7',
    },
    {
      id: 'dev',
      role: 'developer',
      label: 'Developer Instructions',
      preview: 'Format clearly for a curious learner; use concise paragraphs.',
      color: '#6366f1',
    },
    {
      id: 'hist',
      role: 'history',
      label: 'Conversation History',
      preview: 'Previous turns in this chat (if any) stay in context.',
      color: '#3b82f6',
      optional: true,
    },
    {
      id: 'tool',
      role: 'tool',
      label: 'Tool / Multimodal Context',
      preview: 'Optional web results, files, or images attached to the turn.',
      color: '#10b981',
      optional: true,
    },
    {
      id: 'user',
      role: 'user',
      label: 'User Message',
      preview: cleanMessage,
      color: '#22d3ee',
    },
  ];

  return {
    userMessage: cleanMessage,
    requestBlocks,
    tokens,
    naiveWordCount,
    embeddings,
    anchorConcepts: ANCHOR_CONCEPTS,
    attention,
    firstTokenCandidates,
    generationSteps,
    finalResponse,
  };
}
