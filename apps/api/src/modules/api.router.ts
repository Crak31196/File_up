import type { IncomingMessage, ServerResponse } from "node:http";
import * as controllers from "./api.controllers";
import { checkRateLimit } from "../shared/middleware/rate-limit";

// Type for route handler
type RouteHandler = (
  request: IncomingMessage,
  response: ServerResponse,
  ...params: string[]
) => Promise<void>;

// Route definition
interface Route {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string | RegExp;
  handler: RouteHandler;
}

function resolveUserIdFromHeaders(request: IncomingMessage): string | null {
  const explicitUserId = request.headers["x-user-id"];
  if (typeof explicitUserId === "string" && explicitUserId.trim()) {
    return explicitUserId.trim();
  }

  const authHeader = request.headers.authorization;
  if (!authHeader || Array.isArray(authHeader)) return null;

  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  // For now, treat bearer payload as an opaque user identifier placeholder.
  // This keeps routing testable and can be swapped for Clerk token verification.
  return token;
}

// Check if user is authenticated (middleware would set this)
function requireAuth(request: IncomingMessage, response: ServerResponse): boolean {
  const userId = (request as any).userId ?? resolveUserIdFromHeaders(request);
  if (userId) {
    (request as any).userId = userId;
  }

  if (!userId) {
    response.writeHead(401, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: { code: "UNAUTHORIZED", message: "No authenticated user" } }));
    return false;
  }
  return true;
}

