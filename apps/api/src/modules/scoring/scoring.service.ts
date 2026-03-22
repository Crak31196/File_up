export class ScoringService {
  async score(): Promise<{ mode: string; readyToCode: boolean }> {
    return { mode: 'score_content', readyToCode: true };
  }
}
