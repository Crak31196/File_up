import { z } from 'zod';

export const scoreReplyInputSchema = z.object({
  sourceText: z.string().min(1),
  candidateReply: z.string().min(1),
  toneMode: z.string().optional(),
  objective: z.string().optional(),
  personaProfile: z.record(z.unknown()).optional(),
  recentUserMemory: z.array(z.string()).default([])
});
