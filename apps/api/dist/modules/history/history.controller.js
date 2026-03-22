import { sendJson } from '../../shared/http/json-response';
export async function historyController(_request, response) {
    sendJson(response, 200, { module: 'history', ok: true });
}
