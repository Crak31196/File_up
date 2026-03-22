import { z } from 'zod';
export const historySchema = z.object({
    id: z.string().optional()
});
