/**
 * Reply Scorers — analogous to X's home-mixer/scorers
 *
 * Architecture from X's algorithm:
 *   PhoenixScorer          → EngagementPredictor (predict engagement probabilities)
 *   WeightedScorer         → WeightedEngagementScorer (combine predictions with weights)
 *   AuthorDiversityScorer  → AngleDiversityScorer (penalize repeated angles)
 *   OONScorer              → SourceBoostScorer (boost/attenuate by source type)
 *
 * Scorers run sequentially. Each populates specific fields on the candidate
 * without dropping candidates (use filters for removal).
 */
import type {
  ReplyScorer,
  ReplyCandidate,
  ScoringContext,
  EngagementSignals,
  ScoringWeights,
} from "./types";

// ---------------------------------------------------------------------------
// Default weights — analogous to X's params module
// These weights determine how much each predicted engagement contributes
// to the final score. Negative signals subtract from the score.
// ---------------------------------------------------------------------------
export const DEFAULT_WEIGHTS: ScoringWeights = {
  // Positive engagement (sum ≈ 1.0 for positive side)
  like: 0.15,
  reply: 0.20,        // Replies are the core product
  repost: 0.12,
  quote: 0.10,
  bookmark: 0.08,
  click: 0.05,
  profileClick: 0.05,
  dwell: 0.03,
  followAuthor: 0.08,
  copy: 0.06,

  // Negative signals (negative weights, like X's NOT_INTERESTED_WEIGHT etc.)
  notInterested: -0.10,
  blockAuthor: -0.30,
  muteAuthor: -0.20,
  report: -0.40,

  // Quality dimensions
  clarity: 0.25,
  hook: 0.20,
  relevance: 0.30,
  authenticity: 0.15,
};

// ---------------------------------------------------------------------------
// EngagementPredictor — analogous to X's PhoenixScorer
// Predicts engagement probabilities based on text features + context.
// In production this would call an ML model; here we use heuristic signals.
// ---------------------------------------------------------------------------
export class EngagementPredictor implements ReplyScorer {
  name = "EngagementPredictor";

