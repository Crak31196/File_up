import { sendJson } from '../../shared/http/json-response';
export async function authController(_request, response) {
    sendJson(response, 200, { module: 'auth', ok: true });
}
