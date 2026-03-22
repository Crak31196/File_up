import { z } from 'zod';

export const optimizeReplyInputSchema = z.object({
  sourceText: z.string().min(1),
  candidateReply: z.string().min(1),
  targetScore: z.number().int().min(1).max(100).default(80),
  toneMode: z.string().optional(),
  personaId: z.string().uuid().optional(),
  maxRounds: z.number().int().min(1).max(3).default(2)
});
