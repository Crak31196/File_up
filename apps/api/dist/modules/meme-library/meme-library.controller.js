import { sendJson } from '../../shared/http/json-response';
export async function memelibraryController(_request, response) {
    sendJson(response, 200, { module: 'meme-library', ok: true });
}
