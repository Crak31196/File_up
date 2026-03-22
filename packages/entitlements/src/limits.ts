import type { PlanCode } from './plans';
import { PLANS } from './plans';

export type FactcheckAccess = 'none' | 'basic' | 'advanced';
export type AutomationMode = 'none' | 'draft_only' | 'approval_required' | 'full';
export type ExperimentAccess = 'none' | 'lite' | 'advanced';
export type HookMemoryAccess = 'none' | 'assist' | 'adaptive';

export type PlanLimits = {
  replyGenerationsPerDay: number;
  tweetGenerationsPerDay: number;
  threadsPer30Days: number;
  aiImageThreadsPer30Days: number;
  memeLibraryAccess: boolean;
  cloudAnalytics: boolean;
  googleDriveAnalytics: boolean;
  trendRadar: boolean;
  autoOptimizeLoop: boolean;
  learningSystem: boolean;
  dashboard: boolean;
  grammarCorrection: boolean;
  factcheck: FactcheckAccess;
  automation: AutomationMode;
  aiImages: boolean;
  personaSlots: number;
  experimentAccess: ExperimentAccess;
  apiAccess: boolean;
  topicHookMemory: HookMemoryAccess;
  hookLibrary: boolean;
  tweetLearningLoop: boolean;
  ownProfileEngagementAutomation: boolean;
  manualReplyAssistant: boolean;
  screenshotTools: boolean;
  mediaDownloadTools: boolean;
  saasWorkspaceAccess: boolean;
};

export const PLAN_LIMITS: Record<PlanCode, PlanLimits> = {
  [PLANS.FREE]: {
    replyGenerationsPerDay: 10,
    tweetGenerationsPerDay: 1,
    threadsPer30Days: 0,
    aiImageThreadsPer30Days: 0,
    memeLibraryAccess: false,
    cloudAnalytics: false,
    googleDriveAnalytics: false,
    trendRadar: false,
    autoOptimizeLoop: false,
    learningSystem: false,
    dashboard: false,
    grammarCorrection: false,
    factcheck: 'none',
    automation: 'none',
    aiImages: false,
    personaSlots: 0,
    experimentAccess: 'none',
    apiAccess: false,
    topicHookMemory: 'none',
    hookLibrary: false,
    tweetLearningLoop: false,
    ownProfileEngagementAutomation: false,
    manualReplyAssistant: false,
    screenshotTools: false,
    mediaDownloadTools: false,
    saasWorkspaceAccess: false
  },
  [PLANS.GOLD]: {
    replyGenerationsPerDay: 100,
    tweetGenerationsPerDay: 10,
    threadsPer30Days: 0,
    aiImageThreadsPer30Days: 0,
    memeLibraryAccess: false,
    cloudAnalytics: false,
    googleDriveAnalytics: true,
    trendRadar: false,
    autoOptimizeLoop: false,
    learningSystem: false,
    dashboard: true,
    grammarCorrection: true,
    factcheck: 'basic',
    automation: 'none',
    aiImages: false,
    personaSlots: 2,
    experimentAccess: 'none',
    apiAccess: false,
    topicHookMemory: 'none',
    hookLibrary: false,
    tweetLearningLoop: false,
    ownProfileEngagementAutomation: false,
    manualReplyAssistant: false,
    screenshotTools: false,
    mediaDownloadTools: false,
    saasWorkspaceAccess: true
  },
  [PLANS.PLATINUM]: {
    replyGenerationsPerDay: -1,
    tweetGenerationsPerDay: -1,
    threadsPer30Days: 5,
    aiImageThreadsPer30Days: 0,
    memeLibraryAccess: true,
    cloudAnalytics: true,
    googleDriveAnalytics: true,
    trendRadar: true,
    autoOptimizeLoop: true,
    learningSystem: true,
    dashboard: true,
    grammarCorrection: true,
    factcheck: 'advanced',
    automation: 'approval_required',
    aiImages: false,
    personaSlots: 10,
    experimentAccess: 'lite',
    apiAccess: false,
    topicHookMemory: 'assist',
    hookLibrary: true,
    tweetLearningLoop: true,
    ownProfileEngagementAutomation: true,
    manualReplyAssistant: true,
    screenshotTools: true,
    mediaDownloadTools: true,
    saasWorkspaceAccess: true
  },
  [PLANS.DIAMOND]: {
    replyGenerationsPerDay: -1,
    tweetGenerationsPerDay: -1,
    threadsPer30Days: 10,
    aiImageThreadsPer30Days: 10,
    memeLibraryAccess: true,
    cloudAnalytics: true,
    googleDriveAnalytics: true,
    trendRadar: true,
    autoOptimizeLoop: true,
    learningSystem: true,
    dashboard: true,
    grammarCorrection: true,
    factcheck: 'advanced',
    automation: 'full',
    aiImages: true,
    personaSlots: 25,
    experimentAccess: 'advanced',
    apiAccess: true,
    topicHookMemory: 'adaptive',
    hookLibrary: true,
    tweetLearningLoop: true,
    ownProfileEngagementAutomation: true,
    manualReplyAssistant: true,
    screenshotTools: true,
    mediaDownloadTools: true,
    saasWorkspaceAccess: true
  }
};

export const PRICING = {
  monthly: {
    free: 0,
    gold: 10,
    platinum: 25,
    diamond: 100
  },
  yearly: {
    free: 0,
    gold: 100,
    platinum: 250,
    diamond: 1000
  }
} as const;
