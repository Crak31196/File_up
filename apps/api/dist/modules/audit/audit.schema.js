import { z } from 'zod';
export const auditSchema = z.object({
    id: z.string().optional()
});
