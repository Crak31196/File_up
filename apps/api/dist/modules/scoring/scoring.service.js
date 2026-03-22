export class ScoringService {
    async score() {
        return { mode: 'score_content', readyToCode: true };
    }
}
