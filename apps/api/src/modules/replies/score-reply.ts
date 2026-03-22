export function scoreReply(replyText: string): { score: number; reason: string } {
  return {
    score: Math.min(100, Math.max(0, replyText.length)),
    reason: 'Starter heuristic based on reply length.'
  };
}
