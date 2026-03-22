import type { AIProvider, AIProviderConfig, AIProviderType } from "./types";
import { OpenAIProvider } from "./providers/openai";
import { MockAIProvider } from "./providers/mock";

export class AIProviderFactory {
  static create(type: AIProviderType, config?: AIProviderConfig): AIProvider {
    if (type === "openai") {
      if (!config?.apiKey) {
        throw new Error("OpenAI config with apiKey required");
      }
      return new OpenAIProvider({
        apiKey: config.apiKey,
        model: config.model || "gpt-4o",
        temperature: config.temperature,
        maxTokens: config.maxTokens
      });
    }

    if (type === "mock") {
      return new MockAIProvider();
    }

    throw new Error(`Unknown AI provider type: ${type}`);
  }
}
