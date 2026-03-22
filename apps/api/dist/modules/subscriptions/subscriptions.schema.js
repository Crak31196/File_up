import { z } from 'zod';
export const subscriptionsSchema = z.object({
    id: z.string().optional()
});
