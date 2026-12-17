# AI Message Journey

An interactive, client-side educational science playground that teaches students and curious users what happens behind the scenes after you press **Enter** in a modern AI chat assistant.

## Features

- **Simulated AI Chat Interface**: Type your own question or pick an example prompt to launch an animated 9-stage pipeline journey.
- **Hand-Written HTML5 Canvas Neural Pipeline**: Live animated data-flow particles, glowing conduits, and clickable stage nodes.
- **9 Interactive Processing Stages**:
  1. **User Input** — Capturing your prompt and conversation turn
  2. **Request Preparation** — System, developer, history, and tool/multimodal context blocks
  3. **Tokenization** — Simplified educational subword splitting & simulated token IDs
  4. **Embeddings** — Token vectors and an interactive 2D semantic neighborhood map
  5. **Transformer Processing** — Interactive Transformer blocks (Input Embeddings, Positional Info, Multi-Head Self-Attention with Q/K/V, attention arcs & heatmap, Residual + LayerNorm, FFN, and stacked blocks) with **Deep Dive Mode**
  6. **Context & Reasoning** — Context window meter and layer-by-layer representation highlights
  7. **Next-Token Prediction** — Live Temperature, Top-p, and Greedy probability distribution simulator
  8. **Autoregressive Generation** — Token-by-token feedback generation loop with speed control
  9. **Post-processing & Delivery** — Decoding, formatting, safety checks, and final chat delivery
- **Three Interactive Modes**: Step-by-Step, Automatic Playback, and Deep Dive Mode.
- **Beginner & Technical Toggle + Progressive KaTeX Math**: Understand concepts in plain English first, then reveal formulas when ready.
- **100% Static & Offline**: Zero API calls, zero backend, ready for GitHub Pages.

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Zustand
- Framer Motion
- HTML5 Canvas 2D
- KaTeX
- Lucide React
- Vitest

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```

## GitHub Pages Deployment

Push to `main` with GitHub Pages configured to **GitHub Actions** in repository Settings → Pages. The workflow in `.github/workflows/deploy.yml` runs tests, builds `dist/`, and deploys automatically.
