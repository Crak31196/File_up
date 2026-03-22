import type { IncomingMessage, ServerResponse } from "node:http";
import { sendJson } from "../../shared/http/json-response";

export async function healthController(
  _request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  sendJson(response, 200, {
    ok: true,
    service: "replyforgeai-api",
    version: "0.1.0",
    timestamp: new Date().toISOString()
  });
}
