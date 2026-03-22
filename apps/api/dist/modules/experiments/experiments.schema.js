import { z } from 'zod';
export const createExperimentSchema = z.object({
    name: z.string().min(1),
    contentType: z.enum(['reply', 'tweet', 'thread']),
    hypothesis: z.string().min(1)
});
