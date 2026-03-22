import { z } from 'zod';
export const ownProfileActionSchema = z.enum(['reply', 'like', 'repost']);
export const automationRuleSchema = z.object({
    name: z.string().min(1),
    triggerType: z.string().min(1),
    conditions: z.record(z.string(), z.unknown()).default({}),
    actions: z.record(z.string(), z.unknown()).default({}),
    isEnabled: z.boolean().default(false),
    requiresApproval: z.boolean().default(true),
    ownProfileEngagement: z.object({
        enabled: z.boolean().default(false),
        actions: z.array(ownProfileActionSchema).default([]),
        maxDailyRuns: z.number().int().min(1).max(500).default(25)
    }).optional()
});
