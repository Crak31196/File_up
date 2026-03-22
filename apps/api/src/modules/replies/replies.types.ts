import type { TweetContext, PersonaOverride } from "@replyforgeai/prompts";

export type { TweetContext, PersonaOverride };

export type GenerateReplyInput = {
  context: TweetContext;
  personaOverride?: PersonaOverride;
};

export type GeneratedReply = {
  angle: "insightful" | "witty" | "contrarian_respectful";
  text: string;
  rationale: string;
};

export type GenerateReplyResponse = {
  requestId: string;
  replies: GeneratedReply[];
  meta: {
    model: string;
    durationMs: number;
  };
};

export type ScoreReplyInput = {
  context: TweetContext;
  draftReply: string;
  personaOverride?: PersonaOverride;
};

export type ScorePayload = {
  overallScore: number;
  clarityScore: number;
  hookScore: number;
  relevanceScore: number;
  engagementScore: number;
  verdict: "weak" | "average" | "strong" | "excellent";
  rationale: string;
  suggestions: string[];
  improvedReply: string;
};

export type ScoreReplyResponse = {
  requestId: string;
  score: ScorePayload;
  meta: {
    model: string;
    durationMs: number;
  };
};

export type OptimizeReplyInput = {
  context: TweetContext;
  draftReply: string;
  personaOverride?: PersonaOverride;
};

export type OptimizedReply = {
  text: string;
  changeNote: string;
};

export type OptimizeReplyResponse = {
  requestId: string;
  optimizedReply: OptimizedReply;
  meta: {
    model: string;
    durationMs: number;
  };
};
