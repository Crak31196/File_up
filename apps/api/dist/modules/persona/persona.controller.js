import { sendJson } from '../../shared/http/json-response';
export async function listPersonasController(_request, response) {
    sendJson(response, 200, { module: 'persona', action: 'list', readyToCode: true });
}
