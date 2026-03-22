import { TweetsService } from './tweets.service';
const tweetsService = new TweetsService();
export const tweetsController = {
    generate: (input) => tweetsService.generate(input),
    generateQuote: (input) => tweetsService.generateQuote(input)
};
