import { z } from 'zod';

export const generateTweetInputSchema = z.object({
  sourceText: z.string().optional(),
  toneMode: z.string().optional(),
  personaId: z.string().uuid().optional(),
  candidateCount: z.number().int().min(1).max(5).default(3),
  includeHook: z.boolean().default(true),
  includeCta: z.boolean().default(false)
});
