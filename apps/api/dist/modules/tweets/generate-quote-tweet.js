export async function generateQuoteTweet(input) {
    return {
        quote: `Solid point. I'd add one more layer: execution quality is usually the true bottleneck, not strategy itself.`,
        sourceTweet: input.sourceTweet,
        angle: input.angle ?? "insightful"
    };
}
