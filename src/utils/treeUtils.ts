import { MutationNode, TreeNode, Settings } from "../types";
import { getSliderValueLabel } from "../data/presets";

/**
 * Builds a hierarchical tree from a flat list of mutation nodes.
 * Handles legacy nodes that may not have parentId set.
 */
export function buildMutationTree(nodes: MutationNode[]): TreeNode[] {
  const nodeMap = new Map<string, TreeNode>();

  // Clone nodes into TreeNodes
  nodes.forEach((node) => {
    nodeMap.set(node.id, {
      ...node,
      depth: node.depth ?? 0,
      children: [],
    });
  });

  const roots: TreeNode[] = [];

  // Connect children to parents
  nodes.forEach((node) => {
    const treeNode = nodeMap.get(node.id)!;
    if (node.parentId && nodeMap.has(node.parentId)) {
      const parentNode = nodeMap.get(node.parentId)!;
      treeNode.depth = parentNode.depth + 1;
      parentNode.children.push(treeNode);
    } else {
      treeNode.depth = 0;
      roots.push(treeNode);
    }
  });

  // Sort roots by generation (ascending or descending)
  roots.sort((a, b) => a.generation - b.generation);

  // Sort all children by generation ascending
  function sortChildren(node: TreeNode) {
    node.children.sort((a, b) => a.generation - b.generation);
    node.children.forEach(sortChildren);
  }
  roots.forEach(sortChildren);

  return roots;
}

/**
 * Trace the full ancestor lineage from root to the specified node.
 * Returns [root, ancestor1, ..., current]
 */
export function getAncestors(nodeId: string, history: MutationNode[]): MutationNode[] {
  const map = new Map<string, MutationNode>();
  history.forEach((n) => map.set(n.id, n));

  const lineage: MutationNode[] = [];
  let current = map.get(nodeId);
  const visited = new Set<string>();

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    lineage.unshift(current);
    if (current.parentId && map.has(current.parentId)) {
      current = map.get(current.parentId);
    } else {
      break;
    }
  }

  return lineage;
}

/**
 * Returns immediate child nodes evolved directly from the given parent.
 */
export function getChildren(nodeId: string, history: MutationNode[]): MutationNode[] {
  return history
    .filter((n) => n.parentId === nodeId)
    .sort((a, b) => a.generation - b.generation);
}

/**
 * Returns total count of all recursive descendants of a node.
 */
export function countDescendants(nodeId: string, history: MutationNode[]): number {
  const children = getChildren(nodeId, history);
  let count = children.length;
  for (const child of children) {
    count += countDescendants(child.id, history);
  }
  return count;
}

/**
 * Generates structured Markdown text for a mutation node containing:
 * 1. Original text
 * 2. Prompt / Suggestion blueprint
 * 3. Parameters (1-11 sliders table with qualitative labels)
 * 4. Mutated result
 * Along with metadata (generation, timestamp, lineage, stars, feedback).
 */
export function generateMutationNodeMarkdown(node: {
  generation: number;
  timestamp: string;
  parentId?: string | null;
  parentGeneration?: number | null;
  stars?: number;
  feedback?: string;
  suggestion: string;
  settings: Settings;
  originalText: string;
  mutatedText: string;
}): string {
  const parentLine = node.parentId
    ? `Evolved from Generation ${node.parentGeneration ?? "Unknown"}`
    : "Root Seed Generation";

  return `# Nuanced Text Mutation — Generation ${node.generation}

- **Timestamp:** ${node.timestamp}
- **Lineage:** ${parentLine}
- **Evaluation Rating:** ${node.stars ? `${node.stars}/5 Stars` : "Unrated"}
- **Feedback Comments:** ${node.feedback ? `"${node.feedback}"` : "None provided"}

---

## 1. Original Text (Source Wetware Seed)

\`\`\`text
${node.originalText}
\`\`\`

---

## 2. Desired Mutation Blueprint (Prompt Suggestion)

> ${node.suggestion || "Natural Evolution"}

---

## 3. Stylistic Matrix Parameters (Spinal Tap 1-11)

| Parameter | Value | Setting Characterization |
| :--- | :---: | :--- |
| **Absurdity** | ${node.settings.absurdity} / 11 | ${getSliderValueLabel("absurdity", node.settings.absurdity)} |
| **Density** | ${node.settings.density} / 11 | ${getSliderValueLabel("density", node.settings.density)} |
| **Wit** | ${node.settings.wit} / 11 | ${getSliderValueLabel("wit", node.settings.wit)} |
| **Mystical** | ${node.settings.mystical} / 11 | ${getSliderValueLabel("mystical", node.settings.mystical)} |
| **Intelligent** | ${node.settings.intelligent} / 11 | ${getSliderValueLabel("intelligent", node.settings.intelligent)} |
| **Synchrony** | ${node.settings.synchrony} / 11 | ${getSliderValueLabel("synchrony", node.settings.synchrony)} |
| **Profanity** | ${node.settings.profanity} / 11 | ${getSliderValueLabel("profanity", node.settings.profanity)} |
| **Length** | ${node.settings.length} / 11 | ${getSliderValueLabel("length", node.settings.length)} |

---

## 4. Mutated Result

\`\`\`text
${node.mutatedText}
\`\`\`
`;
}

/**
 * Triggers a browser file download of Markdown content.
 */
export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

