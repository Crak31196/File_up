import { sendJson } from '../../shared/http/json-response';
export async function usageController(_request, response) {
    sendJson(response, 200, { module: 'usage', ok: true });
}
