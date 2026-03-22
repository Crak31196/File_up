import { z } from 'zod';

export const manualReplyAssistInputSchema = z.object({
  selectedText: z.string().optional(),
  screenshotUrl: z.string().url().optional(),
  mediaUrls: z.array(z.string().url()).default([]),
  toneMode: z.string().optional(),
  candidateCount: z.number().int().min(1).max(5).default(3)
});

export const manualReplyAssistResponseSchema = z.object({
  replies: z.array(
    z.object({
      text: z.string().min(1),
      rationale: z.string().min(1)
    })
  ).min(1).max(5)
});
