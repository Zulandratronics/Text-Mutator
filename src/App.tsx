import * as React from "react";
import { useState, useRef, useMemo, useEffect } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Flame, 
  Compass, 
  FileText, 
  GitBranch, 
  FolderTree 
} from "lucide-react";
import { Settings, MutationNode } from "./types";
import { 
  SEED_PRESETS, 
  PRESET_SUGGESTIONS, 
  DAEMON_LOADING_LOGS 
} from "./data/presets";
import { HistoryArchive } from "./components/HistoryArchive";
import { MutationConsole } from "./components/MutationConsole";

export default function App() {
  // Composer State
  const [text, setText] = useState<string>(SEED_PRESETS[0].text);
  const [suggestion, setSuggestion] = useState<string>(PRESET_SUGGESTIONS[0].text);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"composer" | "history">("composer");
  const [loadingLogIndex, setLoadingLogIndex] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Sliders Settings on 1-11 Spinal Tap dial
  const [settings, setSettings] = useState<Settings>({
    absurdity: 6,
    density: 6,
    wit: 6,
    mystical: 6,
    intelligent: 6,
    synchrony: 6,
    profanity: 6,
    length: 6,
  });

  // Current Mutational Output
  const [mutatedText, setMutatedText] = useState<string>("");
  const [isCurrentSaved, setIsCurrentSaved] = useState<boolean>(false);
  
  // Collaboration / Feedback
  const [currentStars, setCurrentStars] = useState<number>(0);
  const [currentFeedback, setCurrentFeedback] = useState<string>("");
  const [hoveredStars, setHoveredStars] = useState<number>(0);

  // Active Parent Node Tracking for Recursion Branching
  const [activeParentNodeId, setActiveParentNodeId] = useState<string | null>(null);

  // Drag and drop state
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // History state with backward-compatible migration
  const [history, setHistory] = useState<MutationNode[]>(() => {
    try {
      const saved = localStorage.getItem("mutator_history_v2") || localStorage.getItem("mutator_history_v1");
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((item: any) => ({
          ...item,
          parentId: item.parentId !== undefined ? item.parentId : null,
          parentGeneration: item.parentGeneration !== undefined ? item.parentGeneration : null,
          depth: item.depth !== undefined ? item.depth : 0,
        }));
      }
      return [];
    } catch {
      return [];
    }
  });

  // Active Parent Node Object
  const activeParentNode = useMemo(() => {
    if (!activeParentNodeId) return null;
    return history.find((n) => n.id === activeParentNodeId) || null;
  }, [activeParentNodeId, history]);

  // Sync to local storage
  const saveToLocalStorage = (newHistory: MutationNode[]) => {
    localStorage.setItem("mutator_history_v2", JSON.stringify(newHistory));
    setHistory(newHistory);
  };

  // Cycling Daemon Loading logs
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isMutating) {
      interval = setInterval(() => {
        setLoadingLogIndex((prev) => (prev + 1) % DAEMON_LOADING_LOGS.length);
      }, 2500);
    } else {
      setLoadingLogIndex(0);
    }
    return () => clearInterval(interval);
  }, [isMutating]);

  // Drag and drop handler
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("text/") || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setText(event.target.result as string);
          }
        };
        reader.readAsText(file);
      } else {
        setError("Only .txt or .md files are supported for text upload.");
      }
    }
  };

  // File Upload click handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setText(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  // Main HTTP API mutation call
  const triggerMutation = async (recursiveState?: { 
    parentOutput: string; 
    parentNodeId?: string | null;
    stars: number; 
    feedbackText: string 
  }) => {
    if (!text.trim()) {
      setError("Please provide a starting text of ideas first");
      return;
    }
    setIsMutating(true);
    setError(null);

    try {
      const response = await fetch("/api/mutate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: recursiveState ? recursiveState.parentOutput : text,
          suggestion,
          settings,
          feedbackState: recursiveState
        }),
      });

      if (!response.ok) {
        throw new Error("The Mutator Daemon encountered an error compiling this reality.");
      }

      const data = await response.json();
      setMutatedText(data.mutatedText);
      setIsCurrentSaved(false);
      setCurrentStars(0);
      setCurrentFeedback("");
      
    } catch (err: any) {
      setError(err.message || "Failed to establish a connection with the subconscious daemon.");
    } finally {
      setIsMutating(false);
    }
  };

  // Save current generation directly to archive with parent branch linkage
  const handleSaveCurrentToArchive = (): MutationNode | null => {
    if (!mutatedText) return null;

    const parent = activeParentNode;
    const recordId = "node-" + Date.now();
    const generationNum = history.length + 1;

    const newNode: MutationNode = {
      id: recordId,
      parentId: activeParentNodeId,
      parentGeneration: parent ? parent.generation : null,
      generation: generationNum,
      depth: parent ? (parent.depth ?? 0) + 1 : 0,
      originalText: text,
      suggestion: suggestion,
      settings: { ...settings },
      mutatedText: mutatedText,
      stars: currentStars,
      feedback: currentFeedback,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString()
    };

    const updatedHistory = [newNode, ...history];
    saveToLocalStorage(updatedHistory);
    setIsCurrentSaved(true);
    return newNode;
  };

  // Handle recursive feedback & seeding forward along branch
  const handleFeedForward = () => {
    if (!mutatedText) return;

    // 1. Package the generated output as a historical mutation node (or use existing)
    const parent = activeParentNode;
    const recordId = "node-" + Date.now();
    const generationNum = history.length + 1;
    
    const newNode: MutationNode = {
      id: recordId,
      parentId: activeParentNodeId,
      parentGeneration: parent ? parent.generation : null,
      generation: generationNum,
      depth: parent ? (parent.depth ?? 0) + 1 : 0,
      originalText: text,
      suggestion: suggestion,
      settings: { ...settings },
      mutatedText: mutatedText,
      stars: currentStars,
      feedback: currentFeedback,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " " + new Date().toLocaleDateString()
    };

    const updatedHistory = [newNode, ...history];
    saveToLocalStorage(updatedHistory);
    setIsCurrentSaved(true);

    // 2. Set this new node as the PARENT for the next generation recursive branch!
    setActiveParentNodeId(newNode.id);

    // 3. Push current mutated text to be the new source input seed
    setText(mutatedText);

    // 4. Request next-generation mutation using this recursive payload
    triggerMutation({
      parentOutput: mutatedText,
      parentNodeId: newNode.id,
      stars: currentStars,
      feedbackText: currentFeedback
    });
  };

  // Branch from an existing generation node in History
  const handleBranchFromNode = (node: MutationNode) => {
    setText(node.mutatedText);
    setSuggestion(node.suggestion);
    setSettings({ ...node.settings });
    setActiveParentNodeId(node.id);
    setMutatedText("");
    setIsCurrentSaved(false);
    setActiveTab("composer");
  };

  // Load as fresh un-branched seed
  const handleLoadAsSeed = (node: MutationNode) => {
    setText(node.mutatedText);
    setSuggestion(node.suggestion);
    setSettings({ ...node.settings });
    setActiveParentNodeId(null);
    setMutatedText("");
    setIsCurrentSaved(false);
    setActiveTab("composer");
  };

  // Clear memory history
  const handleClearHistory = () => {
    if (confirm("Are you sure you want to dissipate all recursive memories and branch trees?")) {
      saveToLocalStorage([]);
      setActiveParentNodeId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-violet-600 selection:text-white flex flex-col justify-between">
      
      {/* HEADER BAR */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 py-3 px-6" id="app-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-purple-500 to-emerald-400 p-[1px] shadow-lg">
              <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                <Flame className="w-5 h-5 text-emerald-400 rotate-12" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-lg md:text-xl tracking-tight text-white">
                  Nuanced Text Mutator
                </h1>
                <span className="text-[10px] bg-slate-900 border border-slate-700/80 px-2 py-[2px] rounded-full text-slate-400 font-mono">
                  v1.11 Recursive Branches
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                <span>Recursive Lineage Engine Active</span>
                {activeParentNode && (
                  <span className="text-violet-400 text-[11px] bg-violet-950/60 border border-violet-800/40 px-1.5 py-0.5 rounded">
                    Branching from Gen {activeParentNode.generation}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/60 p-1 border border-slate-800 rounded-lg">
            <button
              id="composer-tab-btn"
              onClick={() => setActiveTab("composer")}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2 ${
                activeTab === "composer"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Mutation Console
            </button>
            <button
              id="history-tab-btn"
              onClick={() => setActiveTab("history")}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2 relative ${
                activeTab === "history"
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              Memory Tree
              {history.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-emerald-500 text-slate-950 font-bold font-mono text-[10px] rounded-full flex items-center justify-center animate-bounce">
                  {history.length}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* MAIN VIEWPORT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full" id="main-content">
        <AnimatePresence mode="wait">
          
          {activeTab === "composer" ? (
            <motion.div
              key="composer-pane"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <MutationConsole
                text={text}
                setText={setText}
                suggestion={suggestion}
                setSuggestion={setSuggestion}
                settings={settings}
                setSettings={setSettings}
                mutatedText={mutatedText}
                isMutating={isMutating}
                activeParentNode={activeParentNode}
                onClearParentBranch={() => setActiveParentNodeId(null)}
                loadingLogIndex={loadingLogIndex}
                currentStars={currentStars}
                setCurrentStars={setCurrentStars}
                hoveredStars={hoveredStars}
                setHoveredStars={setHoveredStars}
                currentFeedback={currentFeedback}
                setCurrentFeedback={setCurrentFeedback}
                isDragging={isDragging}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onFileUpload={handleFileUpload}
                onTriggerMutation={() => triggerMutation()}
                onFeedForward={handleFeedForward}
                onSaveCurrentToArchive={handleSaveCurrentToArchive}
                isCurrentSaved={isCurrentSaved}
                historyCount={history.length}
                error={error}
                setError={setError}
              />
            </motion.div>
          ) : (
            <motion.div
              key="history-pane"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <HistoryArchive
                history={history}
                onClearHistory={handleClearHistory}
                onBranchFromNode={handleBranchFromNode}
                onLoadAsSeed={handleLoadAsSeed}
                onSwitchToComposer={() => setActiveTab("composer")}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-500 font-mono text-[10px] py-4 px-6 mt-12" id="app-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>
            Concept Engine &amp; Design Architecture &copy; K. Dockery (ZEUX). All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <span className="text-emerald-400 shadow-sm" id="footer-status">
              DAEMON STATE: RECURSION LINEAGE ONLINE
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1">
              <GitBranch className="w-3 h-3 text-violet-400" />
              Multi-Branch Evolution Enabled
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
