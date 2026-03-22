import { sendJson } from '../../shared/http/json-response';
export async function analyticsDashboardController(_request, response) {
    sendJson(response, 200, { module: 'analytics', action: 'dashboard', readyToCode: true });
}
