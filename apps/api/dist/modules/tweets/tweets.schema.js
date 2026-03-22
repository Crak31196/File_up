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
export const historicalTweetSchema = z.object({
    text: z.string().min(1),
    likes: z.number().int().nonnegative().default(0),
    replies: z.number().int().nonnegative().default(0),
    reposts: z.number().int().nonnegative().default(0),
    hashtags: z.array(z.string()).default([])
});
export const generateTweetSchema = z.object({
    sourceText: z.string().optional(),
    toneMode: z.string().optional(),
    personaId: z.string().uuid().optional(),
    candidateCount: z.number().int().min(1).max(5).default(3),
    topic: z.string().min(1),
    domain: topicDomainSchema.optional(),
    historicalTweets: z.array(historicalTweetSchema).default([]),
    learnFromHistory: z.boolean().default(true),
    includeHashtags: z.boolean().default(true)
});
export const quoteTweetSchema = generateTweetSchema.extend({
    quotedPostText: z.string().min(1),
    includeContrarianOption: z.boolean().default(true)
});
