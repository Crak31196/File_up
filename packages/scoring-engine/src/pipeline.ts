/**
 * ReplyPipeline — analogous to X's CandidatePipeline
 *
 * Orchestrates the full pipeline exactly like X's home-mixer:
 *   1. Source:   fetch raw candidates
 *   2. Hydrate:  enrich with features
 *   3. Filter:   remove ineligible candidates (sequential)
 *   4. Score:    predict engagement + weight + diversify (sequential)
 *   5. Select:   sort by final score, pick top K
 *
 * Sources and hydrators run in parallel (like X's join_all).
 * Filters and scorers run sequentially (each narrows/transforms).
 */
import type {
  ReplyCandidate,
  ScoringContext,
  PipelineResult,
  ReplySource,
  ReplyHydrator,
  ReplyFilter,
  ReplyScorer,
  ReplySelector,
  FilterResult,
} from "./types";
import { FeatureHydrator } from "./hydrators";
import {
  DeduplicationFilter,
  BannedPhrasesFilter,
  LengthBoundsFilter,
  MalformedFilter,
  FillerOpeningFilter,
  EmojiPolicyFilter,
  HistoryDeduplicationFilter,
} from "./filters";
import {
  EngagementPredictor,
  WeightedEngagementScorer,
  AngleDiversityScorer,
  SourceBoostScorer,
} from "./scorers";
import { TopKSelector } from "./selector";

export class ReplyPipeline {
  private sources: ReplySource[];
  private hydrators: ReplyHydrator[];
  private filters: ReplyFilter[];
  private scorers: ReplyScorer[];
  private selector: ReplySelector;
  private resultSize: number;

  constructor(opts: {
    sources?: ReplySource[];
    hydrators?: ReplyHydrator[];
    filters?: ReplyFilter[];
    scorers?: ReplyScorer[];
    selector?: ReplySelector;
    resultSize?: number;
  } = {}) {
    this.sources = opts.sources ?? [];
    this.resultSize = opts.resultSize ?? 3;

    // Default hydrators — like X's candidate_hydrators
    this.hydrators = opts.hydrators ?? [new FeatureHydrator()];

    // Default filters — like X's filters (run sequentially)
    this.filters = opts.filters ?? [
      new MalformedFilter(),
      new DeduplicationFilter(),
      new LengthBoundsFilter(),
      new BannedPhrasesFilter(),
      new EmojiPolicyFilter(),
      new FillerOpeningFilter(),
      new HistoryDeduplicationFilter(),
    ];

    // Default scorers — like X's scorers (run sequentially)
    this.scorers = opts.scorers ?? [
      new EngagementPredictor(),      // PhoenixScorer equivalent
      new WeightedEngagementScorer(), // WeightedScorer equivalent
      new AngleDiversityScorer(),     // AuthorDiversityScorer equivalent
      new SourceBoostScorer(),        // OONScorer equivalent
    ];

    // Default selector — like X's TopKScoreSelector
    this.selector = opts.selector ?? new TopKSelector(this.resultSize);
  }

  /**
   * Execute the full pipeline — mirrors X's CandidatePipeline.execute()
   */
  async execute(
    ctx: ScoringContext,
    rawCandidates: ReplyCandidate[]
  ): Promise<PipelineResult> {
    const startMs = Date.now();

    // Stage 1: Source (candidates already provided, but could add more)
    let candidates = [...rawCandidates];
    for (const source of this.sources) {
      const sourced = await source.getCandidates(ctx);
      candidates.push(...sourced);
    }

    // Stage 2: Hydrate (enrich with features)
    for (const hydrator of this.hydrators) {
      candidates = hydrator.hydrate(ctx, candidates);
    }

    // Stage 3: Filter (sequential, each narrows the set)
    let allFiltered: ReplyCandidate[] = [];
    for (const filter of this.filters) {
      const result: FilterResult<ReplyCandidate> = filter.filter(ctx, candidates);
      candidates = result.kept;
      allFiltered.push(...result.removed);
    }

    // Stage 4: Score (sequential, each populates fields)
    for (const scorer of this.scorers) {
      candidates = scorer.score(ctx, candidates);
    }

    // Stage 5: Select (sort by finalScore, pick top K)
    const selected = this.selector.select(ctx, candidates);

    return {
      candidates,
      filtered: allFiltered,
      selected,
      scoringContext: ctx,
      pipelineMs: Date.now() - startMs,
    };
  }

  /**
   * Convenience: score a single draft reply (user-submitted).
   * Wraps it as a candidate, runs through the pipeline, returns enriched result.
   */
  async scoreDraft(
    ctx: ScoringContext,
    draftText: string
  ): Promise<ReplyCandidate> {
    const candidate: ReplyCandidate = {
      id: "draft_0",
      text: draftText,
      angle: "insightful",
      rationale: "User-submitted draft",
      features: {} as any,
      signals: {} as any,
      weightedScore: null,
      finalScore: null,
      source: "user_draft",
      filteredReason: null,
    };

    // Run hydrators and scorers only (skip filters for user's own draft)
    let candidates = [candidate];
    for (const hydrator of this.hydrators) {
      candidates = hydrator.hydrate(ctx, candidates);
    }
    for (const scorer of this.scorers) {
      candidates = scorer.score(ctx, candidates);
    }

    return candidates[0]!;
  }
}
