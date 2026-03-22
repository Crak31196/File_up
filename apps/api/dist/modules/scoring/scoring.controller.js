import { sendJson } from '../../shared/http/json-response';
export async function scoreContentController(_request, response) {
    sendJson(response, 200, { module: 'scoring', action: 'score_content', readyToCode: true });
}
