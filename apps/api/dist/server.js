import "dotenv/config";
import { createServer } from "node:http";
import { appRouter } from "./app/router";
const port = Number(process.env.PORT ?? 4000);
const server = createServer(async (request, response) => {
    // CORS headers
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (request.method === "OPTIONS") {
        response.writeHead(204);
        response.end();
        return;
    }
    try {
        const handled = await appRouter(request, response);
        if (!handled) {
            response.writeHead(404, { "Content-Type": "application/json" });
            response.end(JSON.stringify({
                error: {
                    code: "NOT_FOUND",
                    message: `Route ${request.method} ${request.url} not found`
                }
            }));
        }
    }
    catch (error) {
        response.writeHead(500, { "Content-Type": "application/json" });
        response.end(JSON.stringify({
            error: {
                code: "INTERNAL_ERROR",
                message: error instanceof Error ? error.message : "Unknown error"
            }
        }));
    }
});
server.listen(port, () => {
    const env = process.env.AI_PROVIDER ?? "mock";
    console.log(`ReplyForgeAI API running on http://localhost:${port}`);
    console.log(`AI Provider: ${env}`);
    console.log(`Health: http://localhost:${port}/health`);
});
