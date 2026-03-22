import { z } from 'zod';

export const ownProfileActionSchema = z.enum(['reply', 'like', 'repost']);

export const ownProfileEngagementRuleSchema = z.object({
  name: z.string().min(1),
  enabled: z.boolean().default(false),
  requiresApproval: z.boolean().default(true),
  actions: z.array(ownProfileActionSchema).min(1),
  topicDomains: z.array(z.string()).default([]),
  maxDailyRuns: z.number().int().min(1).max(500).default(25)
});
