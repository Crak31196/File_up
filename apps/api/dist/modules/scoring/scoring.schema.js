import { z } from 'zod';
export const scoreContentSchema = z.object({
    sourceText: z.string().min(1),
    candidateText: z.string().min(1),
    toneMode: z.string().optional()
});
