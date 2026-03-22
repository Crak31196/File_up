import { sendJson } from '../../shared/http/json-response';
export async function subscriptionsController(_request, response) {
    sendJson(response, 200, { module: 'subscriptions', ok: true });
}
