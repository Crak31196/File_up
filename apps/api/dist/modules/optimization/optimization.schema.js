import { z } from 'zod';
export const optimizeContentSchema = z.object({
    sourceText: z.string().min(1),
    candidateText: z.string().min(1),
    targetScore: z.number().int().min(1).max(100).default(80)
});
