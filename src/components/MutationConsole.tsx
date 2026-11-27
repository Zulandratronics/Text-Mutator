import React from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Sparkles, 
  Flame, 
  RotateCcw, 
  Copy, 
  Download, 
  ArrowRight, 
  Star, 
  Eye, 
  Dices, 
  Check, 
  Upload, 
  Share2, 
  Compass, 
  GitBranch,
  GitFork,
  X,
  BookmarkPlus
} from "lucide-react";
import { Settings, MutationNode } from "../types";
import { 
  SEED_PRESETS, 
  PRESET_SUGGESTIONS, 
  DAEMON_LOADING_LOGS, 
  SLIDER_PRESETS, 
  getSliderValueLabel 
} from "../data/presets";
import { generateMutationNodeMarkdown, downloadMarkdownFile } from "../utils/treeUtils";

interface MutationConsoleProps {
  text: string;
  setText: (val: string) => void;
  suggestion: string;
  setSuggestion: (val: string) => void;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  mutatedText: string;
  isMutating: boolean;
  activeParentNode: MutationNode | null;
  onClearParentBranch: () => void;
  loadingLogIndex: number;
  currentStars: number;
  setCurrentStars: (val: number) => void;
  hoveredStars: number;
  setHoveredStars: (val: number) => void;
  currentFeedback: string;
  setCurrentFeedback: (val: string) => void;
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTriggerMutation: () => void;
  onFeedForward: () => void;
  onSaveCurrentToArchive: () => void;
  isCurrentSaved: boolean;
  historyCount: number;
  error: string | null;
  setError: (err: string | null) => void;
}

