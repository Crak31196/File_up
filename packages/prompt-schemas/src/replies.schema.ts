import { z } from "zod";

export const generateReplyResponseSchema = z.object({
  replies: z
    .array(
      z.object({
        angle: z.enum(["insightful", "witty", "contrarian_respectful"]),
        text: z.string().min(1).max(1000),
        rationale: z.string().min(1).max(1000)
      })
    )
    .length(3)
});

export const scoreReplyResponseSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  clarityScore: z.number().int().min(0).max(100),
  hookScore: z.number().int().min(0).max(100),
  relevanceScore: z.number().int().min(0).max(100),
  engagementScore: z.number().int().min(0).max(100),
  verdict: z.enum(["weak", "average", "strong", "excellent"]),
  rationale: z.string().min(1),
  suggestions: z.array(z.string()).length(3),
  improvedReply: z.string().min(1)
});

export const optimizeReplyResponseSchema = z.object({
  optimizedReply: z.string().min(1),
  changeNote: z.string().min(1)
});

export type GenerateReplyResponse = z.infer<typeof generateReplyResponseSchema>;
export type ScoreReplyResponse = z.infer<typeof scoreReplyResponseSchema>;
export type OptimizeReplyResponse = z.infer<typeof optimizeReplyResponseSchema>;