  score(ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[] {
    return candidates.map((c) => ({
      ...c,
      signals: predictEngagement(c, ctx),
    }));
  }
}

function predictEngagement(
  candidate: ReplyCandidate,
  ctx: ScoringContext
): EngagementSignals {
  const f = candidate.features;
  const text = candidate.text;
  const postText = ctx.postText;

  // --------------- Positive engagement predictions ---------------

  // Like probability — rewarded by conciseness, specificity, relevance
  const likeScore = clamp(
    0.3 +
      brevityBonus(f.charCount) * 0.2 +
      (f.uniqueWordRatio > 0.7 ? 0.1 : 0) +
      relevanceOverlap(text, postText) * 0.2 +
      (f.hasQuestion ? 0.05 : 0) -
      (f.startsWithFiller ? 0.15 : 0)
  );

  // Reply probability — does this invite conversation?
  const replyScore = clamp(
    0.2 +
      (f.hasQuestion ? 0.25 : 0) +
      (candidate.angle === "contrarian_respectful" ? 0.15 : 0) +
      brevityBonus(f.charCount) * 0.1 +
      (f.sentenceCount >= 2 ? 0.05 : 0) -
      (f.startsWithFiller ? 0.1 : 0)
  );

  // Repost probability — is this quotable, sharp?
  const repostScore = clamp(
    0.15 +
      hookStrength(text) * 0.25 +
      (f.uniqueWordRatio > 0.75 ? 0.1 : 0) +
      (candidate.angle === "witty" ? 0.15 : 0) -
      (f.wordCount > 50 ? 0.1 : 0) -
      (f.startsWithFiller ? 0.1 : 0)
  );

  // Quote probability
  const quoteScore = clamp(
    0.1 +
      (candidate.angle === "insightful" ? 0.15 : 0) +
      hookStrength(text) * 0.15 +
      relevanceOverlap(text, postText) * 0.1
  );

  // Bookmark probability — is this worth saving?
  const bookmarkScore = clamp(
    0.1 +
      (candidate.angle === "insightful" ? 0.2 : 0) +
      (f.readingGradeLevel > 6 && f.readingGradeLevel < 14 ? 0.1 : 0) +
      (f.wordCount > 15 && f.wordCount < 60 ? 0.1 : 0)
  );

  // Click probability
  const clickScore = clamp(
    0.2 +
      hookStrength(text) * 0.2 +
      (f.hasQuestion ? 0.1 : 0)
  );

  // Profile click
  const profileClickScore = clamp(
    0.1 +
      (candidate.angle === "contrarian_respectful" ? 0.1 : 0) +
      (f.uniqueWordRatio > 0.8 ? 0.05 : 0) +
      hookStrength(text) * 0.1
  );

  // Dwell (time spent reading)
  const dwellScore = clamp(
    0.2 +
      (f.wordCount > 20 ? 0.1 : 0) +
      (f.sentenceCount > 1 ? 0.05 : 0)
  );

  // Follow author
  const followAuthorScore = clamp(
    0.05 +
      (candidate.angle === "insightful" ? 0.1 : 0) +
      hookStrength(text) * 0.1 +
      (f.uniqueWordRatio > 0.75 ? 0.05 : 0)
  );

  // Copy text
  const copyScore = clamp(
    0.05 +
      hookStrength(text) * 0.15 +
      (candidate.angle === "witty" ? 0.1 : 0) +
      brevityBonus(f.charCount) * 0.1
  );

  // --------------- Negative signals ---------------

  // Not interested — generic, filler, too long
  const notInterestedScore = clamp(
    0.05 +
      (f.startsWithFiller ? 0.3 : 0) +
      (f.charCount > 250 ? 0.1 : 0) +
      (f.uniqueWordRatio < 0.5 ? 0.15 : 0) +
      (f.uppercaseRatio > 0.5 ? 0.1 : 0)
  );

  // Block author signal
  const blockAuthorScore = clamp(
    0.01 +
      (f.uppercaseRatio > 0.7 ? 0.15 : 0) +
      (hasAggression(text) ? 0.2 : 0)
  );

  // Mute author signal
  const muteAuthorScore = clamp(
    0.02 +
      (f.startsWithFiller ? 0.1 : 0) +
      (f.uniqueWordRatio < 0.4 ? 0.1 : 0)
  );

  // Report signal
  const reportScore = clamp(
    0.005 +
      (hasAggression(text) ? 0.15 : 0)
  );

  // --------------- Quality dimensions ---------------

  const clarityScore = clamp(
    0.3 +
      brevityBonus(f.charCount) * 0.15 +
      (f.readingGradeLevel >= 5 && f.readingGradeLevel <= 12 ? 0.2 : 0) +
      (f.sentenceCount <= 3 ? 0.1 : 0) +
      (f.uniqueWordRatio > 0.65 ? 0.1 : 0) -
      (f.uppercaseRatio > 0.4 ? 0.15 : 0) -
      (f.punctuationDensity > 0.15 ? 0.1 : 0)
  );

  const hookScore_val = clamp(hookStrength(text));

  const relevanceScore = clamp(
    relevanceOverlap(text, postText) * 0.5 +
      topicCoherence(text, ctx) * 0.3 +
      0.2
  );

  const authenticityScore = clamp(
    0.3 +
      (f.startsWithFiller ? -0.25 : 0.1) +
      (f.uniqueWordRatio > 0.7 ? 0.15 : 0) +
      (hasConcreteDetail(text) ? 0.15 : 0) +
      (f.avgWordLength > 3.5 && f.avgWordLength < 7 ? 0.1 : 0)
  );

  return {
    likeScore,
    replyScore,
    repostScore,
    quoteScore,
    bookmarkScore,
    clickScore,
    profileClickScore,
    dwellScore,
    followAuthorScore,
    copyScore,
    notInterestedScore,
    blockAuthorScore,
    muteAuthorScore,
    reportScore,
    clarityScore,
    hookScore: hookScore_val,
    relevanceScore,
    authenticityScore,
  };
}

// ---------------------------------------------------------------------------
// WeightedEngagementScorer — analogous to X's WeightedScorer
// Computes: weightedScore = Σ(weight_i × signal_i) + offset
// ---------------------------------------------------------------------------
export class WeightedEngagementScorer implements ReplyScorer {
  name = "WeightedEngagementScorer";

