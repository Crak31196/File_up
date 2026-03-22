import { z } from 'zod';

const toneModeSchema = z.enum([
  'agreed',
  'disagree',
  'agree_disagree',
  'roasting',
  'savage',
  'professional',
  'casual',
  'funny',
  'angry',
  'sad',
  'happy'
]);

const utilityModeSchema = z.enum(['grammar_correction', 'factcheck']).optional();

export const generateRepliesInputSchema = z.object({
  sourceText: z.string().min(1),
  toneMode: toneModeSchema.optional(),
  utilityMode: utilityModeSchema,
  personaId: z.string().uuid().optional(),
  candidateCount: z.number().int().min(1).max(5).default(3),
  objective: z.string().optional(),
  maxLength: z.number().int().min(20).max(280).default(220)
});
