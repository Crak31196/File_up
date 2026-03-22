import { z } from 'zod';
export const summarizeMemorySchema = z.object({
    scope: z.enum(['product', 'user', 'persona', 'prompt', 'experiment', 'automation']).default('user')
});