// All routes for the API
const routes: Route[] = [
  // Health check
  {
    method: "GET",
    path: "/health",
    handler: async (req, res) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        ok: true,
        service: "replyforgeai-api",
        version: "0.2.0",
        timestamp: new Date().toISOString()
      }));
    }
  },

  // =========================================================================
  // AUTH ENDPOINTS
  // =========================================================================
  { method: "GET", path: "/api/v1/auth/me", handler: controllers.authMeController },

  // =========================================================================
  // PLANS & BILLING
  // =========================================================================
  { method: "GET", path: "/api/v1/plans", handler: controllers.getPlansController },
  { method: "GET", path: "/api/v1/subscription", handler: controllers.getSubscriptionController },
  { method: "POST", path: "/api/v1/billing/checkout", handler: controllers.billingCheckoutController },
  { method: "POST", path: "/api/v1/billing/cancel", handler: controllers.billingCancelController },
  { method: "POST", path: "/api/v1/billing/webhook", handler: controllers.billingWebhookController },

  // =========================================================================
  // PERSONAS
  // =========================================================================
  { method: "GET", path: "/api/v1/personas", handler: controllers.getPersonasController },
  { method: "POST", path: "/api/v1/personas", handler: controllers.createPersonaController },
  {
    method: "GET",
    path: /^\/api\/v1\/personas\/([^/]+)$/,
    handler: (req, res, personaId) => controllers.getPersonaController(req, res, personaId)
  },
  {
    method: "PATCH",
    path: /^\/api\/v1\/personas\/([^/]+)$/,
    handler: (req, res, personaId) => controllers.updatePersonaController(req, res, personaId)
  },
  {
    method: "DELETE",
    path: /^\/api\/v1\/personas\/([^/]+)$/,
    handler: (req, res, personaId) => controllers.deletePersonaController(req, res, personaId)
  },

  // =========================================================================
  // X INTEGRATIONS
  // =========================================================================
  { method: "GET", path: "/api/v1/integrations/x/connect", handler: controllers.integrationXConnectController },
  { method: "GET", path: "/api/v1/integrations/x/callback", handler: controllers.integrationXCallbackController },
  { method: "GET", path: "/api/v1/integrations/x/accounts", handler: controllers.integrationXAccountsController },
  {
    method: "PATCH",
    path: /^\/api\/v1\/integrations\/x\/permissions\/([^/]+)$/,
    handler: (req, res, accountId) => controllers.integrationsPermissionsController(req, res, accountId)
  },
  {
    method: "POST",
    path: /^\/api\/v1\/integrations\/x\/revoke\/([^/]+)$/,
    handler: (req, res, accountId) => controllers.integrationsRevokeController(req, res, accountId)
  },

  // =========================================================================
  // CONTENT GENERATION
  // =========================================================================
  { method: "POST", path: "/api/v1/content/reply/generate", handler: controllers.generateReplyController },
  { method: "POST", path: "/api/v1/content/tweet/generate", handler: controllers.generateTweetController },
  { method: "POST", path: "/api/v1/content/quote/generate", handler: controllers.generateQuoteController },
  { method: "POST", path: "/api/v1/content/thread/generate", handler: controllers.generateThreadController },
  { method: "POST", path: "/api/v1/content/grammar/correct", handler: controllers.grammarCorrectController },
  { method: "POST", path: "/api/v1/content/factcheck", handler: controllers.factcheckController },

  // =========================================================================
  // SCORING & OPTIMIZATION
  // =========================================================================
  { method: "POST", path: "/api/v1/scoring/reply", handler: controllers.scoreReplyController },
  { method: "POST", path: "/api/v1/scoring/tweet", handler: controllers.scoreTweetController },
  { method: "POST", path: "/api/v1/scoring/thread", handler: controllers.scoreThreadController },
  { method: "POST", path: "/api/v1/optimization/reply", handler: controllers.optimizeReplyController },
  { method: "POST", path: "/api/v1/optimization/tweet", handler: controllers.optimizeTweetController },
  { method: "POST", path: "/api/v1/optimization/thread", handler: controllers.optimizeThreadController },
  { method: "POST", path: "/api/v1/optimization/loop", handler: controllers.optimizeLoopController },

  // =========================================================================
  // TRENDS & ANALYTICS
  // =========================================================================
  { method: "GET", path: "/api/v1/trends", handler: controllers.getTrendsController },
  { method: "GET", path: "/api/v1/trends/opportunities", handler: controllers.getTrendOpportunitiesController },
  { method: "POST", path: "/api/v1/trends/generate-from-trend", handler: controllers.generateFromTrendController },
  { method: "GET", path: "/api/v1/analytics/dashboard", handler: controllers.analyticsDashboardController },
  { method: "GET", path: "/api/v1/analytics/performance", handler: controllers.analyticsPerformanceController },
  { method: "GET", path: "/api/v1/analytics/learning", handler: controllers.analyticsLearningController },
  { method: "GET", path: "/api/v1/analytics/best-times", handler: controllers.analyticsBestTimesController },
  { method: "GET", path: "/api/v1/analytics/top-content", handler: controllers.analyticsTopContentController },

  // =========================================================================
  // AUTOMATION
  // =========================================================================
  { method: "GET", path: "/api/v1/automation/rules", handler: controllers.automationRulesListController },
  { method: "POST", path: "/api/v1/automation/rules", handler: controllers.automationRulesCreateController },
  {
    method: "GET",
    path: /^\/api\/v1\/automation\/rules\/([^/]+)$/,
    handler: (req, res, ruleId) => controllers.automationRulesGetController(req, res, ruleId)
  },
  {
    method: "PATCH",
    path: /^\/api\/v1\/automation\/rules\/([^/]+)$/,
    handler: (req, res, ruleId) => controllers.automationRulesUpdateController(req, res, ruleId)
  },
  {
    method: "DELETE",
    path: /^\/api\/v1\/automation\/rules\/([^/]+)$/,
    handler: (req, res, ruleId) => controllers.automationRulesDeleteController(req, res, ruleId)
  },
  {
    method: "POST",
    path: /^\/api\/v1\/automation\/rules\/([^/]+)\/toggle$/,
    handler: (req, res, ruleId) => controllers.automationRulesToggleController(req, res, ruleId)
  },
  { method: "GET", path: "/api/v1/automation/runs", handler: controllers.automationRunsController },

  // =========================================================================
  // EXPERIMENTS
  // =========================================================================
  { method: "POST", path: "/api/v1/experiments", handler: controllers.experimentsCreateController },
  { method: "GET", path: "/api/v1/experiments", handler: controllers.experimentsListController },
  {
    method: "GET",
    path: /^\/api\/v1\/experiments\/([^/]+)$/,
    handler: (req, res, experimentId) => controllers.experimentsGetController(req, res, experimentId)
  },
  {
    method: "POST",
    path: /^\/api\/v1\/experiments\/([^/]+)\/variants$/,
    handler: (req, res, experimentId) => controllers.experimentsAddVariantController(req, res, experimentId)
  },
  {
    method: "POST",
    path: /^\/api\/v1\/experiments\/([^/]+)\/start$/,
    handler: (req, res, experimentId) => controllers.experimentsStartController(req, res, experimentId)
  },
  {
    method: "POST",
    path: /^\/api\/v1\/experiments\/([^/]+)\/stop$/,
    handler: (req, res, experimentId) => controllers.experimentsStopController(req, res, experimentId)
  },
  {
    method: "GET",
    path: /^\/api\/v1\/experiments\/([^/]+)\/results$/,
    handler: (req, res, experimentId) => controllers.experimentsResultsController(req, res, experimentId)
  },

  // =========================================================================
  // MEMORY & LEARNING
  // =========================================================================
  { method: "GET", path: "/api/v1/memory", handler: controllers.memoryGetController },
  { method: "POST", path: "/api/v1/memory/summarize", handler: controllers.memorySummarizeController },
  { method: "GET", path: "/api/v1/memory/learning-profile", handler: controllers.memoryLearningProfileController },

  // =========================================================================
  // ADMIN
  // =========================================================================
  { method: "GET", path: "/api/v1/admin/usage", handler: controllers.adminUsageController },
  { method: "GET", path: "/api/v1/admin/safety-events", handler: controllers.adminSafetyEventsController },
  { method: "GET", path: "/api/v1/admin/audit", handler: controllers.adminAuditController },
  { method: "GET", path: "/api/v1/admin/changelog", handler: controllers.adminChangelogController },
];

