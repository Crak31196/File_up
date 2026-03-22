export function scoreReply(replyText) {
    return {
        score: Math.min(100, Math.max(0, replyText.length)),
        reason: 'Starter heuristic based on reply length.'
    };
}
