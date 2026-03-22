import { z } from 'zod';
export const memelibrarySchema = z.object({
    id: z.string().optional()
});
