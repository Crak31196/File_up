import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from '../../shared/http/json-response';

export async function billingController(_request: IncomingMessage, response: ServerResponse): Promise<void> {
  sendJson(response, 200, { module: 'billing', ok: true });
}
