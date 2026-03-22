import { sendJson, sendError, parseBody, parseRawBody } from "../shared/http/json-response";
import { stripe } from "@replyforgeai/stripe-client";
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
export async function authMeController(request, response) {
    try {
        // User extracted from Clerk middleware
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const user = await plansService.getUserWithSubscription(userId);
        sendJson(response, 200, user);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// PLANS & BILLING
// =============================================================================
export async function getPlansController(request, response) {
    try {
        const plans = await plansService.getAllPlans();
        sendJson(response, 200, plans);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function getSubscriptionController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const subscription = await plansService.getSubscription(userId);
        sendJson(response, 200, subscription);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function billingCheckoutController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const { priceId } = body;
        if (!priceId) {
            sendError(response, 400, "INVALID_INPUT", "priceId required");
            return;
        }
        const session = await billingService.createCheckoutSession(userId, priceId);
        sendJson(response, 200, { url: session.url });
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function billingCancelController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const { subscriptionId } = body;
        if (!subscriptionId) {
            sendError(response, 400, "INVALID_INPUT", "subscriptionId required");
            return;
        }
        await billingService.cancelSubscription(subscriptionId);
        sendJson(response, 200, { success: true });
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function billingWebhookController(request, response) {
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
    }
    catch (error) {
        sendError(response, 400, "WEBHOOK_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// PERSONAS
// =============================================================================
export async function getPersonasController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const personas = await personasService.listPersonas(userId);
        sendJson(response, 200, personas);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function createPersonaController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const persona = await personasService.createPersona(userId, body);
        sendJson(response, 201, persona);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function getPersonaController(request, response, personaId) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function updatePersonaController(request, response, personaId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const persona = await personasService.updatePersona(userId, personaId, body);
        sendJson(response, 200, persona);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function deletePersonaController(request, response, personaId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        await personasService.deletePersona(userId, personaId);
        sendJson(response, 204, null);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// X INTEGRATIONS
// =============================================================================
export async function integrationXConnectController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const authUrl = await integrationsService.getXAuthUrl(userId);
        sendJson(response, 200, { authUrl });
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function integrationXCallbackController(request, response) {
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function integrationXAccountsController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const accounts = await integrationsService.getConnectedAccounts(userId);
        sendJson(response, 200, accounts);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function integrationsPermissionsController(request, response, accountId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const updated = await integrationsService.updatePermissions(userId, accountId, body);
        sendJson(response, 200, updated);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function integrationsRevokeController(request, response, accountId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        await integrationsService.revokeAccount(userId, accountId);
        sendJson(response, 204, null);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// CONTENT GENERATION
// =============================================================================
export async function generateReplyController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.generate(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function generateTweetController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.generateTweet(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function generateQuoteController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.generateQuote(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function generateThreadController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.generateThread(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function grammarCorrectController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.grammarCorrect(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function factcheckController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.factcheck(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// SCORING & OPTIMIZATION
// =============================================================================
export async function scoreReplyController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.score(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function scoreTweetController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.scoreTweet(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function scoreThreadController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.scoreThread(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function optimizeReplyController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.optimize(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function optimizeTweetController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.optimizeTweet(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function optimizeThreadController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.optimizeThread(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function optimizeLoopController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await repliesService.optimizeLoop(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// TRENDS & ANALYTICS
// =============================================================================
export async function getTrendsController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const trends = await trendsService.getTrends();
        sendJson(response, 200, trends);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function getTrendOpportunitiesController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const opportunities = await trendsService.getTrendOpportunities(userId);
        sendJson(response, 200, opportunities);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function generateFromTrendController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const result = await trendsService.generateFromTrend(userId, body);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function analyticsDashboardController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const dashboard = await analyticsService.getDashboard(userId);
        sendJson(response, 200, dashboard);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function analyticsPerformanceController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const perf = await analyticsService.getPerformance(userId);
        sendJson(response, 200, perf);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function analyticsLearningController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const learning = await analyticsService.getLearning(userId);
        sendJson(response, 200, learning);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function analyticsBestTimesController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const times = await analyticsService.getBestTimes(userId);
        sendJson(response, 200, times);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function analyticsTopContentController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const top = await analyticsService.getTopContent(userId);
        sendJson(response, 200, top);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// AUTOMATION
// =============================================================================
export async function automationRulesListController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const rules = await automationService.listRules(userId);
        sendJson(response, 200, rules);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function automationRulesCreateController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const rule = await automationService.createRule(userId, body);
        sendJson(response, 201, rule);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function automationRulesGetController(request, response, ruleId) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function automationRulesUpdateController(request, response, ruleId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const rule = await automationService.updateRule(userId, ruleId, body);
        sendJson(response, 200, rule);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function automationRulesDeleteController(request, response, ruleId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        await automationService.deleteRule(userId, ruleId);
        sendJson(response, 204, null);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function automationRulesToggleController(request, response, ruleId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const rule = await automationService.toggleRule(userId, ruleId);
        sendJson(response, 200, rule);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function automationRunsController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const runs = await automationService.listRuns(userId);
        sendJson(response, 200, runs);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// EXPERIMENTS
// =============================================================================
export async function experimentsCreateController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const experiment = await experimentsService.createExperiment(userId, body);
        sendJson(response, 201, experiment);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function experimentsListController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const experiments = await experimentsService.listExperiments(userId);
        sendJson(response, 200, experiments);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function experimentsGetController(request, response, experimentId) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function experimentsAddVariantController(request, response, experimentId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const variant = await experimentsService.addVariant(userId, experimentId, body);
        sendJson(response, 201, variant);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function experimentsStartController(request, response, experimentId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const experiment = await experimentsService.startExperiment(userId, experimentId);
        sendJson(response, 200, experiment);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function experimentsStopController(request, response, experimentId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const experiment = await experimentsService.stopExperiment(userId, experimentId);
        sendJson(response, 200, experiment);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function experimentsResultsController(request, response, experimentId) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const results = await experimentsService.getResults(userId, experimentId);
        sendJson(response, 200, results);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// MEMORY & LEARNING
// =============================================================================
export async function memoryGetController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const memory = await analyticsService.getMemory(userId);
        sendJson(response, 200, memory);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function memorySummarizeController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const body = await parseBody(request);
        const summary = await analyticsService.summarizeMemory(userId, body);
        sendJson(response, 200, summary);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function memoryLearningProfileController(request, response) {
    try {
        const userId = request.userId;
        if (!userId) {
            sendError(response, 401, "UNAUTHORIZED", "No authenticated user");
            return;
        }
        const profile = await analyticsService.getLearningProfile(userId);
        sendJson(response, 200, profile);
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
// =============================================================================
// ADMIN
// =============================================================================
export async function adminUsageController(request, response) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function adminSafetyEventsController(request, response) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function adminAuditController(request, response) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function adminChangelogController(request, response) {
    try {
        const userId = request.userId;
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
    }
    catch (error) {
        sendError(response, 500, "INTERNAL_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
