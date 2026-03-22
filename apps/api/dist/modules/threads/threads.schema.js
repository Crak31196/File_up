import { z } from 'zod';
export const generateThreadSchema = z.object({
    topic: z.string().min(1),
    toneMode: z.string().optional(),
    personaId: z.string().uuid().optional(),
    maxTweets: z.number().int().min(2).max(20).default(8),
    includeImageIdeas: z.boolean().default(false)
});
