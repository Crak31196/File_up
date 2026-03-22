import { sendJson } from '../../shared/http/json-response';
export async function usersController(_request, response) {
    sendJson(response, 200, { module: 'users', ok: true });
}
