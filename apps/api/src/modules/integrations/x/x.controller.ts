import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJson } from '../../../shared/http/json-response';

export async function listXAccountsController(_request: IncomingMessage, response: ServerResponse): Promise<void> {
  sendJson(response, 200, { module: 'integrations/x', action: 'list_accounts', readyToCode: true });
}
