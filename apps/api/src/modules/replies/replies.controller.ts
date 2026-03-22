import type { IncomingMessage, ServerResponse } from "node:http";
import { sendJson, sendError, parseBody } from "../../shared/http/json-response";
import { RepliesService } from "./replies.service";
import type {
  GenerateReplyInput,
  ScoreReplyInput,
  OptimizeReplyInput
} from "./replies.types";

const repliesService = new RepliesService();

export async function generateReplyController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const body = await parseBody(request);
    const input = body as GenerateReplyInput;

    if (!input.context?.postText) {
      sendError(response, 400, "INVALID_INPUT", "context.postText is required");
      return;
    }

    const result = await repliesService.generate(input);
    sendJson(response, 200, result);
  } catch (error) {
    sendError(
      response,
      500,
      "AI_PROVIDER_ERROR",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}

export async function scoreReplyController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const body = await parseBody(request);
    const input = body as ScoreReplyInput;

    if (!input.context?.postText || !input.draftReply) {
      sendError(response, 400, "INVALID_INPUT", "context and draftReply required");
      return;
    }

    const result = await repliesService.score(input);
    sendJson(response, 200, result);
  } catch (error) {
    sendError(
      response,
      500,
      "AI_PROVIDER_ERROR",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}

export async function optimizeReplyController(
  request: IncomingMessage,
  response: ServerResponse
): Promise<void> {
  try {
    const body = await parseBody(request);
    const input = body as OptimizeReplyInput;

    if (!input.context?.postText || !input.draftReply) {
      sendError(response, 400, "INVALID_INPUT", "context and draftReply required");
      return;
    }

    const result = await repliesService.optimize(input);
    sendJson(response, 200, result);
  } catch (error) {
    sendError(
      response,
      500,
      "AI_PROVIDER_ERROR",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}
