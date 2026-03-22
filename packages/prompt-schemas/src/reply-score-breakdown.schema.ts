import { z } from 'zod';

export const replyScoreBreakdownSchema = z.object({
  finalScore: z.number().int().min(0).max(100),
  decision: z.enum(['reject', 'needs_optimization', 'good', 'excellent']),
  dimensions: z.object({
    hook: z.number().int().min(0).max(100),
    relevance: z.number().int().min(0).max(100),
    clarity: z.number().int().min(0).max(100),
    engagement: z.number().int().min(0).max(100),
    originality: z.number().int().min(0).max(100),
    toneFit: z.number().int().min(0).max(100),
    personaFit: z.number().int().min(0).max(100),
    safety: z.number().int().min(0).max(100),
    factIntegrity: z.number().int().min(0).max(100),
    actionability: z.number().int().min(0).max(100)
  }),
  risks: z.array(z.string()),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  optimizationHints: z.array(z.string())
});
