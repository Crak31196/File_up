import { sendJson } from '../../shared/http/json-response';
export async function generateThreadController(_request, response) {
    sendJson(response, 200, { module: 'threads', action: 'generate_thread', readyToCode: true });
}
