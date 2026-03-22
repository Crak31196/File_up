import { z } from 'zod';
export const entitlementsSchema = z.object({
    id: z.string().optional()
});
