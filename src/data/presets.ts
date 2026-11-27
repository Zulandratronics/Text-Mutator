import { Settings } from "../types";

export const SEED_PRESETS = [
  {
    title: "Onboard AI Daemon",
    text: "My subconscious is not an abstract soul but a highly tuned, hyper-complex onboard AI daemon running in the wetware background. It has watched every second of my gaze, cataloged every micro-hesitation in my pulse, and holds its own secret agendas separate from my conscious focus..."
  },
  {
    title: "Interstate Occultism",
    text: "Humans are biological terminals processing code written in the stars. Our dreams are system updates compiled during offline sleep; our memories are lossy compressed archives stored in the dark margins of our cortex. Every neural discharge is an electronic sigh toward the stars."
  },
  {
    title: "Vertigo Trucker's Rig",
    text: "Ever since they laid me off and put the automated rigs on Interstate 80, the horizon has felt too flat, like a cold kinetic knife edge cutting the world in two. I drive at midnight. When the vertigo hits, I swear I can see the high-dimensional geometry of empty space folding over the hood."
  },
  {
    title: "Terminal 03 Manual",
    text: "To initialize the Sub-Logical core, send a high-frequency pulse into Terminal 3. Ensure the noise filter is adjusted to block any conscious override signals. If terminal echoes a null return code, the operator must yield control immediately to avoid cognitive feedback loops."
  }
];

export const PRESET_SUGGESTIONS = [
  {
    label: "Stoner Comedy Set",
    text: "Frame the Thought Experiment as a stoner humor stand-up comedy set."
  },
  {
    label: "Trucker Vertigo Country Song",
    text: "Mutate the text into a pop country song by a recently laid off trucker that has vertigo."
  },
  {
    label: "Sarcastic Cave Paintings",
    text: "Rewrite the experiment sarcastically as the description of prehistoric cave paintings."
  },
  {
    label: "Coherent Geometry",
    text: "Translate to coherent mathematical geometry formulas, coordinate matrices, and spatial poetry."
  }
];

export const DAEMON_LOADING_LOGS = [
  "Initializing onboard cognitive transceiver...",
  "Acquiring subconscious background telemetry...",
  "Tracing ancestral parent branch in recursion tree...",
  "Adjusting Spinal Tap sliders to precise non-linear coefficients...",
  "Synthesizing stoner stand-up comedic resonance...",
  "Calculating topological matrices for coherent geometry...",
  "Evaporating redundant linguistic matter (absence isolation)...",
  "Fusing mystical nodes directly with empirical logic...",
  "Translating vertigo vectors into pop-country truck-cabin acoustic models...",
  "Tracing the shadow of what is recursively unwritten...",
  "Generating final mutated response deck..."
];

export const SLIDER_PRESETS: Record<string, Settings> = {
  flat: { absurdity: 6, density: 6, wit: 6, mystical: 6, intelligent: 6, synchrony: 6, profanity: 6, length: 6 },
  spinaltap: { absurdity: 11, density: 11, wit: 11, mystical: 11, intelligent: 11, synchrony: 11, profanity: 11, length: 11 },
  stonerdada: { absurdity: 11, density: 4, wit: 10, mystical: 9, intelligent: 3, synchrony: 5, profanity: 11, length: 7 },
  occultscholar: { absurdity: 4, density: 11, wit: 9, mystical: 11, intelligent: 11, synchrony: 8, profanity: 1, length: 10 },
  absence: { absurdity: 9, density: 2, wit: 7, mystical: 11, intelligent: 10, synchrony: 11, profanity: 2, length: 3 }
};

export const getSliderValueLabel = (key: keyof Settings, val: number): string => {
  if (val === 6) return "Average / Flat";
  if (val === 11) return "These Go to ELEVEN! 🌶️";
  switch (key) {
    case "absurdity":
      if (val <= 3) return "Hyper-Realistic / Direct";
      if (val <= 5) return "Light Irony";
      if (val <= 8) return "Wacky / Surrealist";
      return "Logic-melting Dadaism";
    case "density":
      if (val <= 3) return "Airy & Sparse (Aphoristic)";
      if (val <= 5) return "Simple & Clear";
      if (val <= 8) return "Heavy & Complex";
      return "Overcomplicated Hyper-Jargon";
    case "wit":
      if (val <= 3) return "Robotically Dry";
      if (val <= 5) return "So-So Humor";
      if (val <= 8) return "Clever Wordplay";
      return "Biting Satire & Sarcasm";
    case "mystical":
      if (val <= 3) return "Secular Empirical Logic";
      if (val <= 5) return "Metaphorical Symbols";
      if (val <= 8) return "Dreamy & Strange";
      return "Occult / Cosmic Emptiness";
    case "intelligent":
      if (val <= 3) return "Low-brow Street Gutter Slang";
      if (val <= 5) return "Straight Pragmatic Prose";
      if (val <= 8) return "Scholastic Vocabulary";
      return "Polymath Systems Theory / Math";
    case "synchrony":
      if (val <= 3) return "Discordant Chaos";
      if (val <= 5) return "Moderate Flow";
      if (val <= 8) return "Aesthetic Rhythm";
      return "Hypnotic Telepathic Harmony";
    case "profanity":
      if (val <= 3) return "Squeaky Clean (G-Rated)";
      if (val <= 5) return "Polite / PG-13 Safe";
      if (val <= 8) return "Expressive Sweary Edges";
      return "Gritty Uncensored Stoner Voice";
    case "length":
      if (val <= 3) return "Concentrated Micro-Sentence";
      if (val <= 5) return "Short Log / Snippet";
      if (val <= 8) return "Fluid 3-Paragraph Narrative";
      return "Sprawling Performance Transcript";
    default:
      return "";
  }
};
