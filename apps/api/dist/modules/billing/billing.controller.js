import { sendJson } from '../../shared/http/json-response';
export async function billingController(_request, response) {
    sendJson(response, 200, { module: 'billing', ok: true });
}
