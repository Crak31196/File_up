export async function generateQuoteTweet(input: { sourceTweet: string; angle?: string }) {
  return {
    quote: `Solid point. I'd add one more layer: execution quality is usually the true bottleneck, not strategy itself.`,
    sourceTweet: input.sourceTweet,
    angle: input.angle ?? "insightful"
  };
}
