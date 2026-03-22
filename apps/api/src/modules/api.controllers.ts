import type { IncomingMessage, ServerResponse } from "node:http";
import { sendJson, sendError, parseBody, parseRawBody } from "../shared/http/json-response";
import { stripe } from "@replyforgeai/stripe-client";
import { z } from "zod";

// ---------- Input validation schemas ----------
const tweetContextSchema = z.object({
  postText: z.string().min(1).max(10_000),
  authorName: z.string().max(200).optional(),
  authorHandle: z.string().max(100).optional(),
  parentPostText: z.string().max(10_000).optional(),
  threadContext: z.string().max(20_000).optional(),
});

const personaOverrideSchema = z.object({
  tone: z.enum(["professional", "casual", "bold", "witty", "contrarian"]).optional(),
  audience: z.enum(["builders", "founders", "creators", "general"]).optional(),
  stylePreferences: z.array(z.string().max(100)).max(20).optional(),
  bannedPhrases: z.array(z.string().max(200)).max(100).optional(),
  maxLength: z.number().int().min(20).max(500).optional(),
  emojiPolicy: z.enum(["allow", "avoid"]).optional(),
}).optional();

const generateInputSchema = z.object({
  context: tweetContextSchema,
  personaOverride: personaOverrideSchema,
});

const scoreInputSchema = z.object({
  context: tweetContextSchema,
  draftReply: z.string().min(1).max(2_000),
  personaOverride: personaOverrideSchema,
});

const optimizeInputSchema = z.object({
  context: tweetContextSchema,
  draftReply: z.string().min(1).max(2_000),
  personaOverride: personaOverrideSchema,
});
import { RepliesService } from "./replies/replies.service";
import { PlansService } from "./plans.service";
import { PersonasService } from "./personas.service";
import { IntegrationsService } from "./integrations.service";
import { BillingService } from "./billing.service";
import { TrendsService } from "./trends.service";
import { AnalyticsService } from "./analytics.service";
import { AutomationService } from "./automation.service";
import { ExperimentsService } from "./experiments.service";
import { AdminService } from "./admin.service";

// Initialize services
const repliesService = new RepliesService();
const plansService = new PlansService();
const personasService = new PersonasService();
const integrationsService = new IntegrationsService();
const billingService = new BillingService();
const trendsService = new TrendsService();
const analyticsService = new AnalyticsService();
const automationService = new AutomationService();
const experimentsService = new ExperimentsService();
const adminService = new AdminService();

// =============================================================================
// AUTH ENDPOINTS (Clerk-handled, but expose /auth/me)
// =============================================================================

export async function authMeController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    // User extracted from Clerk middleware
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const user = await plansService.getUserWithSubscription(userId);
    sendJson(response, 200, user);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// PLANS & BILLING
// =============================================================================

export async function getPlansController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const plans = await plansService.getAllPlans();
    sendJson(response, 200, plans);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function getSubscriptionController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const subscription = await plansService.getSubscription(userId);
    sendJson(response, 200, subscription);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function billingCheckoutController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const { priceId } = body as { priceId: string };

    if (!priceId) {
      sendError(response, 400, "INVALID_INPUT", "priceId required");
      return;
    }

    const session = await billingService.createCheckoutSession(userId, priceId);
    sendJson(response, 200, { url: session.url });
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function billingCancelController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const { subscriptionId } = body as { subscriptionId: string };

    if (!subscriptionId) {
      sendError(response, 400, "INVALID_INPUT", "subscriptionId required");
      return;
    }

    // Verify the subscription belongs to this user before cancelling
    const userSub = await plansService.getSubscription(userId);
    if (userSub.subscriptionId !== subscriptionId) {
      sendError(response, 403, "FORBIDDEN", "Subscription does not belong to this user");
      return;
    }

    await billingService.cancelSubscription(subscriptionId);
    sendJson(response, 200, { success: true });
  } catch (error) {
    console.error("Billing cancel error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "Failed to cancel subscription");
  }
}

export async function billingWebhookController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const signature = request.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!signature || Array.isArray(signature)) {
      sendError(response, 400, "WEBHOOK_ERROR", "Missing stripe-signature header");
      return;
    }

    if (!webhookSecret) {
      sendError(response, 500, "CONFIG_ERROR", "STRIPE_WEBHOOK_SECRET is not configured");
      return;
    }

    const rawBody = await parseRawBody(request);
    const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);

    await billingService.handleStripeWebhook(event);
    sendJson(response, 200, { received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    sendError(response, 400, "WEBHOOK_ERROR", "Webhook verification failed");
  }
}

