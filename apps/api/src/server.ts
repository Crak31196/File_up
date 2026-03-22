import "dotenv/config";
import { createServer } from "node:http";
import { appRouter } from "./app/router";

const port = Number(process.env.PORT ?? 4000);

const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:3020").split(",").map(o => o.trim());

function getCorsOrigin(requestOrigin: string | undefined): string | null {
  if (!requestOrigin) return null;
  if (ALLOWED_ORIGINS.includes(requestOrigin)) return requestOrigin;
  return null;
}

const server = createServer(async (request, response) => {
  // Security headers
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("X-XSS-Protection", "0");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // CORS headers — restrict to allowed origins
  const origin = Array.isArray(request.headers.origin) ? request.headers.origin[0] : request.headers.origin;
  const allowedOrigin = getCorsOrigin(origin);
  if (allowedOrigin) {
    response.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-user-id");

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  try {
    const handled = await appRouter(request, response);
    if (!handled) {
      response.writeHead(404, { "Content-Type": "application/json" });
      response.end(
        JSON.stringify({
          error: {
            code: "NOT_FOUND",
            message: "Route not found"
          }
        })
      );
    }
  } catch (error) {
    console.error("Unhandled server error:", error);
    response.writeHead(500, { "Content-Type": "application/json" });
    response.end(
      JSON.stringify({
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred"
        }
      })
    );
  }
});

server.listen(port, () => {
  const env = process.env.AI_PROVIDER ?? "mock";
  console.log(`ReplyForgeAI API running on http://localhost:${port}`);
  console.log(`AI Provider: ${env}`);
  console.log(`Health: http://localhost:${port}/health`);
});

