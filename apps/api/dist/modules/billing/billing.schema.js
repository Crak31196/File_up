import { z } from 'zod';
export const billingSchema = z.object({
    id: z.string().optional()
});
