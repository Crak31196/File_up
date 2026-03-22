export async function generateThread(input: { topic: string; includeImages?: boolean }) {
  return {
    topic: input.topic,
    tweets: [
      `${input.topic} is underrated, and most people miss the first-order effect.`,
      `The second-order effect is where outcomes diverge. That's where strategy matters.`,
      `If you only do one thing this week: ship a tiny experiment and measure retention.`
    ],
    includeImages: input.includeImages ?? false
  };
}
