export const FEATURES = {
  REPLY_GENERATION: 'reply_generation',
  TWEET_GENERATION: 'tweet_generation',
  QUOTE_TWEETS: 'quote_tweets',
  THREADS: 'threads',
  AI_IMAGES: 'ai_images',
  MEME_LIBRARY: 'meme_library',
  CLOUD_ANALYTICS: 'cloud_analytics',
  GOOGLE_DRIVE_ANALYTICS: 'google_drive_analytics',
  TREND_RADAR: 'trend_radar',
  AUTO_OPTIMIZE_LOOP: 'auto_optimize_loop',
  LEARNING_SYSTEM: 'learning_system',
  PERSONAS: 'personas',
  A_B_TESTING: 'ab_testing',
  AUTOMATION: 'automation',
  FACTCHECK: 'factcheck',
  GRAMMAR_CORRECTION: 'grammar_correction',
  DASHBOARD: 'dashboard',
  API_ACCESS: 'api_access'
} as const;

export type FeatureKey = (typeof FEATURES)[keyof typeof FEATURES];
