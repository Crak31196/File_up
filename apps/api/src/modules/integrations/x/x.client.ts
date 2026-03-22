export class XClient {
  async getVisibleTweet(tweetId: string): Promise<{ id: string; text: string }> {
    return { id: tweetId, text: 'Placeholder tweet text' };
  }
}
