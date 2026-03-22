import { sendJson } from "../../shared/http/json-response";
export async function healthController(_request, response) {
    sendJson(response, 200, {
        ok: true,
        service: "replyforgeai-api",
        version: "0.1.0",
        timestamp: new Date().toISOString()
    });
}
