import React, { useState, useMemo } from "react";
import { 
  GitBranch, 
  GitFork, 
  GitCommit, 
  CornerDownRight, 
  Star, 
  Copy, 
  Download, 
  Trash2, 
  RotateCcw, 
  ArrowRight, 
  Eye, 
  FileText, 
  FolderTree, 
  List, 
  Sparkles, 
  Layers,
  ChevronRight,
  Check,
  Activity,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { MutationNode, TreeNode, Settings } from "../types";
import { 
  buildMutationTree, 
  getAncestors, 
  getChildren, 
  countDescendants,
  generateMutationNodeMarkdown,
  downloadMarkdownFile
} from "../utils/treeUtils";
import { ParameterTrajectoryChart } from "./ParameterTrajectoryChart";

interface HistoryArchiveProps {
  history: MutationNode[];
  onClearHistory: () => void;
  onBranchFromNode: (node: MutationNode) => void;
  onLoadAsSeed: (node: MutationNode) => void;
  onSwitchToComposer: () => void;
}

export const HistoryArchive: React.FC<HistoryArchiveProps> = ({
  history,
  onClearHistory,
  onBranchFromNode,
  onLoadAsSeed,
  onSwitchToComposer,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    history.length > 0 ? history[0].id : null
  );
  const [viewMode, setViewMode] = useState<"tree" | "flat">("tree");
  const [showChart, setShowChart] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Selected Node lookup
  const selectedNode = useMemo(() => {
    return history.find((n) => n.id === selectedNodeId) || null;
  }, [history, selectedNodeId]);

  // Hierarchical tree structure
  const treeRoots = useMemo(() => {
    return buildMutationTree(history);
  }, [history]);

  // Ancestor lineage path for the selected node
  const lineage = useMemo(() => {
    if (!selectedNodeId) return [];
    return getAncestors(selectedNodeId, history);
  }, [selectedNodeId, history]);

  // Immediate children evolved from selected node
  const childBranches = useMemo(() => {
    if (!selectedNodeId) return [];
    return getChildren(selectedNodeId, history);
  }, [selectedNodeId, history]);

  // Copy handler
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Export individual mutation node as downloadable Markdown file
  const handleExportNodeMarkdown = (node: MutationNode) => {
    const markdown = generateMutationNodeMarkdown(node);
    downloadMarkdownFile(`mutation_gen_${node.generation}_node.md`, markdown);
  };

  // Export full history tree as JSON
  const handleExportTreeJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `mutation_recursion_tree_${Date.now()}.json`);
    downloadAnchor.click();
  };

  // Render individual tree branch recursive item
  const renderTreeNode = (node: TreeNode, depth = 0, isLast = true, parentPrefix = "") => {
    const isSelected = selectedNodeId === node.id;
    const isRoot = !node.parentId;
    const hasChildren = node.children.length > 0;
    const descendantCount = countDescendants(node.id, history);

    return (
      <div key={node.id} className="relative flex flex-col">
        {/* Node card */}
        <div
          id={`tree-node-${node.id}`}
          onClick={() => setSelectedNodeId(node.id)}
          className={`group flex items-start gap-2.5 p-3 rounded-xl border transition-all cursor-pointer text-left relative ${
            isSelected
              ? "bg-violet-950/30 border-violet-500/70 shadow-lg shadow-violet-900/10"
              : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60"
          }`}
          style={{ marginLeft: `${depth * 20}px` }}
        >
          {/* Visual Branch Line Connector for indented nodes */}
          {depth > 0 && (
            <div 
              className="absolute -left-3 top-5 w-3 h-px bg-slate-700/60 pointer-events-none"
              aria-hidden="true" 
            />
          )}

          {/* Branch / Leaf Icon */}
          <div className={`p-1.5 rounded-lg border shrink-0 mt-0.5 ${
            isRoot
              ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400"
              : hasChildren
              ? "bg-indigo-950/40 border-indigo-500/40 text-indigo-400"
              : "bg-violet-950/40 border-violet-500/40 text-violet-400"
          }`}>
            {isRoot ? (
              <GitCommit className="w-4 h-4" title="Root Generation" />
            ) : hasChildren ? (
              <GitFork className="w-4 h-4" title="Branched Generation" />
            ) : (
              <CornerDownRight className="w-4 h-4" title="Leaf Branch" />
            )}
          </div>

          {/* Node content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1.5 mb-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-xs font-bold text-white px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                  Gen {node.generation}
                </span>

                {isRoot ? (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-900/30 text-emerald-300 border border-emerald-700/30 flex items-center gap-1">
                    🌱 Root Seed
                  </span>
                ) : (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-900/30 text-indigo-300 border border-indigo-700/30 flex items-center gap-1">
                    <GitBranch className="w-2.5 h-2.5" />
                    from Gen {node.parentGeneration ?? "?"}
                  </span>
                )}

                {hasChildren && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-violet-900/20 text-violet-300 border border-violet-800/20">
                    🌿 {node.children.length} {node.children.length === 1 ? "branch" : "branches"} ({descendantCount} total)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-2.5 h-2.5 ${
                      s <= node.stars
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-800"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Snippet */}
            <p className="text-xs font-mono text-slate-300 line-clamp-2 leading-relaxed">
              {node.mutatedText}
            </p>

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/40 text-[10px] font-mono text-slate-500">
              <span className="truncate max-w-[140px]" title={node.suggestion}>
                🎯 {node.suggestion || "Natural Evolution"}
              </span>
              <div className="flex items-center gap-2">
                <span>{node.timestamp}</span>
                <button
                  id={`tree-export-btn-${node.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExportNodeMarkdown(node);
                  }}
                  className="p-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-emerald-300 hover:border-emerald-600/50 transition"
                  title="Export this node as Markdown (.md)"
                >
                  <Download className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Children Branches container */}
        {hasChildren && (
          <div className="relative flex flex-col gap-2 mt-2 border-l border-slate-800/60 ml-4 pl-1">
            {node.children.map((child, idx) =>
              renderTreeNode(child, depth + 1, idx === node.children.length - 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6" id="history-archive-panel">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-emerald-400" />
            <h2 className="font-display font-bold text-lg text-white">
              Recursive Mutation Tree &amp; Memories
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 font-mono">
            Lineage tracking across recursive branches and ancestral thought-chains.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
              <button
                id="view-tree-btn"
                onClick={() => setViewMode("tree")}
                className={`px-3 py-1 text-xs font-mono rounded flex items-center gap-1.5 transition ${
                  viewMode === "tree"
                    ? "bg-violet-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
                title="Hierarchical Visual Branch Tree"
              >
                <GitBranch className="w-3.5 h-3.5" />
                Branch Tree
              </button>
              <button
                id="view-flat-btn"
                onClick={() => setViewMode("flat")}
                className={`px-3 py-1 text-xs font-mono rounded flex items-center gap-1.5 transition ${
                  viewMode === "flat"
                    ? "bg-violet-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
                title="Linear Chronological Timeline"
              >
                <List className="w-3.5 h-3.5" />
                Timeline
              </button>
            </div>

            {/* D3 Trajectory Chart Toggle Button */}
            <button
              id="toggle-trajectory-chart-btn"
              onClick={() => setShowChart((prev) => !prev)}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg border flex items-center gap-1.5 transition ${
                showChart
                  ? "bg-emerald-950/50 border-emerald-500/60 text-emerald-300 shadow-sm"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
              title="Toggle D3.js Parameter Trajectory Lineage Chart"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>D3 Trajectory</span>
              {showChart ? (
                <ChevronUp className="w-3 h-3 text-emerald-400" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-500" />
              )}
            </button>

            {/* Export JSON */}
            <button
              onClick={handleExportTreeJson}
              id="export-tree-json-btn"
              className="text-[10px] font-mono px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:border-slate-700 transition flex items-center gap-1"
              title="Export complete recursion tree as JSON"
            >
              <Download className="w-3 h-3" />
              JSON
            </button>

            {/* Dissipate Memories */}
            <button
              onClick={onClearHistory}
              id="erase-history-btn"
              className="text-[10px] font-mono px-2.5 py-1.5 rounded-lg border border-rose-900/60 bg-rose-950/20 text-rose-400 hover:bg-rose-950/50 hover:text-rose-200 transition flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              Dissipate
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {history.length === 0 ? (
        <div className="p-16 border border-dashed border-slate-800 bg-slate-900/10 rounded-3xl text-center flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-3">
            <GitBranch className="w-6 h-6 text-slate-600" />
          </div>
          <span className="text-sm font-mono text-slate-400 font-semibold">
            No recursive branches recorded yet.
          </span>
          <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed font-mono">
            Execute a mutation in the console, rate it with the 5-star panel, and click &ldquo;Evolve Recursively&rdquo; to build your branch tree.
          </p>
          <button
            onClick={onSwitchToComposer}
            className="mt-5 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 rounded-xl text-xs font-mono font-medium text-white shadow-lg transition flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Launch Mutation Console
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* D3 Parameter Trajectory Chart Section */}
          {showChart && (
            <ParameterTrajectoryChart
              history={history}
              selectedNodeId={selectedNodeId}
              onSelectNode={(nodeId) => setSelectedNodeId(nodeId)}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT LIST COLUMN (TREE OR TIMELINE) */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold flex items-center gap-1.5">
                <GitBranch className="w-3 h-3 text-emerald-400" />
                {viewMode === "tree" ? "Hierarchical Branches" : "Chronological History"} ({history.length} nodes)
              </span>
              <span className="text-[9px] font-mono text-slate-500">
                Click node to inspect lineage
              </span>
            </div>

            <div className="flex flex-col gap-2.5 max-h-[640px] overflow-y-auto pr-1.5 custom-scrollbar">
              {viewMode === "tree" ? (
                // Hierarchical Branch Tree
                <div className="flex flex-col gap-3">
                  {treeRoots.map((root, idx) =>
                    renderTreeNode(root, 0, idx === treeRoots.length - 1)
                  )}
                </div>
              ) : (
                // Flat Chronological Timeline
                history.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  const isRoot = !node.parentId;
                  return (
                    <div
                      key={node.id}
                      id={`timeline-card-${node.id}`}
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`p-3.5 rounded-xl border transition-all text-left cursor-pointer group ${
                        isSelected
                          ? "bg-violet-950/30 border-violet-500/70 shadow-lg shadow-violet-900/10"
                          : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                      }`}
                    >
                      <div className="flex justify-between items-center gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded">
                            Gen {node.generation}
                          </span>
                          {isRoot ? (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-900/20 text-emerald-300 border border-emerald-800/20 flex items-center gap-1">
                              🌱 Root Seed
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-900/30 text-indigo-300 border border-indigo-700/30 flex items-center gap-1">
                              <GitBranch className="w-2.5 h-2.5" />
                              from Gen {node.parentGeneration ?? "?"}
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">
                          {node.timestamp}
                        </span>
                      </div>

                      <p className="text-xs font-mono text-slate-300 line-clamp-2 leading-relaxed">
                        {node.mutatedText}
                      </p>

                      <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-800/60 text-[10px] text-slate-500 font-mono">
                        <span className="truncate max-w-[130px]" title={node.suggestion}>
                          🎯 {node.suggestion || "Natural Evolution"}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-2.5 h-2.5 ${
                                  s <= node.stars
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-800"
                                }`}
                              />
                            ))}
                          </div>
                          <button
                            id={`timeline-export-btn-${node.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExportNodeMarkdown(node);
                            }}
                            className="p-1 rounded bg-slate-950 border border-slate-800 text-slate-400 hover:text-emerald-300 hover:border-emerald-600/50 transition"
                            title="Export this node as Markdown (.md)"
                          >
                            <Download className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT DETAIL COLUMN: INSPECT LINEAGE, BRANCHING & DETAILS */}
          <div className="lg:col-span-7">
            {selectedNode ? (
              <div className="glow-card-emerald bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col gap-5">
                
                {/* RECURSION LINEAGE BAR (Ancestral path breadcrumbs) */}
                <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                      <GitBranch className="w-3 h-3 text-violet-400" />
                      Active Recursion Lineage Path:
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      Depth: {lineage.length - 1} {lineage.length - 1 === 1 ? "branch" : "branches"} deep
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap font-mono text-xs">
                    {lineage.map((ancestor, index) => {
                      const isCurrent = ancestor.id === selectedNode.id;
                      return (
                        <React.Fragment key={ancestor.id}>
                          <button
                            onClick={() => setSelectedNodeId(ancestor.id)}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] transition flex items-center gap-1 ${
                              isCurrent
                                ? "bg-violet-900/40 border-violet-500 text-violet-200 font-bold shadow"
                                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                            }`}
                            title={`Jump to Generation ${ancestor.generation}`}
                          >
                            {index === 0 ? "🌱 Gen 1 (Root)" : `Gen ${ancestor.generation}`}
                          </button>
                          {index < lineage.length - 1 && (
                            <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Header & Primary Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-semibold text-lg text-white">
                        Generation {selectedNode.generation}
                      </h3>
                      {!selectedNode.parentId ? (
                        <span className="text-[10px] font-mono bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 px-2 py-0.5 rounded">
                          Root Node
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono bg-indigo-950/40 border border-indigo-800/40 text-indigo-300 px-2 py-0.5 rounded flex items-center gap-1">
                          <GitBranch className="w-3 h-3" />
                          Evolved from Gen {selectedNode.parentGeneration}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">
                      Recorded: {selectedNode.timestamp}
                    </span>
                  </div>

                  {/* Primary Branch & Seed Actions */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      id="branch-from-node-btn"
                      onClick={() => onBranchFromNode(selectedNode)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white font-mono text-xs font-medium transition flex items-center gap-1.5 shadow-lg shadow-violet-950/40"
                      title="Set this generation as parent and evolve a new recursive branch"
                    >
                      <GitFork className="w-3.5 h-3.5 text-violet-200" />
                      Branch from this Gen
                    </button>
                    <button
                      id="load-as-seed-btn"
                      onClick={() => onLoadAsSeed(selectedNode)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-mono text-xs transition flex items-center gap-1.5"
                      title="Load this output into composer as a fresh unlinked root seed"
                    >
                      <RotateCcw className="w-3 h-3 text-slate-400" />
                      Seed
                    </button>
                    <button
                      id="node-export-md-btn"
                      onClick={() => handleExportNodeMarkdown(selectedNode)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-700/60 hover:border-emerald-400 hover:bg-emerald-900/40 text-emerald-300 hover:text-emerald-100 font-mono text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
                      title="Export this mutation node as a downloadable Markdown file (.md)"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export (.md)
                    </button>
                    <button
                      onClick={() => handleCopyText(selectedNode.mutatedText, selectedNode.id)}
                      className="p-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition"
                      title="Copy mutated text"
                    >
                      {copiedId === selectedNode.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* CHILD BRANCHES EXPLORER (Sub-generations evolved from this) */}
                {childBranches.length > 0 ? (
                  <div className="p-3.5 bg-indigo-950/20 border border-indigo-900/40 rounded-xl flex flex-col gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 font-semibold flex items-center gap-1.5">
                      <GitFork className="w-3.5 h-3.5 text-indigo-400" />
                      Branches Evolved from this Node ({childBranches.length}):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {childBranches.map((child) => (
                        <button
                          key={child.id}
                          onClick={() => setSelectedNodeId(child.id)}
                          className="p-2.5 rounded-lg bg-slate-950/80 border border-indigo-950 hover:border-indigo-600/60 text-left transition flex items-start justify-between gap-2 group"
                        >
                          <div className="min-w-0">
                            <span className="text-xs font-mono font-bold text-indigo-200 block">
                              Gen {child.generation} Branch ↳
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 truncate block">
                              {child.suggestion || "Natural Evolution"}
                            </span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition shrink-0 mt-1" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="px-3.5 py-2 bg-slate-950/40 border border-slate-800/60 rounded-xl flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>🌱 Terminal branch. No child generations evolved yet.</span>
                    <button
                      onClick={() => onBranchFromNode(selectedNode)}
                      className="text-violet-400 hover:text-violet-300 flex items-center gap-1 text-[10px]"
                    >
                      Branch now <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {/* Suggestion Blueprint Used */}
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
                    🎯 Structural Suggestion Blueprint:
                  </span>
                  <p className="text-xs font-mono text-violet-300">
                    &ldquo;{selectedNode.suggestion || "Natural Evolution"}&rdquo;
                  </p>
                </div>

                {/* Mutated Output Text */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl relative">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block mb-2">
                    📜 Mutated Text Output ({selectedNode.mutatedText.length} characters):
                  </span>
                  <div className="max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
                    <p className="text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {selectedNode.mutatedText}
                    </p>
                  </div>
                </div>

                {/* Slider Matrix Applied */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block mb-2 font-semibold">
                    ⚙️ Spinal Tap Slider Matrix (1 to 11):
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Absurdity (A)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.absurdity}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Density (B)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.density}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Wit (C)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.wit}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Mystical (D)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.mystical}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Intelligent (E)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.intelligent}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Synchrony (F)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.synchrony}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Profanity (G)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.profanity}/11</strong>
                    </div>
                    <div className="p-2 border border-slate-900 rounded bg-slate-900/30">
                      <span className="text-slate-500 text-[10px] block">Length (H)</span>
                      <strong className="text-emerald-400">{selectedNode.settings.length}/11</strong>
                    </div>
                  </div>
                </div>

                {/* Collaboration Feedback Evaluation */}
                <div className="p-3.5 bg-violet-950/20 border border-violet-900/30 rounded-xl font-mono text-xs">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider">
                      Collaborative Evaluation:
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3 h-3 ${
                            s <= selectedNode.stars
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-800"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-300 italic">
                    &ldquo;{selectedNode.feedback || "No direct evolve comments provided."}&rdquo;
                  </p>
                </div>

              </div>
            ) : (
              <div className="h-full border border-dashed border-slate-800 bg-slate-900/10 rounded-2xl p-16 text-center flex flex-col justify-center items-center">
                <Eye className="w-8 h-8 text-slate-700 mb-2" />
                <span className="font-mono text-xs text-slate-500">
                  Select a node from the recursion tree
                </span>
              </div>
            )}
          </div>

          </div>
        </div>
      )}
    </div>
  );
};
