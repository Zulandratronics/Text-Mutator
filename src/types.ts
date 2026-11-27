export interface Settings {
  absurdity: number;
  density: number;
  wit: number;
  mystical: number;
  intelligent: number;
  synchrony: number;
  profanity: number;
  length: number;
}

export interface MutationNode {
  id: string;
  parentId?: string | null;
  parentGeneration?: number | null;
  generation: number;
  depth: number;
  originalText: string;
  suggestion: string;
  settings: Settings;
  mutatedText: string;
  stars: number;
  feedback: string;
  timestamp: string;
}

export interface TreeNode extends MutationNode {
  children: TreeNode[];
}

export interface RecursiveFeedPayload {
  parentOutput: string;
  parentNodeId?: string | null;
  parentGeneration?: number | null;
  stars: number;
  feedbackText: string;
}
