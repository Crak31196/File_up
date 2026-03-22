export type AITask =
  | 'classify'
  | 'generate_reply'
  | 'generate_tweet'
  | 'generate_thread'
  | 'score_content'
  | 'optimize_content'
  | 'factcheck'
  | 'memory_summarize'
  | 'image_prompt'
  | 'account_analysis';

export type ModelTier = 'cheap_fast' | 'balanced' | 'quality' | 'fact_reliable' | 'image';

export type RoutingContext = {
  planCode?: 'free' | 'gold' | 'platinum' | 'diamond';
  riskLevel?: 'low' | 'medium' | 'high';
  requiresHighAccuracy?: boolean;
};

export function routeModel(task: AITask, context: RoutingContext = {}): ModelTier {
  if (task === 'image_prompt') {
    return 'image';
  }

  if (task === 'factcheck' || context.requiresHighAccuracy) {
    return 'fact_reliable';
  }

  if (task === 'score_content' || task === 'optimize_content' || task === 'account_analysis') {
    return context.planCode === 'diamond' ? 'quality' : 'balanced';
  }

  if (context.planCode === 'free' || context.planCode === 'gold') {
    return 'cheap_fast';
  }

  return 'balanced';
}
