import { z } from 'zod';
export const createPersonaSchema = z.object({
    name: z.string().min(1),
    description: z.string().min(1),
    voiceTraits: z.array(z.string()).default([]),
    styleRules: z.array(z.string()).default([])
});
