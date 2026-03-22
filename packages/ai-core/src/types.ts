import type { z } from "zod";

export interface AIProviderConfig {
  apiKey: string;
  model: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIResponse<T = unknown> {
  text: string;
  parsed?: T;
  tokens?: {
    input: number;
    output: number;
  };
  durationMs: number;
}

export interface AIProvider {
  generateText(messages: AIMessage[]): Promise<AIResponse<string>>;
  generateStructured<T>(
    messages: AIMessage[],
    schema: z.ZodSchema<T>
  ): Promise<AIResponse<T>>;
}

export type AIProviderType = "openai" | "mock";
