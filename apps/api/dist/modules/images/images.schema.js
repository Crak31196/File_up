import { z } from 'zod';
export const imagesSchema = z.object({
    id: z.string().optional()
});
