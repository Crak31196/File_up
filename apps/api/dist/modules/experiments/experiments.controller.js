import { sendJson } from '../../shared/http/json-response';
export async function listExperimentsController(_request, response) {
    sendJson(response, 200, { module: 'experiments', action: 'list', readyToCode: true });
}
