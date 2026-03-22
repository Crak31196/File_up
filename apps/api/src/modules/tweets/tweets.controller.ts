import type { GenerateTweetInput } from './tweets.types';
import { TweetsService } from './tweets.service';

const tweetsService = new TweetsService();

export const tweetsController = {
  generate: (input: GenerateTweetInput) => tweetsService.generate(input),
  generateQuote: (input: GenerateTweetInput & { quotedPostText?: string }) => tweetsService.generateQuote(input)
};
