import { AIProviderFactory } from "@replyforgeai/ai-core";
import { PromptBuilder } from "@replyforgeai/prompts";
import {
  generateReplyResponseSchema,
  scoreReplyResponseSchema,
  optimizeReplyResponseSchema
} from "@replyforgeai/prompt-schemas";
import {
  ReplyPipeline,
  type ReplyCandidate,
  type ScoringContext,
} from "@replyforgeai/scoring-engine";
import { generateId } from "../../shared/utils/id";
import type {
  GenerateReplyInput,
  GenerateReplyResponse,
  ScoreReplyInput,
  ScoreReplyResponse,
  OptimizeReplyInput,
  OptimizeReplyResponse
} from "./replies.types";

export class RepliesService {
  private aiProvider = AIProviderFactory.create(
    process.env.AI_PROVIDER === "openai" ? "openai" : "mock",
    process.env.AI_PROVIDER === "openai"
      ? {
          apiKey: process.env.OPENAI_API_KEY || "",
          model: process.env.AI_MODEL || "gpt-4o"
        }
      : undefined
  );

  private pipeline = new ReplyPipeline({ resultSize: 3 });

  /**
   * Generate + Score + Select — full X-algorithm-style pipeline:
   *   AI-generate → Hydrate features → Filter → Predict engagement → Weight → Diversify → Select top K
   */
  async generate(
    inputOrUserId: GenerateReplyInput | string,
    maybeInput?: GenerateReplyInput
  ): Promise<GenerateReplyResponse> {
    const input = typeof inputOrUserId === "string" ? (maybeInput as GenerateReplyInput) : inputOrUserId;
    const startTime = Date.now();
    const requestId = generateId("req");

    const messages = PromptBuilder.buildGeneratePrompt(
      input.context,
      input.personaOverride
    );

    const response = await this.aiProvider.generateStructured(
      messages,
      generateReplyResponseSchema
    );
    const parsed = response.parsed;
    if (!parsed) {
      throw new Error("AI provider returned empty payload");
    }

    // Convert AI output to pipeline candidates
    const rawCandidates: ReplyCandidate[] = parsed.replies.map(
      (reply: any, idx: number) => ({
        id: `${requestId}_${idx}`,
        text: reply.text,
        angle: reply.angle,
        rationale: reply.rationale,
        features: {} as any,
        signals: {} as any,
        weightedScore: null,
        finalScore: null,
        source: "ai" as const,
        filteredReason: null,
      })
    );

    // Build scoring context
    const ctx: ScoringContext = {
      requestId,
      userId: typeof inputOrUserId === "string" ? inputOrUserId : "anonymous",
      postText: input.context.postText,
      postAuthorHandle: input.context.authorHandle,
      threadContext: input.context.threadContext,
      tone: input.personaOverride?.tone ?? "professional",
      audience: input.personaOverride?.audience ?? "general",
      bannedPhrases: input.personaOverride?.bannedPhrases ?? [],
      maxLength: input.personaOverride?.maxLength ?? 280,
      emojiPolicy: input.personaOverride?.emojiPolicy ?? "avoid",
      recentReplyTexts: [],
    };

    // Run the full X-style pipeline
    const result = await this.pipeline.execute(ctx, rawCandidates);

    // Map selected candidates back to response format
    const rankedReplies = result.selected.map((c) => ({
      angle: c.angle,
      text: c.text,
      rationale: c.rationale,
      engagementScore: c.finalScore ?? c.weightedScore ?? 0,
      signals: c.signals,
    }));

    return {
      requestId,
      replies: rankedReplies,
      meta: {
        model: "gpt-4o",
        durationMs: Date.now() - startTime,
        pipelineMs: result.pipelineMs,
        candidatesGenerated: rawCandidates.length,
        candidatesFiltered: result.filtered.length,
        candidatesScored: result.candidates.length,
      } as any,
    };
  }

