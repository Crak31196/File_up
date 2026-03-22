import { sendJson } from '../../shared/http/json-response';
export async function listTrendsController(_request, response) {
    sendJson(response, 200, { module: 'trend-radar', action: 'list', readyToCode: true });
}
