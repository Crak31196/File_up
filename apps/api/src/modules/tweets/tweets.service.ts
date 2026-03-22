import type { GenerateTweetInput } from './tweets.types';
import { generateTweet } from './generate-tweet';

export class TweetsService {
  async generate(input: GenerateTweetInput): Promise<Record<string, unknown>> {
    const intelligence = {
      topic: input.topic,
      domain: input.domain ?? 'general',
      learnedFromHistory: input.learnFromHistory ?? true,
      historicalTweetCount: input.historicalTweets?.length ?? 0
    };

    return {
      mode: 'generate_tweet',
      readyToCode: true,
      intelligence,
      result: await generateTweet(input)
    };
  }

  async generateQuote(input: GenerateTweetInput & { quotedPostText?: string }): Promise<Record<string, unknown>> {
    return {
      mode: 'generate_quote',
      readyToCode: true,
      intelligence: {
        topic: input.topic,
        domain: input.domain ?? 'general',
        quoteAware: true
      },
      result: await generateTweet(input)
    };
  }
}
