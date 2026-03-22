/**
 * @replyforgeai/scoring-engine
 *
 * X-algorithm-inspired scoring pipeline for reply optimization.
 *
 * Pipeline stages (mirroring X's For You feed algorithm):
 *   Source → Hydrate → Filter → Score → Select
 *
 * Key differences from X's algorithm:
 * - X scores posts for personalized feed ranking
 * - We score reply candidates for quality/engagement optimization
 * - X uses a Grok transformer for engagement prediction
 * - We use heuristic engagement predictors (swappable for ML in production)
 * - X's pipeline is Rust-based with gRPC
 * - Ours is TypeScript, in-process, designed for API latency
 */

// Types
export type {
  ReplyCandidate,
  CandidateFeatures,
  EngagementSignals,
  ScoringContext,
  FilterResult,
  PipelineResult,
  ReplySource,
  ReplyHydrator,
  ReplyFilter,
  ReplyScorer,
  ReplySelector,
  ScoringWeights,
} from "./types";

// Pipeline orchestrator
export { ReplyPipeline } from "./pipeline";

// Hydrators
export { FeatureHydrator, extractFeatures } from "./hydrators";

// Filters
export {
  DeduplicationFilter,
  BannedPhrasesFilter,
  LengthBoundsFilter,
  MalformedFilter,
  FillerOpeningFilter,
  EmojiPolicyFilter,
  HistoryDeduplicationFilter,
} from "./filters";

// Scorers
export {
  EngagementPredictor,
  WeightedEngagementScorer,
  AngleDiversityScorer,
  SourceBoostScorer,
  DEFAULT_WEIGHTS,
} from "./scorers";

// Selector
export { TopKSelector } from "./selector";
