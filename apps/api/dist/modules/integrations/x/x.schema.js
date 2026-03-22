import { z } from 'zod';
export const updateXPermissionsSchema = z.object({
    level: z.enum(['assisted', 'limited_automation', 'full_automation'])
});
