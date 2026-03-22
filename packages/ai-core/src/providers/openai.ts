import type { z } from "zod";
import type { AIMessage, AIProvider, AIProviderConfig, AIResponse } from "../types";

export class OpenAIProvider implements AIProvider {
  private config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    if (!config.apiKey) {
      throw new Error("OpenAI API key required");
    }
    this.config = {
      temperature: 0.7,
      maxTokens: 2000,
      ...config
    };
  }

  async generateText(messages: AIMessage[]): Promise<AIResponse<string>> {
    const startTime = Date.now();

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message ?? "Unknown error"}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
      usage: { prompt_tokens: number; completion_tokens: number };
    };

    const text = data.choices[0]?.message.content ?? "";

    return {
      text,
      tokens: {
        input: data.usage.prompt_tokens,
        output: data.usage.completion_tokens
      },
      durationMs: Date.now() - startTime
    };
  }

  async generateStructured<T>(
    messages: AIMessage[],
    schema: z.ZodSchema<T>
  ): Promise<AIResponse<T>> {
    const startTime = Date.now();

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "response",
            strict: true,
            schema: {
              type: "object",
              properties: {
                result: {
                  type: "object"
                }
              }
            }
          }
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message ?? "Unknown error"}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
      usage: { prompt_tokens: number; completion_tokens: number };
    };

    const text = data.choices[0]?.message.content ?? "{}";
    const parsed = schema.parse(JSON.parse(text));

    return {
      text,
      parsed,
      tokens: {
        input: data.usage.prompt_tokens,
        output: data.usage.completion_tokens
      },
      durationMs: Date.now() - startTime
    };
  }
}
