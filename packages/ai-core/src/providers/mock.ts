import type { z } from "zod";
import type { AIMessage, AIProvider, AIResponse } from "../types";

const mockReplies = {
  replies: [
    {
      angle: "insightful",
      text: "The real question isn't whether AI changes things — it's who controls how fast it does.",
      rationale: "Reframes the debate from 'if' to 'who decides', sparks engagement"
    },
    {
      angle: "witty",
      text: "AI is basically that intern who never sleeps, never complains, and somehow still needs constant supervision.",
      rationale: "Relatable analogy, light humor, broad appeal"
    },
    {
      angle: "contrarian_respectful",
      text: "Most people saying AI will replace jobs haven't spent time with AI actually doing their job.",
      rationale: "Challenges the assumption from experience, invites debate"
    }
  ]
};

const mockScore = {
  overallScore: 62,
  clarityScore: 70,
  hookScore: 40,
  relevanceScore: 80,
  engagementScore: 55,
  verdict: "average" as const,
  rationale: "Clear but lacks a strong hook. The opening is too generic.",
  suggestions: [
    "Start with a bold claim instead of a safe observation",
    "Add specificity — name a concrete example or stat",
    "Cut the first sentence, the second one is stronger"
  ],
  improvedReply: "Most people treat AI as a tool. The ones building with it treat it as a co-founder."
};

const mockOptimize = {
  optimizedReply: "AI doesn't replace effort. It exposes who was always doing the minimum.",
  changeNote: "Sharpened the opening, removed hedging, added a specific angle that provokes thought"
};

export class MockAIProvider implements AIProvider {
  async generateText(messages: AIMessage[]): Promise<AIResponse<string>> {
    const startTime = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 200));
    const userContent = messages.find((m) => m.role === "user")?.content ?? "";
    const isOptimize = userContent.includes("Task: rewrite");
    const isScore = userContent.includes("Task: score");

    let text = JSON.stringify(mockReplies);
    if (isScore) text = JSON.stringify(mockScore);
    if (isOptimize) text = JSON.stringify(mockOptimize);

    return { text, durationMs: Date.now() - startTime };
  }

  async generateStructured<T>(
    messages: AIMessage[],
    schema: z.ZodSchema<T>
  ): Promise<AIResponse<T>> {
    const startTime = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 200));

    const userContent = messages.find((m) => m.role === "user")?.content ?? "";
    const isScore = userContent.includes("Task: score");
    const isOptimize = userContent.includes("Task: rewrite");

    let rawData: unknown = mockReplies;
    if (isScore) rawData = mockScore;
    if (isOptimize) rawData = mockOptimize;

    const parsed = schema.parse(rawData);

    return {
      text: JSON.stringify(rawData),
      parsed,
      tokens: { input: 100, output: 60 },
      durationMs: Date.now() - startTime
    };
  }
}