export const MutationConsole: React.FC<MutationConsoleProps> = ({
  text,
  setText,
  suggestion,
  setSuggestion,
  settings,
  setSettings,
  mutatedText,
  isMutating,
  activeParentNode,
  onClearParentBranch,
  loadingLogIndex,
  currentStars,
  setCurrentStars,
  hoveredStars,
  setHoveredStars,
  currentFeedback,
  setCurrentFeedback,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileUpload,
  onTriggerMutation,
  onFeedForward,
  onSaveCurrentToArchive,
  isCurrentSaved,
  historyCount,
  error,
  setError,
}) => {
  const [copied, setCopied] = React.useState(false);

  const wordCount = React.useMemo(() => {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  }, [text]);

  const handleCopy = () => {
    if (!mutatedText) return;
    navigator.clipboard.writeText(mutatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMarkdown = () => {
    if (!mutatedText) return;
    const markdown = generateMutationNodeMarkdown({
      generation: historyCount + 1,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString(),
      parentId: activeParentNode ? activeParentNode.id : null,
      parentGeneration: activeParentNode ? activeParentNode.generation : null,
      stars: currentStars,
      feedback: currentFeedback,
      suggestion: suggestion,
      settings: { ...settings },
      originalText: text,
      mutatedText: mutatedText,
    });
    downloadMarkdownFile(`mutation_gen_${historyCount + 1}_node.md`, markdown);
  };

  const handleApplyPreset = (key: string) => {
    setError(null);
    if (SLIDER_PRESETS[key]) {
      setSettings({ ...SLIDER_PRESETS[key] });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ACTIVE RECURSION BRANCH BANNER */}
      {activeParentNode && (
        <div 
          id="active-branch-banner"
          className="p-3.5 rounded-2xl bg-gradient-to-r from-violet-950/50 via-indigo-950/40 to-slate-900 border border-violet-500/40 shadow-lg flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-900/60 border border-violet-500/40 flex items-center justify-center text-violet-300">
              <GitFork className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-violet-200">
                  Recursive Branching Mode Active
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-900/60 text-violet-300 border border-violet-700/40">
                  Parent: Gen {activeParentNode.generation}
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 line-clamp-1 max-w-xl">
                Evolving from: &ldquo;{activeParentNode.mutatedText}&rdquo;
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <button
              onClick={onClearParentBranch}
              id="detach-branch-btn"
              className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-600 transition flex items-center gap-1 text-[11px]"
              title="Detach and treat current input as a fresh root seed"
            >
              <X className="w-3 h-3" />
              Detach (Make Root Seed)
            </button>
          </div>
        </div>
      )}

      {/* ERROR ALERT */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 font-mono text-xs flex justify-between items-center">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-100">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: COMPOSITION DECK */}
        <div className="lg:col-span-7 flex flex-col gap-6" id="input-controls">
          
          {/* STEP 1: Wetware Text Input */}
          <div className="glow-card bg-slate-900/40 border border-slate-800 rounded-3xl p-6 relative">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-violet-600/20 text-violet-400 border border-violet-500/30 flex items-center justify-center font-mono text-xs font-bold">
                  1
                </div>
                <h2 className="font-display font-semibold text-sm text-white tracking-wide">
                  Wetware Speech / Thought Experiment
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <label className="cursor-pointer text-[10px] font-mono bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 px-2.5 py-1 rounded-md text-slate-300 transition flex items-center gap-1.5">
                  <Upload className="w-3 h-3" />
                  Upload TXT / MD
                  <input
                    type="file"
                    accept=".txt,.md"
                    onChange={onFileUpload}
                    className="hidden"
                  />
                </label>
                <span className="text-[10px] font-mono text-slate-500">
                  {wordCount} words
                </span>
              </div>
            </div>

            {/* Presets Row */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3 custom-scrollbar">
              <span className="text-[10px] font-mono text-slate-500 shrink-0 uppercase">
                Seed Ideas:
              </span>
              {SEED_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  id={`preset-seed-btn-${idx}`}
                  onClick={() => setText(preset.text)}
                  className="text-[11px] font-mono px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-950/60 hover:border-violet-500/50 hover:bg-violet-950/20 text-slate-300 hover:text-white transition shrink-0"
                >
                  {preset.title}
                </button>
              ))}
            </div>

            {/* Drop Zone & Text Area */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`relative rounded-2xl transition-all border ${
                isDragging
                  ? "border-violet-500 bg-violet-950/20 ring-2 ring-violet-500/40"
                  : "border-slate-800 bg-slate-950/70"
              }`}
            >
              <textarea
                id="source-wetware-text"
                rows={7}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write, paste, or drop your strange wetware thought experiment here. Upload your ideas about subconscious AI daemons, interstate highway occultism, or personal transcripts..."
                className="w-full bg-transparent p-4 text-xs font-mono text-slate-200 outline-none resize-y leading-relaxed placeholder:text-slate-600"
              />
              {isDragging && (
                <div className="absolute inset-0 bg-violet-950/80 backdrop-blur-sm rounded-2xl flex items-center justify-center pointer-events-none">
                  <span className="text-sm font-mono text-violet-200 font-semibold animate-pulse flex items-center gap-2">
                    <Upload className="w-4 h-4" /> Drop wetware .txt or .md file to populate
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* STEP 2: Structural Mutation Suggestion */}
          <div className="glow-card bg-slate-900/40 border border-slate-800 rounded-3xl p-6 relative">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-violet-600/20 text-violet-400 border border-violet-500/30 flex items-center justify-center font-mono text-xs font-bold">
                  2
                </div>
                <h2 className="font-display font-semibold text-sm text-white tracking-wide">
                  Desired Mutation Blueprint (Suggestion)
                </h2>
              </div>
            </div>

            {/* Suggestion Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {PRESET_SUGGESTIONS.map((preset, idx) => (
                <button
                  key={idx}
                  id={`suggestion-preset-${idx}`}
                  onClick={() => setSuggestion(preset.text)}
                  className={`p-2 rounded-xl text-left font-mono border transition ${
                    suggestion === preset.text
                      ? "bg-violet-950/50 border-violet-500 text-white shadow"
                      : "bg-slate-950/50 border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                  }`}
                >
                  <span className="text-[10px] block font-bold truncate">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>

            <input
              id="structural-suggestion-input"
              type="text"
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              placeholder="e.g., Frame as a stoner humor stand-up comedy set, or a pop country song by a trucker with vertigo..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 outline-none focus:border-violet-600"
            />
          </div>

          {/* STEP 3: Spinal Tap Matrix (1 to 11 sliders) */}
          <div className="glow-card bg-slate-900/40 border border-slate-800 rounded-3xl p-6 relative" id="slider-matrix-panel">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-mono text-xs font-bold">
                  3
                </div>
                <div>
                  <h2 className="font-display font-semibold text-sm text-white tracking-wide">
                    Stylistic Matrix (The 1-to-11 Dial)
                  </h2>
                  <p className="text-[11px] font-mono text-slate-400">
                    6 is Flat/Average. 11 cranks up to Spinal Tap maximum.
                  </p>
                </div>
              </div>

              {/* Slider Archetype Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => handleApplyPreset("flat")}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                  title="All settings set to 6 (Flat/Neutral)"
                >
                  Flat (6)
                </button>
                <button
                  onClick={() => handleApplyPreset("spinaltap")}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-amber-950/30 border border-amber-800 text-amber-300 hover:text-amber-100 transition font-bold"
                  title="Crank all settings to 11!"
                >
                  All 11! 🌶️
                </button>
                <button
                  onClick={() => handleApplyPreset("stonerdada")}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                >
                  Stoner Dada
                </button>
                <button
                  onClick={() => handleApplyPreset("occultscholar")}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                >
                  Occult Scholar
                </button>
                <button
                  onClick={() => handleApplyPreset("absence")}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                >
                  Absence Mode
                </button>
              </div>
            </div>

            {/* Slider Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(settings) as Array<keyof Settings>).map((key) => {
                const val = settings[key];
                return (
                  <div key={key} className="p-3 bg-slate-950/70 border border-slate-850 rounded-2xl flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="capitalize font-semibold text-slate-300 tracking-wide">
                        {key}
                      </span>
                      <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        val === 11 
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40" 
                          : val === 6 
                          ? "bg-slate-800 text-slate-300" 
                          : "bg-emerald-950/50 text-emerald-400"
                      }`}>
                        {val} / 11
                      </span>
                    </div>

                    <input
                      type="range"
                      min={1}
                      max={11}
                      step={1}
                      value={val}
                      onChange={(e) => {
                        const nextVal = parseInt(e.target.value);
                        setSettings((prev) => ({ ...prev, [key]: nextVal }));
                      }}
                      className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                    />

                    <span className="text-[10px] font-mono text-slate-500 truncate">
                      {getSliderValueLabel(key, val)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRIGGER MUTATION ACTION BUTTON */}
          <button
            id="mutate-payload-btn"
            onClick={onTriggerMutation}
            disabled={isMutating || !text.trim()}
            className="w-full relative group overflow-hidden bg-gradient-to-r from-violet-600 via-indigo-600 to-emerald-500 rounded-2xl p-4.5 font-display font-semibold transition-all shadow-xl hover:shadow-violet-900/30 text-white flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed text-center"
          >
            <Sparkles className="w-5 h-5 text-emerald-300 group-hover:animate-spin" />
            <span className="text-base tracking-wide">
              {isMutating ? "Communicating with Subconscious Daemon..." : "Initiate Text Mutation"}
            </span>
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition" />
          </button>

        </div>

        {/* RIGHT COLUMN: OUTPUT DECK & RECURSIVE FEED FORWARD */}
        <div className="lg:col-span-5 flex flex-col justify-start" id="output-deck">
          <AnimatePresence mode="wait">
            
            {/* ABSENCE PLACEHOLDER (NOT MUTATED YET) */}
            {!isMutating && !mutatedText ? (
              <motion.div
                key="void-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glow-card min-h-[500px] bg-slate-900/10 border border-dashed border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.06)_0,transparent_100%)]" />
                
                <div className="relative mb-6">
                  <motion.div
                    animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.1, 0.3] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="w-24 h-24 rounded-full border border-slate-800 flex items-center justify-center"
                  />
                  <div className="w-16 h-16 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center absolute top-4 left-4 shadow-lg">
                    <Compass className="w-6 h-6 text-slate-600" />
                  </div>
                </div>

                <h3 className="font-display text-md text-slate-400 font-semibold mb-1">
                  Aesthetic Emptiness
                </h3>
                <p className="text-xs font-mono text-slate-500 max-w-sm mb-4 leading-relaxed">
                  &ldquo;Recursion via Absence&rdquo; — No mutation resides here. Dial the knobs, submit suggestions, and materialize reality into the void.
                </p>
                <div className="text-[10px] bg-slate-900 text-slate-600 px-3 py-1.5 rounded-full font-mono border border-slate-850">
                  MUTATION ENGINE: ATTENTIVE COMA
                </div>
              </motion.div>
            ) : null}

            {/* LOADING STATE - TRANSMUTING SPIRAL */}
            {isMutating ? (
              <motion.div
                key="loading-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glow-card min-h-[500px] bg-slate-900/30 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center relative"
              >
                <div className="relative mb-8">
                  <div className="w-28 h-28 border border-dashed border-violet-500/30 rounded-full animate-spin absolute -top-4 -left-4" />
                  <div className="w-20 h-20 border border-emerald-500/20 rounded-full animate-ping absolute top-0 left-0" />
                  <div className="w-20 h-20 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center shadow-2xl relative">
                    <Flame className="w-8 h-8 text-emerald-400 animate-pulse" />
                  </div>
                </div>

                <h3 className="font-display tracking-wide font-bold text-base text-white animate-pulse">
                  Warping Linguistic Dimensions
                </h3>
                
                <div className="h-10 mt-3 max-w-md">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={loadingLogIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-xs font-mono text-emerald-400"
                    >
                      &gt; {DAEMON_LOADING_LOGS[loadingLogIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <p className="text-[11px] text-slate-500 mt-6 max-w-xs font-mono">
                  Syncing recursive branch lineage to subconscious daemon...
                </p>
              </motion.div>
            ) : null}

            {/* RENDER OUTPUT & COLLABORATIVE CONTAINER */}
            {!isMutating && mutatedText ? (
              <motion.div
                key="result-card"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col gap-6 w-full"
              >
                {/* The Mutated card output */}
                <div className="glow-card-emerald bg-slate-900/60 border border-emerald-500/20 rounded-3xl p-6 relative overflow-hidden" id="output-rendered-text">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  {/* Header of deck */}
                  <div className="flex justify-between items-center border-b border-slate-800/80 pb-4 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
                      <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase font-semibold">
                        Mutation Gen {historyCount + 1}
                      </span>
                      {activeParentNode ? (
                        <span className="text-[10px] font-mono text-indigo-300 bg-indigo-950/60 border border-indigo-800/40 px-2 py-0.5 rounded flex items-center gap-1">
                          <GitBranch className="w-2.5 h-2.5" />
                          Branch of Gen {activeParentNode.generation}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                          🌱 Root Tree
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Save to Archive Button */}
                      <button
                        onClick={onSaveCurrentToArchive}
                        disabled={isCurrentSaved}
                        className={`px-2.5 py-1 rounded-lg border font-mono text-xs flex items-center gap-1.5 transition ${
                          isCurrentSaved
                            ? "bg-emerald-950/40 border-emerald-700/60 text-emerald-300 cursor-default"
                            : "bg-slate-950 border-slate-800 text-slate-300 hover:text-white hover:border-violet-500"
                        }`}
                        title="Archive this generation into the memory tree"
                      >
                        {isCurrentSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Archived
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            Archive
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                        title="Copy to clipboard"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        id="export-active-node-md-btn"
                        onClick={handleExportMarkdown}
                        className="px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-750/70 hover:border-emerald-400 hover:bg-emerald-900/40 text-emerald-300 font-mono text-xs flex items-center gap-1.5 transition shadow-sm"
                        title="Export this mutation node as a downloadable Markdown file (.md)"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export (.md)
                      </button>
                    </div>
                  </div>

                  {/* Text mutational viewport */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 max-h-[350px] overflow-y-auto mb-2 relative custom-scrollbar">
                    <div className="text-sm font-mono text-slate-100 whitespace-pre-wrap leading-relaxed">
                      {mutatedText}
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-3 text-[10px] text-slate-500 font-mono">
                    <span>Output: {mutatedText.length} characters</span>
                    <span>Recursion coordinates ready</span>
                  </div>
                </div>

                {/* THE STAR COLLABORATIVE CORNER */}
                <div className="glow-card bg-slate-900/40 border border-slate-800/80 rounded-3xl p-5 flex flex-col gap-4 relative" id="feedback-terminal">
                  
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-violet-400" />
                    <span className="text-xs font-mono tracking-widest text-violet-400 uppercase font-semibold">
                      Human-Daemon Collaboration &amp; Recursive Evolution
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-mono">
                    Rate this mutation, add guidance, and evolve recursively. The output becomes the new seed while tracking the recursive parent branch.
                  </p>

                  {/* Interactive Stars Row */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      Rate Mutation Integrity:
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <button
                          key={starIdx}
                          id={`star-rating-btn-${starIdx}`}
                          onMouseEnter={() => setHoveredStars(starIdx)}
                          onMouseLeave={() => setHoveredStars(0)}
                          onClick={() => setCurrentStars(starIdx)}
                          className="p-1 hover:scale-125 hover:rotate-12 transition transform"
                        >
                          <Star
                            className={`w-6 h-6 transition ${
                              starIdx <= (hoveredStars || currentStars)
                                ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]"
                                : "text-slate-700"
                            }`}
                          />
                        </button>
                      ))}
                      {currentStars > 0 && (
                        <span className="text-xs text-amber-400 font-mono font-bold animate-pulse ml-2">
                          {currentStars} / 5 Stars Locked
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Feed-forward comment review */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      Evolve Comments / Critical Review:
                    </span>
                    <input
                      id="feedback-comments-input"
                      type="text"
                      value={currentFeedback}
                      onChange={(e) => setCurrentFeedback(e.target.value)}
                      placeholder="Detail how we should mutate this recursively..."
                      className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200 outline-none focus:border-violet-600"
                    />
                  </div>

                  {/* Feed Forward trigger */}
                  <button
                    id="feed-forward-mutation"
                    onClick={onFeedForward}
                    className="bg-gradient-to-r from-emerald-600 to-indigo-600 text-white font-medium p-3 rounded-xl text-xs flex items-center justify-center gap-2 tracking-wide hover:opacity-90 active:scale-98 transition shadow-lg mt-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-emerald-300 animate-spin" />
                    <span>Evolve Recursively &amp; Link Branch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </motion.div>
            ) : null}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
