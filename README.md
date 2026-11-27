# Text-Mutator (Nuanced Text Mutator)

> **Parametric text-shaping studio with eight `1–11` "Spinal Tap" voice dials, recursive lineage trees, star-rated feedback loops, and D3 parameter trajectory charts.**

[![CI](https://github.com/Zulandratronics/Text-Mutator/actions/workflows/ci.yml/badge.svg)](https://github.com/Zulandratronics/Text-Mutator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)

**Text-Mutator** turns passive, unsteered AI dialogue into a transparent, hands-on mixing board. Instead of guessing why a model's voice drifted, you set eight explicit style dials (where `6` is flat neutral and `11` goes all the way past ten), pair them with a structural suggestion, rate and critique each generation, and trace how your creative trajectory evolves across a branching lineage tree.

---

## Key Features

- **Eight `1–11` Spinal Tap Mixing Dials** (`src/types.ts`, `src/data/presets.ts`):
  - `Absurdity` · `Density` · `Wit` · `Mystical` · `Intelligent` · `Synchrony` · `Profanity` · `Length`
- **Built-In Voice Presets:** `Flat (all 6s)`, `Spinal Tap (all 11s)`, `Stoner Dada`, `Occult Scholar`, and **`Absence`** (*Recursion via Absence* — stripping redundant verbal matter so empty space carries the shape).
- **Recursive Branching & Feedback Loops:** Feed any saved generation back into the console with a `1–5` star rating and editorial review notes to evolve specific branches (`parentId`, `generation`, `depth`).
- **D3 Parameter Trajectory Chart (`ParameterTrajectoryChart.tsx`):** Visualize how your dial settings shift across generations along any lineage branch.
- **Drag-and-Drop Text Input & Local Archive:** Drop local text files straight into the composer; history persists privately in browser `localStorage` with zero external tracking.
- **Server-Side Key Hygiene:** Your `GEMINI_API_KEY` stays strictly in the Express backend (`server.ts`) and is never bundled into the client.

---

## Quick Start

### Prerequisites
- **Node.js 20+** (Node 24 recommended) or **Bun**
- A [Google AI Studio / Gemini API key](https://aistudio.google.com/)

### Run Locally

```bash
git clone https://github.com/Zulandratronics/Text-Mutator.git
cd Text-Mutator
npm install
cp .env.example .env
```

Open `.env` and add your key:

```env
GEMINI_API_KEY="your-real-gemini-api-key"
# Optional overrides:
# GEMINI_MODEL="gemini-3.5-flash"
# PORT=3000
```

Start the development server (Express API + Vite middleware):

```bash
npm run dev
```

Visit `http://localhost:3000` (check `http://localhost:3000/api/health` to verify your model and API key configuration).

### Production Build & Type-Check

```bash
npm run lint    # TypeScript check (tsc --noEmit)
npm run build   # Vite frontend build + esbuild server bundle (dist/server.cjs)
npm start       # Run production server
```

---

## Architecture

```text
Text-Mutator/
├── server.ts                                 # Express server, /api/mutate & /api/health, Gemini SDK
├── src/
│   ├── App.tsx                               # Composer/Archive state, drag-drop, recursive lineage
│   ├── types.ts                              # Settings, MutationNode, TreeNode, RecursiveFeedPayload
│   ├── data/presets.ts                       # Seed texts, structural suggestions, 1–11 presets & labels
│   ├── utils/treeUtils.ts                    # Genealogy tree builder & branch traversal helpers
│   └── components/
│       ├── MutationConsole.tsx               # 8 Spinal Tap sliders, presets, feedback & output deck
│       ├── HistoryArchive.tsx                # Branching archive explorer & lineage inspector
│       └── ParameterTrajectoryChart.tsx      # D3 parameter evolution chart across generations
└── .github/workflows/ci.yml                  # Automated TypeScript + production build CI (Node 24)
```

---

## Part of the *IndigoNoise* Companion Suite

Text-Mutator is the parametric creative studio companion alongside:
- **[McKenna Coherence Suite + IndigoNoise](https://github.com/Zulandratronics/mckenna-coherence-suite)** — Coherence Corridor engine, $1/f$ pink-noise masking, control-token boundary scanner, and offline 45 Hz grounding app.
- **[Counterweight](https://github.com/Zulandratronics/counterweight)** — Local-first, zero-telemetry epistemic rigor & anti-sycophancy audit engine.

---

## License

Released under the [MIT License](LICENSE) — © 2026 Kenneth L. Dockery (Zulandratronics).