  /**
   * Score a user's draft reply through the engagement pipeline.
   * Uses the scoring engine to predict engagement signals and produce
   * a multi-dimensional quality score — like X's PhoenixScorer + WeightedScorer.
   */
  async score(
    inputOrUserId: ScoreReplyInput | string,
    maybeInput?: ScoreReplyInput
  ): Promise<ScoreReplyResponse> {
    const input = typeof inputOrUserId === "string" ? (maybeInput as ScoreReplyInput) : inputOrUserId;
    const startTime = Date.now();
    const requestId = generateId("req");

    // Build scoring context
    const ctx: ScoringContext = {
      requestId,
      userId: typeof inputOrUserId === "string" ? inputOrUserId : "anonymous",
      postText: input.context.postText,
      postAuthorHandle: input.context.authorHandle,
      threadContext: input.context.threadContext,
      tone: input.personaOverride?.tone ?? "professional",
      audience: input.personaOverride?.audience ?? "general",
      bannedPhrases: input.personaOverride?.bannedPhrases ?? [],
      maxLength: input.personaOverride?.maxLength ?? 280,
      emojiPolicy: input.personaOverride?.emojiPolicy ?? "avoid",
      recentReplyTexts: [],
    };

    // Score draft through the pipeline (skip filters, apply all scorers)
    const scored = await this.pipeline.scoreDraft(ctx, input.draftReply);

    // Also get AI-based scoring for richer suggestions
    const messages = PromptBuilder.buildScorePrompt(
      input.context,
      input.draftReply,
      input.personaOverride
    );

    const response = await this.aiProvider.generateStructured(
      messages,
      scoreReplyResponseSchema
    );
    const aiScore = response.parsed;

    // Blend pipeline engagement score with AI quality score
    const engagementScore = scored.finalScore ?? scored.weightedScore ?? 50;
    const aiOverall = aiScore?.overallScore ?? engagementScore;
    const blendedScore = Math.round(engagementScore * 0.4 + aiOverall * 0.6);

    return {
      requestId,
      score: {
        overallScore: blendedScore,
        clarityScore: Math.round((scored.signals.clarityScore ?? 0.5) * 100),
        hookScore: Math.round((scored.signals.hookScore ?? 0.5) * 100),
        relevanceScore: Math.round((scored.signals.relevanceScore ?? 0.5) * 100),
        engagementScore: Math.round(engagementScore),
        verdict: blendedScore >= 80 ? "excellent" : blendedScore >= 60 ? "strong" : blendedScore >= 40 ? "average" : "weak",
        rationale: aiScore?.rationale ?? scored.rationale,
        suggestions: aiScore?.suggestions ?? [],
        improvedReply: aiScore?.improvedReply ?? input.draftReply,
        // X-algorithm-style engagement signals
        engagementSignals: {
          predictedLike: scored.signals.likeScore,
          predictedReply: scored.signals.replyScore,
          predictedRepost: scored.signals.repostScore,
          predictedBookmark: scored.signals.bookmarkScore,
          predictedFollow: scored.signals.followAuthorScore,
          authenticityScore: scored.signals.authenticityScore,
        },
      } as any,
      meta: {
        model: "gpt-4o",
        durationMs: Date.now() - startTime,
      },
    } as ScoreReplyResponse;
  }

  async optimize(
    inputOrUserId: OptimizeReplyInput | string,
    maybeInput?: OptimizeReplyInput
  ): Promise<OptimizeReplyResponse> {
    const input = typeof inputOrUserId === "string" ? (maybeInput as OptimizeReplyInput) : inputOrUserId;
    const startTime = Date.now();
    const requestId = generateId("req");

    const messages = PromptBuilder.buildOptimizePrompt(
      input.context,
      input.draftReply,
      input.personaOverride
    );

    const response = await this.aiProvider.generateStructured(
      messages,
      optimizeReplyResponseSchema
    );
    const parsed = response.parsed;
    if (!parsed) {
      throw new Error("AI provider returned empty payload");
    }

    return {
      requestId,
      optimizedReply: {
        text: parsed.optimizedReply,
        changeNote: parsed.changeNote
      },
      meta: {
        model: "gpt-4o",
        durationMs: Date.now() - startTime
      }
    };
  }

