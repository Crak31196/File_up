import { sendJson } from '../../shared/http/json-response';
export async function adminController(_request, response) {
    sendJson(response, 200, { module: 'admin', ok: true });
}
