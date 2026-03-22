export const toneModes = [
  'agreed',
  'disagree',
  'agree_disagree',
  'roasting',
  'savage',
  'professional',
  'casual',
  'funny',
  'angry',
  'sad',
  'happy'
] as const;

export type ToneMode = typeof toneModes[number];

export const utilityModes = ['grammar_correction', 'factcheck'] as const;
export type UtilityMode = typeof utilityModes[number];

export const contentIntents = ['reply', 'tweet', 'quote_tweet', 'thread', 'rewrite', 'analyze', 'optimize'] as const;
export type ContentIntent = typeof contentIntents[number];

export const topicDomains = ['geopolitics', 'tech', 'defence', 'news', 'business', 'finance', 'creator_growth', 'general'] as const;
export type TopicDomain = typeof topicDomains[number];

export interface ReplyScoreBreakdown {
  finalScore: number;
  decision: 'reject' | 'needs_optimization' | 'good' | 'excellent';
  dimensions: {
    hook: number;
    relevance: number;
    clarity: number;
    engagement: number;
    originality: number;
    toneFit: number;
    personaFit: number;
    safety: number;
    factIntegrity: number;
    actionability: number;
  };
  risks: string[];
  strengths: string[];
  weaknesses: string[];
  optimizationHints: string[];
}

export interface TopicHookProfile {
  domain: TopicDomain;
  hookPatterns: string[];
  keywords: string[];
  hashtags: string[];
  confidence: number;
  learnedFromPostCount: number;
}

export interface TweetOptimizationRecommendation {
  domain: TopicDomain;
  recommendedHooks: string[];
  recommendedKeywords: string[];
  recommendedHashtags: string[];
  rationale: string;
}

export interface GenerateContentRequest {
  sourceText: string;
  toneMode?: ToneMode;
  utilityMode?: UtilityMode;
  personaId?: string;
  candidateCount?: number;
  objective?: string;
}

export interface TrendOpportunity {
  id: string;
  label: string;
  category: string;
  momentumScore: number;
  saturationScore: number;
  opportunityScore: number;
  urgency: 'low' | 'medium' | 'high';
  suggestedAngle: string;
  suggestedFormat: 'reply' | 'tweet' | 'thread' | 'quote_tweet';
}
