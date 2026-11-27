import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { MutationNode, Settings } from "../types";
import { 
  Activity, 
  GitBranch, 
  Layers, 
  Maximize2, 
  Sparkles,
  Info,
  Calendar,
  Compass
} from "lucide-react";
import { getAncestors } from "../utils/treeUtils";

interface TrajectoryChartProps {
  history: MutationNode[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export interface ChartDataPoint extends MutationNode {
  date: Date;
  indexOrder: number;
}

interface ParameterConfig {
  key: keyof Settings;
  label: string;
  color: string;
  description: string;
}

const PARAMETER_CONFIGS: ParameterConfig[] = [
  { key: "absurdity", label: "Absurdity (A)", color: "#f43f5e", description: "Dadaism vs Hyper-Realism" },
  { key: "density", label: "Density (B)", color: "#8b5cf6", description: "Hyper-Jargon vs Sparse" },
  { key: "wit", label: "Wit (C)", color: "#f59e0b", description: "Biting Satire vs Dry" },
  { key: "mystical", label: "Mystical (D)", color: "#a855f7", description: "Cosmic Occult vs Empirical" },
  { key: "intelligent", label: "Intelligent (E)", color: "#06b6d4", description: "Polymath vs Gutter Slang" },
  { key: "synchrony", label: "Synchrony (F)", color: "#10b981", description: "Telepathic Harmony vs Chaos" },
  { key: "profanity", label: "Profanity (G)", color: "#ef4444", description: "Sweary Edges vs Clean" },
  { key: "length", label: "Length (H)", color: "#3b82f6", description: "Epic Tome vs Haiku" },
];

export const ParameterTrajectoryChart: React.FC<TrajectoryChartProps> = ({
  history,
  selectedNodeId,
  onSelectNode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Active parameter toggles
  const [selectedParams, setSelectedParams] = useState<Set<keyof Settings>>(
    new Set<keyof Settings>(["absurdity", "density", "wit", "mystical"])
  );

  // Trajectory scope: "lineage" (ancestral lineage of selected node) or "chronological" (all generations over time)
  const [scopeMode, setScopeMode] = useState<"lineage" | "chronological">("lineage");

  // X-axis metric: "time" (actual timestamps) or "generation" (sequential progression)
  const [xAxisMetric, setXAxisMetric] = useState<"time" | "generation">("time");

  // Compute dataset based on scope
  const chartData = useMemo<ChartDataPoint[]>(() => {
    if (!history || history.length === 0) return [];

    let rawNodes: MutationNode[] = [];

    if (scopeMode === "lineage" && selectedNodeId) {
      // Find ancestral path for selected node
      const ancestors = getAncestors(selectedNodeId, history);
      rawNodes = [...ancestors];
    } else {
      // All nodes sorted chronologically
      rawNodes = [...history].sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime() || 0;
        const timeB = new Date(b.timestamp).getTime() || 0;
        return timeA - timeB;
      });
    }

    // Map into timestamp-parsed objects
    return rawNodes.map((node, index) => {
      let parsedDate = new Date(node.timestamp);
      // Fallback if timestamp was a custom formatted string
      if (isNaN(parsedDate.getTime())) {
        parsedDate = new Date(Date.now() - (rawNodes.length - index) * 60000);
      }
      return {
        ...node,
        date: parsedDate,
        indexOrder: index,
      };
    });
  }, [history, selectedNodeId, scopeMode]);

  // Toggle parameter visibility
  const toggleParam = (key: keyof Settings) => {
    setSelectedParams((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) { // keep at least 1
          next.delete(key);
        }
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Select all or reset
  const handleSelectAllParams = () => {
    setSelectedParams(new Set(PARAMETER_CONFIGS.map((p) => p.key)));
  };

  const handleSelectKeyFour = () => {
    setSelectedParams(new Set<keyof Settings>(["absurdity", "density", "wit", "mystical"]));
  };

  // D3 Chart Rendering
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || chartData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // clear previous render

    const containerWidth = containerRef.current.clientWidth || 600;
    const height = 280;
    const margin = { top: 25, right: 35, bottom: 45, left: 45 };
    const width = Math.max(containerWidth, 420);

    svg.attr("viewBox", `0 0 ${width} ${height}`);

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Defs for gradients & glowing drop shadows
    const defs = svg.append("defs");
    const filter = defs.append("filter")
      .attr("id", "glow")
      .attr("x", "-20%")
      .attr("y", "-20%")
      .attr("width", "140%")
      .attr("height", "140%");
    filter.append("feGaussianBlur")
      .attr("stdDeviation", "2.5")
      .attr("result", "blur");
    filter.append("feMerge")
      .append("feMergeNode").attr("in", "blur");
    defs.select("#glow").select("feMerge")
      .append("feMergeNode").attr("in", "SourceGraphic");

    // X Scale
    let xScale: any;
    if (xAxisMetric === "time") {
      const dates = chartData.map((d) => d.date.getTime());
      const minDate = Math.min(...dates);
      const maxDate = Math.max(...dates);
      // If single point or identical times, widen domain slightly
      const domainMin = new Date(minDate === maxDate ? minDate - 60000 : minDate);
      const domainMax = new Date(minDate === maxDate ? maxDate + 60000 : maxDate);
      xScale = d3.scaleTime()
        .domain([domainMin, domainMax])
        .range([0, innerWidth]);
    } else {
      xScale = d3.scaleLinear()
        .domain([0, Math.max(chartData.length - 1, 1)])
        .range([0, innerWidth]);
    }

    // Y Scale: Fixed 1 to 11 (Spinal Tap)
    const yScale = d3.scaleLinear()
      .domain([1, 11])
      .range([innerHeight, 0]);

    // Gridlines
    const yGrid = d3.axisLeft(yScale)
      .tickValues([1, 3, 6, 9, 11])
      .tickSize(-innerWidth)
      .tickFormat(() => "");

    g.append("g")
      .attr("class", "grid y-grid")
      .call(yGrid as any)
      .call((group) => {
        group.selectAll("line")
          .attr("stroke", "#1e293b")
          .attr("stroke-dasharray", "3,3")
          .attr("stroke-opacity", 0.6);
        group.select(".domain").remove();
      });

    // Special reference line for Spinal Tap 11 and Flat 6
    g.append("line")
      .attr("x1", 0)
      .attr("x2", innerWidth)
      .attr("y1", yScale(11))
      .attr("y2", yScale(11))
      .attr("stroke", "#ef4444")
      .attr("stroke-opacity", 0.3)
      .attr("stroke-dasharray", "4,2");

    g.append("text")
      .attr("x", innerWidth - 5)
      .attr("y", yScale(11) - 6)
      .attr("text-anchor", "end")
      .attr("fill", "#ef4444")
      .attr("font-size", "9px")
      .attr("font-family", "monospace")
      .attr("opacity", 0.7)
      .text("🌶️ 11 (Spinal Tap Max)");

    g.append("line")
      .attr("x1", 0)
      .attr("x2", innerWidth)
      .attr("y1", yScale(6))
      .attr("y2", yScale(6))
      .attr("stroke", "#64748b")
      .attr("stroke-opacity", 0.25)
      .attr("stroke-dasharray", "2,2");

    g.append("text")
      .attr("x", innerWidth - 5)
      .attr("y", yScale(6) - 4)
      .attr("text-anchor", "end")
      .attr("fill", "#64748b")
      .attr("font-size", "8px")
      .attr("font-family", "monospace")
      .attr("opacity", 0.6)
      .text("6 (Flat Baseline)");

    // X Axis
    let xAxis: any;
    if (xAxisMetric === "time") {
      xAxis = d3.axisBottom(xScale)
        .ticks(Math.min(chartData.length, 5))
        .tickFormat(d3.timeFormat("%H:%M:%S") as any);
    } else {
      xAxis = d3.axisBottom(xScale)
        .ticks(chartData.length)
        .tickFormat((d: any) => {
          const node = chartData[Math.round(d)];
          return node ? `Gen ${node.generation}` : "";
        });
    }

    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(xAxis)
      .call((group) => {
        group.select(".domain").attr("stroke", "#334155");
        group.selectAll("line").attr("stroke", "#334155");
        group.selectAll("text")
          .attr("fill", "#94a3b8")
          .attr("font-size", "10px")
          .attr("font-family", "monospace");
      });

    // Y Axis
    const yAxis = d3.axisLeft(yScale)
      .tickValues([1, 3, 6, 8, 11])
      .tickFormat((d) => `${d}`);

    g.append("g")
      .call(yAxis)
      .call((group) => {
        group.select(".domain").attr("stroke", "#334155");
        group.selectAll("line").attr("stroke", "#334155");
        group.selectAll("text")
          .attr("fill", "#94a3b8")
          .attr("font-size", "10px")
          .attr("font-family", "monospace");
      });

    // Line generator helper
    const getXCoord = (d: any, index: number) => {
      return xAxisMetric === "time" ? xScale(d.date) : xScale(index);
    };

    // Draw trajectory lines for each selected parameter
    PARAMETER_CONFIGS.filter((p) => selectedParams.has(p.key)).forEach((param) => {
      const lineGenerator = d3.line<any>()
        .x((d, i) => getXCoord(d, i))
        .y((d) => yScale(d.settings[param.key]))
        .curve(chartData.length > 2 ? d3.curveMonotoneX : d3.curveLinear);

      // Path stroke with glow
      const path = g.append("path")
        .datum(chartData)
        .attr("fill", "none")
        .attr("stroke", param.color)
        .attr("stroke-width", 2)
        .attr("stroke-linecap", "round")
        .attr("stroke-linejoin", "round")
        .attr("opacity", 0.85)
        .attr("d", lineGenerator);

      // Animate stroke draw-in
      const totalLength = (path.node() as SVGPathElement)?.getTotalLength() || 0;
      if (totalLength > 0) {
        path
          .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
          .attr("stroke-dashoffset", totalLength)
          .transition()
          .duration(650)
          .ease(d3.easeCubicOut)
          .attr("stroke-dashoffset", 0);
      }

      // Draw interactive node dots
      g.selectAll(`.dot-${param.key}`)
        .data(chartData)
        .enter()
        .append("circle")
        .attr("class", `dot-${param.key}`)
        .attr("cx", (d: ChartDataPoint, i: number) => getXCoord(d, i))
        .attr("cy", (d: ChartDataPoint) => yScale(d.settings[param.key]))
        .attr("r", (d: ChartDataPoint) => (d.id === selectedNodeId ? 5.5 : 3.5))
        .attr("fill", (d: ChartDataPoint) => (d.id === selectedNodeId ? "#ffffff" : param.color))
        .attr("stroke", param.color)
        .attr("stroke-width", 2)
        .attr("cursor", "pointer")
        .on("mouseenter", function (event: MouseEvent, d: ChartDataPoint) {
          showTooltip(event, d, param);
          d3.select(this)
            .transition()
            .duration(150)
            .attr("r", 7)
            .attr("stroke-width", 3);
        })
        .on("mouseleave", function (event: MouseEvent, d: ChartDataPoint) {
          hideTooltip();
          d3.select(this)
            .transition()
            .duration(150)
            .attr("r", d.id === selectedNodeId ? 5.5 : 3.5)
            .attr("stroke-width", 2);
        })
        .on("click", (_event: MouseEvent, d: ChartDataPoint) => {
          onSelectNode(d.id);
        });
    });

    // Vertical indicator for currently active / selected node
    const activeIndex = chartData.findIndex((d) => d.id === selectedNodeId);
    if (activeIndex !== -1) {
      const activeNode = chartData[activeIndex];
      const activeX = getXCoord(activeNode, activeIndex);

      // Vertical guideline
      g.append("line")
        .attr("x1", activeX)
        .attr("x2", activeX)
        .attr("y1", 0)
        .attr("y2", innerHeight)
        .attr("stroke", "#8b5cf6")
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", "3,3")
        .attr("opacity", 0.75);

      // Badge at top of guideline
      g.append("rect")
        .attr("x", activeX - 35)
        .attr("y", -20)
        .attr("width", 70)
        .attr("height", 18)
        .attr("rx", 4)
        .attr("fill", "#4c1d95")
        .attr("stroke", "#8b5cf6")
        .attr("stroke-width", 1)
        .attr("opacity", 0.95);

      g.append("text")
        .attr("x", activeX)
        .attr("y", -7)
        .attr("text-anchor", "middle")
        .attr("fill", "#f3e8ff")
        .attr("font-size", "9px")
        .attr("font-weight", "bold")
        .attr("font-family", "monospace")
        .text(`Gen ${activeNode.generation} ★`);
    }

  }, [chartData, selectedParams, xAxisMetric, selectedNodeId]);

  // Tooltip helper
  const showTooltip = (event: MouseEvent, node: ChartDataPoint, activeParam: ParameterConfig) => {
    if (!tooltipRef.current) return;
    const tooltip = tooltipRef.current;
    const val = node.settings[activeParam.key];

    tooltip.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-1 pb-1 border-b border-slate-700/80">
        <span class="font-bold text-white flex items-center gap-1">
          Gen ${node.generation} ${!node.parentId ? "🌱 (Root)" : `↳ from Gen ${node.parentGeneration}`}
        </span>
        <span class="text-[10px] text-slate-400 font-mono">${node.timestamp}</span>
      </div>
      <div class="flex items-center gap-2 mb-1.5">
        <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${activeParam.color}"></span>
        <span class="text-slate-300 font-semibold text-xs">${activeParam.label}:</span>
        <span class="text-white font-mono font-bold text-xs">${val}/11</span>
      </div>
      <div class="text-[10px] text-slate-400 font-mono italic truncate max-w-[200px]">
        "${node.suggestion || "Natural Evolution"}"
      </div>
      <div class="mt-1 pt-1 border-t border-slate-800 text-[9px] text-violet-300 font-mono">
        Click to inspect this mutation node
      </div>
    `;

    tooltip.style.display = "block";
    tooltip.style.left = `${event.pageX + 12}px`;
    tooltip.style.top = `${event.pageY - 28}px`;
  };

  const hideTooltip = () => {
    if (tooltipRef.current) {
      tooltipRef.current.style.display = "none";
    }
  };

  if (history.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 p-4 bg-slate-900/60 border border-slate-800 rounded-2xl relative">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-violet-950/60 border border-violet-800/50 text-violet-300">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-white flex items-center gap-2">
              Parameter Trajectory Lineage
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                D3.js
              </span>
            </h3>
            <p className="text-[11px] font-mono text-slate-400">
              {scopeMode === "lineage"
                ? `Tracing recursive path for Gen ${selectedNodeId ? history.find(n => n.id === selectedNodeId)?.generation || "?" : "active"} (${chartData.length} steps)`
                : `Tracing all ${chartData.length} mutations chronologically over time`}
            </p>
          </div>
        </div>

        {/* Scope and Metric Switchers */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Scope Mode (Lineage vs All Chronological) */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
            <button
              id="chart-scope-lineage-btn"
              onClick={() => setScopeMode("lineage")}
              className={`px-2.5 py-1 rounded flex items-center gap-1 transition ${
                scopeMode === "lineage"
                  ? "bg-violet-600 text-white font-semibold shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Visualize only the recursive ancestral lineage leading to selected node"
            >
              <GitBranch className="w-3 h-3" />
              Lineage Path
            </button>
            <button
              id="chart-scope-all-btn"
              onClick={() => setScopeMode("chronological")}
              className={`px-2.5 py-1 rounded flex items-center gap-1 transition ${
                scopeMode === "chronological"
                  ? "bg-violet-600 text-white font-semibold shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Visualize all mutation nodes across time"
            >
              <Layers className="w-3 h-3" />
              All History
            </button>
          </div>

          {/* X Axis toggle */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
            <button
              id="chart-axis-time-btn"
              onClick={() => setXAxisMetric("time")}
              className={`px-2 py-1 rounded flex items-center gap-1 transition ${
                xAxisMetric === "time"
                  ? "bg-slate-800 text-emerald-400 font-semibold"
                  : "text-slate-500 hover:text-slate-300"
              }`}
              title="Plot by exact timestamp"
            >
              <Calendar className="w-3 h-3" />
              Time
            </button>
            <button
              id="chart-axis-gen-btn"
              onClick={() => setXAxisMetric("generation")}
              className={`px-2 py-1 rounded flex items-center gap-1 transition ${
                xAxisMetric === "generation"
                  ? "bg-slate-800 text-emerald-400 font-semibold"
                  : "text-slate-500 hover:text-slate-300"
              }`}
              title="Plot by sequential generation steps"
            >
              <Compass className="w-3 h-3" />
              Gen Steps
            </button>
          </div>
        </div>
      </div>

      {/* Parameter Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
        <span className="text-[10px] font-mono uppercase text-slate-500 mr-1 font-semibold">
          Parameters:
        </span>
        {PARAMETER_CONFIGS.map((p) => {
          const isActive = selectedParams.has(p.key);
          return (
            <button
              key={p.key}
              id={`filter-param-${p.key}`}
              onClick={() => toggleParam(p.key)}
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono border transition flex items-center gap-1.5 ${
                isActive
                  ? "bg-slate-950 text-slate-200 border-slate-700 shadow-sm"
                  : "bg-slate-950/40 text-slate-600 border-slate-900 opacity-60 hover:opacity-100"
              }`}
              title={`${p.label}: ${p.description}`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: isActive ? p.color : "#475569",
                }}
              />
              <span>{p.label.split(" ")[0]}</span>
            </button>
          );
        })}

        <div className="ml-auto flex items-center gap-1.5 text-[10px] font-mono">
          <button
            onClick={handleSelectKeyFour}
            className="text-slate-500 hover:text-slate-300 underline underline-offset-2"
          >
            Core 4
          </button>
          <span className="text-slate-700">•</span>
          <button
            onClick={handleSelectAllParams}
            className="text-slate-500 hover:text-slate-300 underline underline-offset-2"
          >
            All 8
          </button>
        </div>
      </div>

      {/* SVG Container for D3 */}
      <div 
        ref={containerRef} 
        className="w-full relative overflow-hidden rounded-xl bg-slate-950/70 border border-slate-800/60 p-1"
      >
        <svg 
          ref={svgRef} 
          className="w-full h-[280px] overflow-visible" 
        />

        {chartData.length === 1 && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-[10px] font-mono text-slate-400">
            ℹ️ 1 generation recorded. Evolve recursively to trace curvature.
          </div>
        )}
      </div>

      {/* Tooltip Portal / Absolute element */}
      <div
        ref={tooltipRef}
        className="fixed z-50 pointer-events-none hidden px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 shadow-2xl backdrop-blur-md text-xs font-mono transition-opacity duration-150"
        style={{ maxWidth: "260px" }}
      />
    </div>
  );
};
