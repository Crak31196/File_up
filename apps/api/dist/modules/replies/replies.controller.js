import { sendJson, sendError, parseBody } from "../../shared/http/json-response";
import { RepliesService } from "./replies.service";
const repliesService = new RepliesService();
export async function generateReplyController(request, response) {
    try {
        const body = await parseBody(request);
        const input = body;
        if (!input.context?.postText) {
            sendError(response, 400, "INVALID_INPUT", "context.postText is required");
            return;
        }
        const result = await repliesService.generate(input);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function scoreReplyController(request, response) {
    try {
        const body = await parseBody(request);
        const input = body;
        if (!input.context?.postText || !input.draftReply) {
            sendError(response, 400, "INVALID_INPUT", "context and draftReply required");
            return;
        }
        const result = await repliesService.score(input);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
export async function optimizeReplyController(request, response) {
    try {
        const body = await parseBody(request);
        const input = body;
        if (!input.context?.postText || !input.draftReply) {
            sendError(response, 400, "INVALID_INPUT", "context and draftReply required");
            return;
        }
        const result = await repliesService.optimize(input);
        sendJson(response, 200, result);
    }
    catch (error) {
        sendError(response, 500, "AI_PROVIDER_ERROR", error instanceof Error ? error.message : "Unknown error");
    }
}