// =============================================================================
// PERSONAS
// =============================================================================

export async function getPersonasController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const personas = await personasService.listPersonas(userId);
    sendJson(response, 200, personas);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function createPersonaController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const persona = await personasService.createPersona(userId, body);
    sendJson(response, 201, persona);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function getPersonaController(
  request: IncomingMessage,
  response: ServerResponse,
  personaId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const persona = await personasService.getPersona(userId, personaId);
    if (!persona) {
      sendError(response, 404, "NOT_FOUND", "Persona not found");
      return;
    }

    sendJson(response, 200, persona);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function updatePersonaController(
  request: IncomingMessage,
  response: ServerResponse,
  personaId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const persona = await personasService.updatePersona(userId, personaId, body);
    sendJson(response, 200, persona);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function deletePersonaController(
  request: IncomingMessage,
  response: ServerResponse,
  personaId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    await personasService.deletePersona(userId, personaId);
    sendJson(response, 204, null);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// X INTEGRATIONS
// =============================================================================

export async function integrationXConnectController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const authUrl = await integrationsService.getXAuthUrl(userId);
    sendJson(response, 200, { authUrl });
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function integrationXCallbackController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const url = new URL(request.url || "", "http://localhost");
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    if (!code || !state) {
      sendError(response, 400, "INVALID_REQUEST", "Missing code or state");
      return;
    }

    const result = await integrationsService.handleXCallback(state, code);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function integrationXAccountsController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const accounts = await integrationsService.getConnectedAccounts(userId);
    sendJson(response, 200, accounts);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function integrationsPermissionsController(
  request: IncomingMessage,
  response: ServerResponse,
  accountId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const updated = await integrationsService.updatePermissions(userId, accountId, body);
    sendJson(response, 200, updated);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function integrationsRevokeController(
  request: IncomingMessage,
  response: ServerResponse,
  accountId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    await integrationsService.revokeAccount(userId, accountId);
    sendJson(response, 204, null);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// CONTENT GENERATION
// =============================================================================

export async function generateReplyController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const parsed = generateInputSchema.safeParse(body);
    if (!parsed.success) {
      sendError(response, 400, "INVALID_INPUT", "Invalid request body");
      return;
    }
    const result = await repliesService.generate(userId, parsed.data);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function generateTweetController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.generateTweet(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function generateQuoteController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.generateQuote(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function generateThreadController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.generateThread(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function grammarCorrectController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.grammarCorrect(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function factcheckController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.factcheck(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

// =============================================================================
// SCORING & OPTIMIZATION
// =============================================================================

export async function scoreReplyController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const parsed = scoreInputSchema.safeParse(body);
    if (!parsed.success) {
      sendError(response, 400, "INVALID_INPUT", "Invalid request body");
      return;
    }
    const result = await repliesService.score(userId, parsed.data);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function scoreTweetController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.scoreTweet(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function scoreThreadController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.scoreThread(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function optimizeReplyController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const parsed = optimizeInputSchema.safeParse(body);
    if (!parsed.success) {
      sendError(response, 400, "INVALID_INPUT", "Invalid request body");
      return;
    }
    const result = await repliesService.optimize(userId, parsed.data);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function optimizeTweetController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.optimizeTweet(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function optimizeThreadController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.optimizeThread(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function optimizeLoopController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await repliesService.optimizeLoop(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

// =============================================================================
// TRENDS & ANALYTICS
// =============================================================================

export async function getTrendsController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const trends = await trendsService.getTrends();
    sendJson(response, 200, trends);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function getTrendOpportunitiesController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const opportunities = await trendsService.getTrendOpportunities(userId);
    sendJson(response, 200, opportunities);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function generateFromTrendController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const result = await trendsService.generateFromTrend(userId, body);
    sendJson(response, 200, result);
  } catch (error) {
    console.error("AI provider error:", error);
    sendError(response, 500, "AI_PROVIDER_ERROR", "Content generation failed");
  }
}

export async function analyticsDashboardController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const dashboard = await analyticsService.getDashboard(userId);
    sendJson(response, 200, dashboard);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function analyticsPerformanceController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const perf = await analyticsService.getPerformance(userId);
    sendJson(response, 200, perf);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function analyticsLearningController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const learning = await analyticsService.getLearning(userId);
    sendJson(response, 200, learning);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function analyticsBestTimesController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const times = await analyticsService.getBestTimes(userId);
    sendJson(response, 200, times);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function analyticsTopContentController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const top = await analyticsService.getTopContent(userId);
    sendJson(response, 200, top);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// AUTOMATION
// =============================================================================

export async function automationRulesListController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const rules = await automationService.listRules(userId);
    sendJson(response, 200, rules);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function automationRulesCreateController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const rule = await automationService.createRule(userId, body);
    sendJson(response, 201, rule);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function automationRulesGetController(
  request: IncomingMessage,
  response: ServerResponse,
  ruleId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const rule = await automationService.getRule(userId, ruleId);
    if (!rule) {
      sendError(response, 404, "NOT_FOUND", "Rule not found");
      return;
    }

    sendJson(response, 200, rule);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function automationRulesUpdateController(
  request: IncomingMessage,
  response: ServerResponse,
  ruleId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const rule = await automationService.updateRule(userId, ruleId, body);
    sendJson(response, 200, rule);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function automationRulesDeleteController(
  request: IncomingMessage,
  response: ServerResponse,
  ruleId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    await automationService.deleteRule(userId, ruleId);
    sendJson(response, 204, null);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function automationRulesToggleController(
  request: IncomingMessage,
  response: ServerResponse,
  ruleId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const rule = await automationService.toggleRule(userId, ruleId);
    sendJson(response, 200, rule);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function automationRunsController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const runs = await automationService.listRuns(userId);
    sendJson(response, 200, runs);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// EXPERIMENTS
// =============================================================================

export async function experimentsCreateController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const experiment = await experimentsService.createExperiment(userId, body);
    sendJson(response, 201, experiment);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function experimentsListController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const experiments = await experimentsService.listExperiments(userId);
    sendJson(response, 200, experiments);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function experimentsGetController(
  request: IncomingMessage,
  response: ServerResponse,
  experimentId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const experiment = await experimentsService.getExperiment(userId, experimentId);
    if (!experiment) {
      sendError(response, 404, "NOT_FOUND", "Experiment not found");
      return;
    }

    sendJson(response, 200, experiment);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function experimentsAddVariantController(
  request: IncomingMessage,
  response: ServerResponse,
  experimentId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const variant = await experimentsService.addVariant(userId, experimentId, body);
    sendJson(response, 201, variant);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function experimentsStartController(
  request: IncomingMessage,
  response: ServerResponse,
  experimentId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const experiment = await experimentsService.startExperiment(userId, experimentId);
    sendJson(response, 200, experiment);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function experimentsStopController(
  request: IncomingMessage,
  response: ServerResponse,
  experimentId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const experiment = await experimentsService.stopExperiment(userId, experimentId);
    sendJson(response, 200, experiment);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function experimentsResultsController(
  request: IncomingMessage,
  response: ServerResponse,
  experimentId: string
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const results = await experimentsService.getResults(userId, experimentId);
    sendJson(response, 200, results);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// MEMORY & LEARNING
// =============================================================================

export async function memoryGetController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const memory = await analyticsService.getMemory(userId);
    sendJson(response, 200, memory);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function memorySummarizeController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const body = await parseBody(request);
    const summary = await analyticsService.summarizeMemory(userId, body);
    sendJson(response, 200, summary);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function memoryLearningProfileController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const profile = await analyticsService.getLearningProfile(userId);
    sendJson(response, 200, profile);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

// =============================================================================
// ADMIN
// =============================================================================

export async function adminUsageController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    // Check if user is admin
    const isAdmin = await adminService.isAdmin(userId);
    if (!isAdmin) {
      sendError(response, 403, "FORBIDDEN", "Admin access required");
      return;
    }

    const usage = await adminService.getUsageStats();
    sendJson(response, 200, usage);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function adminSafetyEventsController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const isAdmin = await adminService.isAdmin(userId);
    if (!isAdmin) {
      sendError(response, 403, "FORBIDDEN", "Admin access required");
      return;
    }

    const events = await adminService.getSafetyEvents();
    sendJson(response, 200, events);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function adminAuditController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const isAdmin = await adminService.isAdmin(userId);
    if (!isAdmin) {
      sendError(response, 403, "FORBIDDEN", "Admin access required");
      return;
    }

    const audit = await adminService.getAuditLog();
    sendJson(response, 200, audit);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}

export async function adminChangelogController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const userId = (request as any).userId;
    if (!userId) {
      sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
      return;
    }

    const isAdmin = await adminService.isAdmin(userId);
    if (!isAdmin) {
      sendError(response, 403, "FORBIDDEN", "Admin access required");
      return;
    }

    const changelog = await adminService.getChangelog();
    sendJson(response, 200, changelog);
  } catch (error) {
    console.error("Server error:", error);
    sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
  }
}
