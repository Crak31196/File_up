import { sendJson } from '../../shared/http/json-response';
export async function entitlementsController(_request, response) {
    sendJson(response, 200, { module: 'entitlements', ok: true });
}
