export type TopicDomain =
  | 'geopolitics'
  | 'tech'
  | 'defence'
  | 'news'
  | 'business'
  | 'finance'
  | 'creator_growth'
  | 'general';

export type HistoricalTweet = {
  text: string;
  likes?: number;
  replies?: number;
  reposts?: number;
  hashtags?: string[];
};

export type GenerateTweetInput = {
  sourceText?: string;
  toneMode?: string;
  personaId?: string;
  candidateCount?: number;
  topic: string;
  domain?: TopicDomain;
  historicalTweets?: HistoricalTweet[];
  learnFromHistory?: boolean;
  includeHashtags?: boolean;
};
