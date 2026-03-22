import { z } from 'zod';
export const generateReplySchema = z.object({
    sourceText: z.string().min(1),
    toneMode: z.string().optional(),
    utilityMode: z.string().optional(),
    personaId: z.string().uuid().optional(),
    candidateCount: z.number().int().min(1).max(5).default(3)
});
export const scoreReplySchema = z.object({
    sourceText: z.string().min(1),
    candidateReply: z.string().min(1),
    toneMode: z.string().optional(),
    personaId: z.string().uuid().optional()
});
export const optimizeReplyLoopSchema = z.object({
    sourceText: z.string().min(1),
    candidateReply: z.string().min(1),
    targetScore: z.number().int().min(1).max(100).default(80),
    maxRounds: z.number().int().min(1).max(3).default(2)
});
