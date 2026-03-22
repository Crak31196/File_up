/**
 * Reply Selector — analogous to X's TopKScoreSelector
 *
 * Sorts candidates by finalScore descending and selects top K.
 */
import type { ReplySelector, ReplyCandidate, ScoringContext } from "./types";

export class TopKSelector implements ReplySelector {
  name = "TopKSelector";

  constructor(private k = 3) {}

  select(_ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[] {
    return [...candidates]
      .sort((a, b) => (b.finalScore ?? 0) - (a.finalScore ?? 0))
      .slice(0, this.k);
  }
}
