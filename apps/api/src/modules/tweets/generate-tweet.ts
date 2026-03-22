import type { GenerateTweetInput } from './tweets.types';

export async function generateTweet(input: GenerateTweetInput) {
  const topic = input.topic || "your niche";
  return {
    tweet: `Hot take on ${topic}: consistency compounds faster than hacks. Small daily shipping beats occasional perfection.`,
    hooks: ["Hot take", "Counter-intuitive insight", "Simple framework"],
    includeHashtags: input.includeHashtags ?? true
  };
}
