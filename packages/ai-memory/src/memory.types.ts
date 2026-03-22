export type MemoryScope = 'product' | 'user' | 'persona' | 'prompt' | 'experiment' | 'automation';

export type MemoryEntryType =
  | 'feature_change'
  | 'prompt_change'
  | 'architecture_decision'
  | 'experiment'
  | 'learning_summary'
  | 'performance_summary'
  | 'plan_change';

export type MemoryEntry = {
  id: string;
  scope: MemoryScope;
  type: MemoryEntryType;
  title: string;
  summary: string;
  reason?: string;
  affectedModules: string[];
  tags?: string[];
  sourceRef?: string;
  createdAt: string;
};
