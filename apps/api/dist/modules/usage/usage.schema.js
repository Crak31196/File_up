import { z } from 'zod';
export const usageSchema = z.object({
    id: z.string().optional()
});
