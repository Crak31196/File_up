export const TONE_MODES = {
  AGREED: 'agreed',
  DISAGREE: 'disagree',
  AGREE_DISAGREE: 'agree_disagree',
  ROASTING: 'roasting',
  SAVAGE: 'savage',
  PROFESSIONAL: 'professional',
  CASUAL: 'casual',
  FUNNY: 'funny',
  ANGRY: 'angry',
  SAD: 'sad',
  HAPPY: 'happy'
} as const;

export type ToneMode = (typeof TONE_MODES)[keyof typeof TONE_MODES];

export const UTILITY_MODES = {
  GRAMMAR_CORRECTION: 'grammar_correction',
  FACTCHECK: 'factcheck'
} as const;

export type UtilityMode = (typeof UTILITY_MODES)[keyof typeof UTILITY_MODES];

export const CONTENT_INTENTS = {
  REPLY: 'reply',
  TWEET: 'tweet',
  QUOTE_TWEET: 'quote_tweet',
  THREAD: 'thread',
  REWRITE: 'rewrite',
  ANALYZE: 'analyze',
  OPTIMIZE: 'optimize'
} as const;

export type ContentIntent = (typeof CONTENT_INTENTS)[keyof typeof CONTENT_INTENTS];
