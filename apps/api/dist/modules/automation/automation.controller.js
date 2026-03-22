import { sendJson } from '../../shared/http/json-response';
export async function listAutomationRulesController(_request, response) {
    sendJson(response, 200, { module: 'automation', action: 'list_rules', readyToCode: true });
}
