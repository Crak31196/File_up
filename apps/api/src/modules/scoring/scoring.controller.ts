import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from '../../shared/http/json-response';

export async function scoreContentController(_request: IncomingMessage, response: ServerResponse): Promise<void> {
  sendJson(response, 200, { module: 'scoring', action: 'score_content', readyToCode: true });
}
