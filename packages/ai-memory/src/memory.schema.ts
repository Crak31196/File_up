import { z } from 'zod';

export const memoryEntrySchema = z.object({
  id: z.string(),
  scope: z.enum(['product', 'user', 'persona', 'prompt', 'experiment', 'automation']),
  type: z.enum([
    'feature_change',
    'prompt_change',
    'architecture_decision',
    'experiment',
    'learning_summary',
    'performance_summary',
    'plan_change'
  ]),
  title: z.string(),
  summary: z.string(),
  reason: z.string().optional(),
  affectedModules: z.array(z.string()),
  tags: z.array(z.string()).optional(),
  sourceRef: z.string().optional(),
  createdAt: z.string()
});
