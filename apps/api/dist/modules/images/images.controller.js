import { sendJson } from '../../shared/http/json-response';
export async function imagesController(_request, response) {
    sendJson(response, 200, { module: 'images', ok: true });
}