export function matchRoute(
  method: string,
  pathname: string
): { handler: RouteHandler; params: string[] } | null {
  for (const route of routes) {
    if (route.method !== method) continue;

    if (typeof route.path === "string") {
      if (route.path === pathname) {
        return { handler: route.handler, params: [] };
      }
    } else if (route.path instanceof RegExp) {
      const match = pathname.match(route.path);
      if (match) {
        const params = match.slice(1);
        return { handler: route.handler, params };
      }
    }
  }

  return null;
}

export async function router(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  const url = new URL(request.url || "", "http://localhost");
  const pathname = url.pathname;
  const method = request.method || "GET";

  // Public endpoints that do not require auth
  const isPublicEndpoint =
    (pathname === "/health" && method === "GET") ||
    (pathname === "/api/v1/plans" && method === "GET") ||
    (pathname === "/api/v1/billing/webhook" && method === "POST");

  if (isPublicEndpoint) {
    // Rate-limit webhook endpoint by IP to prevent abuse
    if (pathname === "/api/v1/billing/webhook") {
      const forwarded = request.headers["x-forwarded-for"];
      const ip = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : request.socket.remoteAddress || "unknown";
      (request as any).userId = `ip:${ip}`;
      if (!checkRateLimit(request, response, { max: 100, windowMs: 60_000, keyPrefix: "webhook" })) {
        return;
      }
    }
    const match = matchRoute(method, pathname);
    if (match) {
      await match.handler(request, response, ...match.params);
      return;
    }
  }

  // All other routes require authentication
  if (!requireAuth(request, response)) {
    return;
  }

  // Rate-limit authenticated requests
  // AI generation endpoints get a tighter limit (20/min), others 60/min
  const isAiEndpoint = pathname.startsWith("/api/v1/content/") ||
    pathname.startsWith("/api/v1/scoring/") ||
    pathname.startsWith("/api/v1/optimization/");
  if (!checkRateLimit(request, response, {
    max: isAiEndpoint ? 20 : 60,
    windowMs: 60_000,
    keyPrefix: isAiEndpoint ? "ai" : "api",
  })) {
    return;
  }

  const match = matchRoute(method, pathname);
  if (match) {
    await match.handler(request, response, ...match.params);
    return;
  }

  // Not found
  response.writeHead(404, { "Content-Type": "application/json" });
  response.end(JSON.stringify({
    error: {
      code: "NOT_FOUND",
      message: "Route not found"
    }
  }));
}
