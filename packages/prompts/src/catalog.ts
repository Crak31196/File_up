export const promptCatalog = {
  scoring: {
    system: 'scoring/system.txt',
    replyScore: 'scoring/reply-score.txt',
    tweetScore: 'scoring/tweet-score.txt',
    threadScore: 'scoring/thread-score.txt',
    factIntegrity: 'scoring/fact-integrity.txt',
    safetyRisk: 'scoring/safety-risk.txt'
  },
  optimization: {
    system: 'optimization/system.txt',
    replyOptimize: 'optimization/reply-optimize.txt',
    tweetOptimize: 'optimization/tweet-optimize.txt',
    threadOptimize: 'optimization/thread-optimize.txt',
    grammarCorrection: 'optimization/grammar-correction.txt',
    toneRewrite: 'optimization/tone-rewrite.txt'
  },
  generation: {
    replyGenerate: 'generation/reply-generate.txt',
    tweetGenerate: 'generation/tweet-generate.txt',
    quoteGenerate: 'generation/quote-generate.txt',
    threadGenerate: 'generation/thread-generate.txt',
    tweetLearningGenerate: 'generation/tweet-learning-generate.txt',
    manualReplyAssist: 'generation/manual-reply-assist.txt'
  },
  persona: {
    injection: 'persona/persona-injection.txt'
  },
  memory: {
    summarizePerformance: 'memory/summarize-performance.txt',
    summarizeChanges: 'memory/summarize-changes.txt',
    hookMemorySummarize: 'memory/hook-memory-summarize.txt'
  },
  intelligence: {
    hookIntelligence: 'intelligence/hook-intelligence.txt',
    topicClassifier: 'intelligence/topic-classifier.txt',
    hashtagRecommender: 'intelligence/hashtag-recommender.txt'
  },
  automation: {
    ownProfileEngagement: 'automation/own-profile-engagement.txt',
    manualApprovalSummary: 'automation/manual-approval-summary.txt'
  }
} as const;
