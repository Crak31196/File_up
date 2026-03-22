/**
 * Reply Filters — analogous to X's home-mixer/filters
 *
 * X pipeline pattern: each filter partitions candidates into {kept, removed}.
 * Filters run sequentially; each narrows the candidate set.
 *
 * Mapping:
 *   DropDuplicatesFilter     → DeduplicationFilter
 *   MutedKeywordFilter       → BannedPhrasesFilter
 *   SelfTweetFilter          → IdenticalDraftFilter
 *   AgeFilter                → LengthBoundsFilter
 *   CoreDataHydrationFilter  → MalformedFilter
 *   AuthorSocialgraphFilter  → ToxicityFilter
 */
import type { ReplyFilter, ReplyCandidate, ScoringContext, FilterResult } from "./types";

// ---------------------------------------------------------------------------
// DeduplicationFilter — drop near-identical candidates
// ---------------------------------------------------------------------------
export class DeduplicationFilter implements ReplyFilter {
  name = "DeduplicationFilter";

  filter(_ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    const seen = new Set<string>();
    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      const fingerprint = normalizeForDedup(c.text);
      if (seen.has(fingerprint)) {
        removed.push({ ...c, filteredReason: "duplicate" });
      } else {
        seen.add(fingerprint);
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}

function normalizeForDedup(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 100);
}

// ---------------------------------------------------------------------------
// BannedPhrasesFilter — remove replies containing banned words/phrases
// ---------------------------------------------------------------------------
export class BannedPhrasesFilter implements ReplyFilter {
  name = "BannedPhrasesFilter";

  filter(ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    if (ctx.bannedPhrases.length === 0) return { kept: candidates, removed: [] };

    const patterns = ctx.bannedPhrases.map((p) => p.toLowerCase());
    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      const lower = c.text.toLowerCase();
      const matched = patterns.find((p) => lower.includes(p));
      if (matched) {
        removed.push({ ...c, filteredReason: `banned_phrase:${matched}` });
      } else {
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}

// ---------------------------------------------------------------------------
// LengthBoundsFilter — enforce min/max character length
// ---------------------------------------------------------------------------
export class LengthBoundsFilter implements ReplyFilter {
  name = "LengthBoundsFilter";
  private minLength = 10;

  filter(ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    const max = ctx.maxLength || 280;
    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      if (c.text.length < this.minLength) {
        removed.push({ ...c, filteredReason: "too_short" });
      } else if (c.text.length > max) {
        removed.push({ ...c, filteredReason: "too_long" });
      } else {
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}

// ---------------------------------------------------------------------------
// MalformedFilter — drop candidates with hydration failures
// ---------------------------------------------------------------------------
export class MalformedFilter implements ReplyFilter {
  name = "MalformedFilter";

  filter(_ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      if (!c.text || c.text.trim().length === 0 || !c.angle) {
        removed.push({ ...c, filteredReason: "malformed" });
      } else {
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}

// ---------------------------------------------------------------------------
// FillerOpeningFilter — penalize (via soft score, not hard filter) replies
// that start with generic filler. Hard-filters the worst offenders.
// ---------------------------------------------------------------------------
export class FillerOpeningFilter implements ReplyFilter {
  name = "FillerOpeningFilter";

  filter(_ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      if (c.features.startsWithFiller) {
        removed.push({ ...c, filteredReason: "filler_opening" });
      } else {
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}

// ---------------------------------------------------------------------------
// EmojiPolicyFilter — enforce emoji policy
// ---------------------------------------------------------------------------
export class EmojiPolicyFilter implements ReplyFilter {
  name = "EmojiPolicyFilter";

  filter(ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    if (ctx.emojiPolicy !== "avoid") return { kept: candidates, removed: [] };

    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      if (c.features.hasEmoji) {
        removed.push({ ...c, filteredReason: "emoji_policy" });
      } else {
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}

// ---------------------------------------------------------------------------
// HistoryDeduplicationFilter — avoid repeating recent replies
// Analogous to X's PreviouslyServedPostsFilter
// ---------------------------------------------------------------------------
export class HistoryDeduplicationFilter implements ReplyFilter {
  name = "HistoryDeduplicationFilter";

  filter(ctx: ScoringContext, candidates: ReplyCandidate[]): FilterResult<ReplyCandidate> {
    if (ctx.recentReplyTexts.length === 0) return { kept: candidates, removed: [] };

    const recentFingerprints = new Set(
      ctx.recentReplyTexts.map((t) => normalizeForDedup(t))
    );

    const kept: ReplyCandidate[] = [];
    const removed: ReplyCandidate[] = [];

    for (const c of candidates) {
      if (recentFingerprints.has(normalizeForDedup(c.text))) {
        removed.push({ ...c, filteredReason: "previously_generated" });
      } else {
        kept.push(c);
      }
    }
    return { kept, removed };
  }
}
