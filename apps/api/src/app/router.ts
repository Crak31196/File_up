import type { IncomingMessage, ServerResponse } from "node:http";
import { router as apiRouter } from "../modules/api.router";
import { sendJson } from "../shared/http/json-response";
import { routeCatalog } from "./route-catalog";

export async function appRouter(request: IncomingMessage, response: ServerResponse): Promise<boolean> {
  const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
  const method = request.method ?? "GET";

  // Route catalog endpoint
  if (pathname === "/api/v1/routes") {
    sendJson(response, 200, { success: true, data: routeCatalog });
    return true;
  }

  // Use the comprehensive API router
  try {
    await apiRouter(request, response);
    return true; // apiRouter always writes a response (including 404/auth errors)
  } catch (error) {
    console.error("Router error:", error);
    if (!response.headersSent) {
      response.writeHead(500, { "Content-Type": "application/json" });
    }
    response.end(JSON.stringify({
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred"
      }
    }));
    return true;
  }
}