  constructor(private weights: ScoringWeights = DEFAULT_WEIGHTS) {}

  score(_ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[] {
    return candidates.map((c) => {
      const raw = computeWeightedScore(c.signals, this.weights);
      const normalized = normalizeScore(raw);
      return { ...c, weightedScore: normalized };
    });
  }
}

function computeWeightedScore(s: EngagementSignals, w: ScoringWeights): number {
  const positiveSum =
    s.likeScore * w.like +
    s.replyScore * w.reply +
    s.repostScore * w.repost +
    s.quoteScore * w.quote +
    s.bookmarkScore * w.bookmark +
    s.clickScore * w.click +
    s.profileClickScore * w.profileClick +
    s.dwellScore * w.dwell +
    s.followAuthorScore * w.followAuthor +
    s.copyScore * w.copy;

  const negativeSum =
    s.notInterestedScore * w.notInterested +
    s.blockAuthorScore * w.blockAuthor +
    s.muteAuthorScore * w.muteAuthor +
    s.reportScore * w.report;

  const qualitySum =
    s.clarityScore * w.clarity +
    s.hookScore * w.hook +
    s.relevanceScore * w.relevance +
    s.authenticityScore * w.authenticity;

  // X's offset pattern: if negative, compress; else shift up
  const engagement = positiveSum + negativeSum;
  const combined = engagement * 0.4 + qualitySum * 0.6;

  if (combined < 0) {
    return combined * 0.5; // compress negative range
  }
  return combined;
}

/** Normalize raw score to 0-100 range */
function normalizeScore(raw: number): number {
  // Sigmoid-ish mapping to [0, 100]
  const scaled = raw * 100;
  return Math.round(Math.max(0, Math.min(100, scaled + 50)));
}

// ---------------------------------------------------------------------------
// AngleDiversityScorer — analogous to X's AuthorDiversityScorer
// Ensures the final set has variety across angles, not all the same type.
// Applies exponential decay penalty to repeated angles.
// ---------------------------------------------------------------------------
export class AngleDiversityScorer implements ReplyScorer {
  name = "AngleDiversityScorer";

  private decayFactor: number;
  private floor: number;

  constructor(decayFactor = 0.6, floor = 0.3) {
    this.decayFactor = decayFactor;
    this.floor = floor;
  }

  score(_ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[] {
    // Sort by weightedScore descending (process best candidates first)
    const sorted = [...candidates].sort(
      (a, b) => (b.weightedScore ?? 0) - (a.weightedScore ?? 0)
    );

    const angleCounts = new Map<string, number>();
    const results: Array<{ idx: number; finalScore: number }> = [];

    for (const c of sorted) {
      const count = angleCounts.get(c.angle) ?? 0;
      angleCounts.set(c.angle, count + 1);

      // Exponential decay: first occurrence = 1.0, second = decay, third = decay²
      const multiplier =
        (1 - this.floor) * Math.pow(this.decayFactor, count) + this.floor;

      const finalScore = (c.weightedScore ?? 0) * multiplier;
      const originalIdx = candidates.indexOf(c);
      results.push({ idx: originalIdx, finalScore });
    }

    // Apply back to original order
    return candidates.map((c, i) => {
      const result = results.find((r) => r.idx === i);
      return { ...c, finalScore: result?.finalScore ?? c.weightedScore ?? 0 };
    });
  }
}

// ---------------------------------------------------------------------------
// SourceBoostScorer — analogous to X's OONScorer
// Adjust scores based on candidate source (AI, cached, user draft).
// User drafts get a small boost (they're more personal).
// ---------------------------------------------------------------------------
export class SourceBoostScorer implements ReplyScorer {
  name = "SourceBoostScorer";

