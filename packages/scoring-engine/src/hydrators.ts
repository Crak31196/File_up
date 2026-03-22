/**
 * Feature Hydrator — analogous to X's CoreDataCandidateHydrator
 *
 * Extracts textual/structural features from reply text to be used
 * by downstream scorers. This decouples feature extraction from scoring.
 */
import type { ReplyHydrator, ReplyCandidate, ScoringContext, CandidateFeatures } from "./types";

const FILLER_STARTS = [
  "totally agree", "so true", "this is so", "i agree", "yes!", "exactly!",
  "great point", "couldn't agree more", "100%", "absolutely", "well said",
  "love this", "this!", "facts", "yep", "right?",
];

export class FeatureHydrator implements ReplyHydrator {
  name = "FeatureHydrator";

  hydrate(_ctx: ScoringContext, candidates: ReplyCandidate[]): ReplyCandidate[] {
    return candidates.map((c) => ({
      ...c,
      features: extractFeatures(c.text),
    }));
  }
}

export function extractFeatures(text: string): CandidateFeatures {
  const charCount = text.length;
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const sentenceCount = Math.max(sentences.length, 1);

  const lower = text.toLowerCase();
  const hasQuestion = text.includes("?");
  const hasEmoji = /\p{Emoji_Presentation}/u.test(text);
  const hasHashtag = /#\w/.test(text);
  const hasMention = /@\w/.test(text);
  const hasUrl = /https?:\/\//.test(text);
  const startsWithFiller = FILLER_STARTS.some((f) => lower.startsWith(f));

  const uniqueWords = new Set(words.map((w) => w.toLowerCase()));
  const uniqueWordRatio = wordCount > 0 ? uniqueWords.size / wordCount : 0;
  const avgWordLength =
    wordCount > 0 ? words.reduce((s, w) => s + w.length, 0) / wordCount : 0;

  const punctuation = (text.match(/[.,!?;:'"—–-]/g) || []).length;
  const punctuationDensity = charCount > 0 ? punctuation / charCount : 0;

  const uppercaseChars = (text.match(/[A-Z]/g) || []).length;
  const alpha = (text.match(/[a-zA-Z]/g) || []).length;
  const uppercaseRatio = alpha > 0 ? uppercaseChars / alpha : 0;

  // Flesch-Kincaid grade level approximation
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const readingGradeLevel =
    wordCount > 0
      ? 0.39 * (wordCount / sentenceCount) +
        11.8 * (syllables / wordCount) -
        15.59
      : 0;

  return {
    charCount,
    wordCount,
    sentenceCount,
    hasQuestion,
    hasEmoji,
    hasHashtag,
    hasMention,
    hasUrl,
    startsWithFiller,
    readingGradeLevel: Math.max(0, readingGradeLevel),
    uniqueWordRatio,
    avgWordLength,
    punctuationDensity,
    uppercaseRatio,
  };
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length <= 3) return 1;
  const vowelGroups = w.match(/[aeiouy]+/g) || [];
  let count = vowelGroups.length;
  if (w.endsWith("e") && count > 1) count--;
  return Math.max(1, count);
}
