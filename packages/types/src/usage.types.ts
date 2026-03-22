export type UsageMetricKey =
  | 'reply_generations'
  | 'tweet_generations'
  | 'threads_generated'
  | 'ai_image_threads'
  | 'automation_runs'
  | 'factcheck_runs';

export type UsageSnapshot = {
  metric: UsageMetricKey;
  used: number;
  limit: number;
  resetAt: string;
};
