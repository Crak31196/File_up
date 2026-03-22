import { z } from 'zod';
export const generateFromTrendSchema = z.object({
    trendId: z.string().min(1),
    suggestedFormat: z.enum(['reply', 'tweet', 'thread', 'quote_tweet'])
});
