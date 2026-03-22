import { sendJson } from '../../shared/http/json-response';
export async function auditController(_request, response) {
    sendJson(response, 200, { module: 'audit', ok: true });
}
