import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from '../../shared/http/json-response';

export async function adminController(_request: IncomingMessage, response: ServerResponse): Promise<void> {
  sendJson(response, 200, { module: 'admin', ok: true });
}