  score(_ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[] {
    return candidates.map((c) => {
      let boost = 1.0;
      switch (c.source) {
        case "user_draft":
          boost = 1.1; // slight boost for user's own draft
          break;
        case "cached":
          boost = 0.95; // slight penalty for stale cached results
          break;
        case "ai":
        default:
          boost = 1.0;
          break;
      }
      return {
        ...c,
        finalScore: (c.finalScore ?? c.weightedScore ?? 0) * boost,
      };
    });
  }
}

// ---------------------------------------------------------------------------
// Helper functions for heuristic prediction
// ---------------------------------------------------------------------------

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

/** Brevity bonus: shorter replies (40-120 chars) score higher */
function brevityBonus(charCount: number): number {
  if (charCount >= 40 && charCount <= 80) return 1.0;
  if (charCount >= 80 && charCount <= 140) return 0.85;
  if (charCount >= 140 && charCount <= 200) return 0.6;
  if (charCount < 40) return 0.4;
  return 0.3;
}

/** Hook strength: does the opening grab attention? */
function hookStrength(text: string): number {
  const opening = text.slice(0, 60).toLowerCase();
  let score = 0.2;

  // Strong concrete openers
  if (/^(the real|here's (the|why)|most people|underrated|hot take|unpopular)/i.test(opening)) {
    score += 0.3;
  }
  // Starts with a question
  if (/^(why|how|what|when|where|who|is|are|do|does|can|could|would|should) /i.test(opening)) {
    score += 0.2;
  }
  // Starts with a number or stat
  if (/^\d/.test(opening)) {
    score += 0.15;
  }
  // Avoids generic
  if (!/^(i think|i agree|i feel|great|nice|good|wow|ok|yes|no)\b/i.test(opening)) {
    score += 0.1;
  }
  // Short punchy opening sentence
  const firstSentence = text.split(/[.!?]/)[0] ?? "";
  if (firstSentence.length < 50 && firstSentence.length > 5) {
    score += 0.1;
  }

  return Math.min(1, score);
}

/** Relevance overlap between reply and original post */
function relevanceOverlap(reply: string, postText: string): number {
  const replyWords = new Set(
    reply.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).filter((w) => w.length > 3)
  );
  const postWords = new Set(
    postText.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).filter((w) => w.length > 3)
  );

  if (postWords.size === 0 || replyWords.size === 0) return 0.3;

  let overlap = 0;
  for (const w of replyWords) {
    if (postWords.has(w)) overlap++;
  }

  const ratio = overlap / Math.max(postWords.size, 1);
  // Sweet spot: 10-40% overlap (too much = parrot, too little = off-topic)
  if (ratio >= 0.1 && ratio <= 0.4) return 0.8;
  if (ratio > 0.4) return 0.5; // too much parroting
  return 0.3 + ratio * 3;
}

/** Topic coherence — does reply address the context? */
function topicCoherence(text: string, ctx: ScoringContext): number {
  let score = 0.3;
  const lower = text.toLowerCase();

  // References the author
  if (ctx.postAuthorHandle && lower.includes(ctx.postAuthorHandle.toLowerCase().replace("@", ""))) {
    score += 0.2;
  }

  // Has substance (not pure reaction)
  const words = text.split(/\s+/).length;
  if (words >= 8 && words <= 45) score += 0.2;

  // Thread awareness
  if (ctx.threadContext && text.length > 20) score += 0.1;

  return Math.min(1, score);
}

/** Check for concrete details (numbers, specifics) */
function hasConcreteDetail(text: string): boolean {
  return /\d/.test(text) || /specifically|exactly|because|since|whereas|however/i.test(text);
}

/** Check for aggressive language */
function hasAggression(text: string): boolean {
  const lower = text.toLowerCase();
  const aggressive = ["idiot", "stupid", "dumb", "trash", "garbage", "loser", "shut up", "stfu"];
  return aggressive.some((w) => lower.includes(w));
}
