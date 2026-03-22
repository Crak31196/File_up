import { sendJson } from '../../../shared/http/json-response';
export async function listXAccountsController(_request, response) {
    sendJson(response, 200, { module: 'integrations/x', action: 'list_accounts', readyToCode: true });
}
