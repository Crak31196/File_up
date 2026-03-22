import { sendJson } from '../../shared/http/json-response';
export async function listMemoryController(_request, response) {
    sendJson(response, 200, { module: 'ai-memory', action: 'list', readyToCode: true });
}