  async generateTweet(userId: string, input: any): Promise<GenerateReplyResponse> {
    const normalized: GenerateReplyInput = {
      context: {
        postText: input?.context?.postText || input?.topic || input?.text || "",
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.context?.threadContext
      },
      personaOverride: input?.personaOverride
    };
    return this.generate(userId, normalized);
  }

  async generateQuote(userId: string, input: any): Promise<GenerateReplyResponse> {
    const normalized: GenerateReplyInput = {
      context: {
        postText: input?.originalTweet || input?.context?.postText || "",
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.angle
      },
      personaOverride: input?.personaOverride
    };
    return this.generate(userId, normalized);
  }

  async generateThread(userId: string, input: any): Promise<GenerateReplyResponse> {
    const normalized: GenerateReplyInput = {
      context: {
        postText: input?.topic || input?.context?.postText || "",
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.outline
      },
      personaOverride: input?.personaOverride
    };
    return this.generate(userId, normalized);
  }

  async grammarCorrect(userId: string, input: any): Promise<{ correctedText: string; suggestions: string[] }> {
    const text = input?.text || "";
    return {
      correctedText: text,
      suggestions: []
    };
  }

  async factcheck(userId: string, input: any): Promise<{ claims: Array<{ claim: string; verdict: string }> }> {
    const text = input?.text || "";
    return {
      claims: text
        ? [{ claim: text.slice(0, 120), verdict: "unverified" }]
        : []
    };
  }

  async scoreTweet(userId: string, input: any): Promise<ScoreReplyResponse> {
    const normalized: ScoreReplyInput = {
      context: {
        postText: input?.context?.postText || input?.text || "",
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.context?.threadContext
      },
      draftReply: input?.draftReply || input?.text || ""
    };
    return this.score(userId, normalized);
  }

  async scoreThread(userId: string, input: any): Promise<ScoreReplyResponse> {
    const normalized: ScoreReplyInput = {
      context: {
        postText: input?.context?.postText || (Array.isArray(input?.tweets) ? input.tweets.join("\n") : ""),
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.context?.threadContext
      },
      draftReply: Array.isArray(input?.tweets) ? input.tweets.join("\n") : (input?.draftReply || "")
    };
    return this.score(userId, normalized);
  }

  async optimizeTweet(userId: string, input: any): Promise<OptimizeReplyResponse> {
    const normalized: OptimizeReplyInput = {
      context: {
        postText: input?.context?.postText || input?.text || "",
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.context?.threadContext
      },
      draftReply: input?.draftReply || input?.text || ""
    };
    return this.optimize(userId, normalized);
  }

  async optimizeThread(userId: string, input: any): Promise<OptimizeReplyResponse> {
    const normalized: OptimizeReplyInput = {
      context: {
        postText: input?.context?.postText || (Array.isArray(input?.tweets) ? input.tweets.join("\n") : ""),
        authorHandle: input?.context?.authorHandle,
        threadContext: input?.context?.threadContext
      },
      draftReply: Array.isArray(input?.tweets) ? input.tweets.join("\n") : (input?.draftReply || "")
    };
    return this.optimize(userId, normalized);
  }

  async optimizeLoop(userId: string, input: any): Promise<{ generated: GenerateReplyResponse; scored: ScoreReplyResponse; optimized: OptimizeReplyResponse }> {
    const generated = await this.generate(userId, {
      context: input?.context,
      personaOverride: input?.personaOverride
    });

    const firstReply = generated.replies[0]?.text || "";

    const scored = await this.score(userId, {
      context: input?.context,
      draftReply: firstReply,
      personaOverride: input?.personaOverride
    });

    const optimized = await this.optimize(userId, {
      context: input?.context,
      draftReply: firstReply,
      personaOverride: input?.personaOverride
    });

    return { generated, scored, optimized };
  }
}
