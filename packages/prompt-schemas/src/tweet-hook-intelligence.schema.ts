import { z } from 'zod';

export const topicDomainSchema = z.enum([
  'geopolitics',
  'tech',
  'defence',
  'news',
  'business',
  'finance',
  'creator_growth',
  'general'
]);

export const tweetHookIntelligenceInputSchema = z.object({
  topic: z.string().min(1),
  domain: topicDomainSchema.optional(),
  historicalTweets: z.array(
    z.object({
      text: z.string().min(1),
      likes: z.number().int().nonnegative().default(0),
      replies: z.number().int().nonnegative().default(0),
      reposts: z.number().int().nonnegative().default(0),
      hashtags: z.array(z.string()).default([])
    })
  ).default([]),
  candidateTweet: z.string().min(1),
  includeHashtagRecommendations: z.boolean().default(true)
});

export const tweetHookRecommendationSchema = z.object({
  domain: topicDomainSchema,
  hooks: z.array(z.string()).min(1).max(5),
  keywords: z.array(z.string()).min(1).max(8),
  hashtags: z.array(z.string()).max(5),
  rationale: z.string().min(1),
  confidence: z.number().min(0).max(1)
});
