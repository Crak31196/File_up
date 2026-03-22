/**
 * ReplyForgeAI Scoring Engine — Types
 *
 * Architecture inspired by X's recommendation pipeline:
 *   PostCandidate  → ReplyCandidate
 *   PhoenixScores  → EngagementSignals
 *   ScoredPostsQuery → ScoringContext
 *   FilterResult   → FilterResult
 *
 * The pipeline follows the same flow:
 *   Source → Hydrate → Filter → Score → Select
 */

// ---------------------------------------------------------------------------
// Core candidate — analogous to X's PostCandidate
// ---------------------------------------------------------------------------
export interface ReplyCandidate {
  id: string;
  text: string;
  angle: "insightful" | "witty" | "contrarian_respectful";
  rationale: string;

  // Hydrated features (filled by hydrators)
  features: CandidateFeatures;

  // Engagement signal predictions (filled by scorers — like PhoenixScores)
  signals: EngagementSignals;

  // Final composite scores (filled by weighted scorer)
  weightedScore: number | null;
  finalScore: number | null;

  // Pipeline metadata
  source: "ai" | "cached" | "user_draft";
  filteredReason: string | null;
}

// ---------------------------------------------------------------------------
// Candidate features — analogous to X's PureCoreData + GizmoduckUser
// ---------------------------------------------------------------------------
export interface CandidateFeatures {
  charCount: number;
  wordCount: number;
  sentenceCount: number;
  hasQuestion: boolean;
  hasEmoji: boolean;
  hasHashtag: boolean;
  hasMention: boolean;
  hasUrl: boolean;
  startsWithFiller: boolean;
  readingGradeLevel: number;
  uniqueWordRatio: number;
  avgWordLength: number;
  punctuationDensity: number;
  uppercaseRatio: number;
}

// ---------------------------------------------------------------------------
// Engagement signal predictions — analogous to X's PhoenixScores
// Each value is a probability 0-1 predicting user engagement behavior.
// ---------------------------------------------------------------------------
export interface EngagementSignals {
  // Positive engagement
  likeScore: number;
  replyScore: number;
  repostScore: number;
  quoteScore: number;
  bookmarkScore: number;
  clickScore: number;
  profileClickScore: number;
  dwellScore: number;
  followAuthorScore: number;
  copyScore: number;

  // Negative signals
  notInterestedScore: number;
  blockAuthorScore: number;
  muteAuthorScore: number;
  reportScore: number;

  // Content quality (internal)
  clarityScore: number;
  hookScore: number;
  relevanceScore: number;
  authenticityScore: number;
}

// ---------------------------------------------------------------------------
// Scoring context — analogous to X's ScoredPostsQuery
// ---------------------------------------------------------------------------
export interface ScoringContext {
  requestId: string;
  userId: string;

  // Original post being replied to
  postText: string;
  postAuthorHandle?: string;
  threadContext?: string;

  // User persona
  tone: string;
  audience: string;
  bannedPhrases: string[];
  maxLength: number;
  emojiPolicy: "allow" | "avoid";

  // User history for diversity/dedup
  recentReplyTexts: string[];
}

// ---------------------------------------------------------------------------
// Pipeline stage results — analogous to X's FilterResult / PipelineResult
// ---------------------------------------------------------------------------
export interface FilterResult<T> {
  kept: T[];
  removed: T[];
}

export interface PipelineResult {
  candidates: ReplyCandidate[];
  filtered: ReplyCandidate[];
  selected: ReplyCandidate[];
  scoringContext: ScoringContext;
  pipelineMs: number;
}

// ---------------------------------------------------------------------------
// Pipeline stage interfaces — analogous to X's Source / Filter / Scorer / Selector traits
// ---------------------------------------------------------------------------
export interface ReplySource {
  name: string;
  getCandidates(ctx: ScoringContext): Promise<ReplyCandidate[]>;
}

export interface ReplyHydrator {
  name: string;
  hydrate(ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[];
}

export interface ReplyFilter {
  name: string;
  filter(ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate>;
}

export interface ReplyScorer {
  name: string;
  score(ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[];
}

export interface ReplySelector {
  name: string;
  select(ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[];
}

// ---------------------------------------------------------------------------
// Scoring weights config — analogous to X's params module
// ---------------------------------------------------------------------------
export interface ScoringWeights {
  // Positive engagement weights
  like: number;
  reply: number;
  repost: number;
  quote: number;
  bookmark: number;
  click: number;
  profileClick: number;
  dwell: number;
  followAuthor: number;
  copy: number;

  // Negative weights
  notInterested: number;
  blockAuthor: number;
  muteAuthor: number;
  report: number;

  // Quality weights
  clarity: number;
  hook: number;
  relevance: number;
  authenticity: number;
}
