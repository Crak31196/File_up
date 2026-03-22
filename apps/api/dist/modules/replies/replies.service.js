import { AIProviderFactory } from "@replyforgeai/ai-core";
import { PromptBuilder } from "@replyforgeai/prompts";
import { generateReplyResponseSchema, scoreReplyResponseSchema, optimizeReplyResponseSchema } from "@replyforgeai/prompt-schemas";
import { generateId } from "../../shared/utils/id";
export class RepliesService {
    aiProvider = AIProviderFactory.create(process.env.AI_PROVIDER === "openai" ? "openai" : "mock", process.env.AI_PROVIDER === "openai"
        ? {
            apiKey: process.env.OPENAI_API_KEY || "",
            model: process.env.AI_MODEL || "gpt-4o"
        }
        : undefined);
    async generate(inputOrUserId, maybeInput) {
        const input = typeof inputOrUserId === "string" ? maybeInput : inputOrUserId;
        const startTime = Date.now();
        const requestId = generateId("req");
        const messages = PromptBuilder.buildGeneratePrompt(input.context, input.personaOverride);
        const response = await this.aiProvider.generateStructured(messages, generateReplyResponseSchema);
        const parsed = response.parsed;
        if (!parsed) {
            throw new Error("AI provider returned empty payload");
        }
        return {
            requestId,
            replies: parsed.replies,
            meta: {
                model: "gpt-4o",
                durationMs: Date.now() - startTime
            }
        };
    }
    async score(inputOrUserId, maybeInput) {
        const input = typeof inputOrUserId === "string" ? maybeInput : inputOrUserId;
        const startTime = Date.now();
        const requestId = generateId("req");
        const messages = PromptBuilder.buildScorePrompt(input.context, input.draftReply, input.personaOverride);
        const response = await this.aiProvider.generateStructured(messages, scoreReplyResponseSchema);
        const parsed = response.parsed;
        if (!parsed) {
            throw new Error("AI provider returned empty payload");
        }
        return {
            requestId,
            score: parsed,
            meta: {
                model: "gpt-4o",
                durationMs: Date.now() - startTime
            }
        };
    }
    async optimize(inputOrUserId, maybeInput) {
        const input = typeof inputOrUserId === "string" ? maybeInput : inputOrUserId;
        const startTime = Date.now();
        const requestId = generateId("req");
        const messages = PromptBuilder.buildOptimizePrompt(input.context, input.draftReply, input.personaOverride);
        const response = await this.aiProvider.generateStructured(messages, optimizeReplyResponseSchema);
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
    async generateTweet(userId, input) {
        const normalized = {
            context: {
                postText: input?.context?.postText || input?.topic || input?.text || "",
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.context?.threadContext
            },
            personaOverride: input?.personaOverride
        };
        return this.generate(userId, normalized);
    }
    async generateQuote(userId, input) {
        const normalized = {
            context: {
                postText: input?.originalTweet || input?.context?.postText || "",
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.angle
            },
            personaOverride: input?.personaOverride
        };
        return this.generate(userId, normalized);
    }
    async generateThread(userId, input) {
        const normalized = {
            context: {
                postText: input?.topic || input?.context?.postText || "",
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.outline
            },
            personaOverride: input?.personaOverride
        };
        return this.generate(userId, normalized);
    }
    async grammarCorrect(userId, input) {
        const text = input?.text || "";
        return {
            correctedText: text,
            suggestions: []
        };
    }
    async factcheck(userId, input) {
        const text = input?.text || "";
        return {
            claims: text
                ? [{ claim: text.slice(0, 120), verdict: "unverified" }]
                : []
        };
    }
    async scoreTweet(userId, input) {
        const normalized = {
            context: {
                postText: input?.context?.postText || input?.text || "",
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.context?.threadContext
            },
            draftReply: input?.draftReply || input?.text || ""
        };
        return this.score(userId, normalized);
    }
    async scoreThread(userId, input) {
        const normalized = {
            context: {
                postText: input?.context?.postText || (Array.isArray(input?.tweets) ? input.tweets.join("\n") : ""),
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.context?.threadContext
            },
            draftReply: Array.isArray(input?.tweets) ? input.tweets.join("\n") : (input?.draftReply || "")
        };
        return this.score(userId, normalized);
    }
    async optimizeTweet(userId, input) {
        const normalized = {
            context: {
                postText: input?.context?.postText || input?.text || "",
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.context?.threadContext
            },
            draftReply: input?.draftReply || input?.text || ""
        };
        return this.optimize(userId, normalized);
    }
    async optimizeThread(userId, input) {
        const normalized = {
            context: {
                postText: input?.context?.postText || (Array.isArray(input?.tweets) ? input.tweets.join("\n") : ""),
                authorHandle: input?.context?.authorHandle,
                threadContext: input?.context?.threadContext
            },
            draftReply: Array.isArray(input?.tweets) ? input.tweets.join("\n") : (input?.draftReply || "")
        };
        return this.optimize(userId, normalized);
    }
    async optimizeLoop(userId, input) {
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
