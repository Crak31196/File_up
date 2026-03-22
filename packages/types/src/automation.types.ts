export type AutomationMode = 'draft_only' | 'approval_required' | 'full';
export type OwnProfileAction = 'reply' | 'like' | 'repost';

export interface AutomationRule {
  id: string;
  name: string;
  triggerType: string;
  conditions: Record<string, unknown>;
  actions: Record<string, unknown>;
  enabled: boolean;
  mode: AutomationMode;
}

export interface OwnProfileEngagementSettings {
  enabled: boolean;
  actions: OwnProfileAction[];
  requiresApproval: boolean;
  maxDailyRuns: number;
  topicDomains: string[];
}

export interface ManualAssistantToolset {
  manualReplies: boolean;
  screenshotCapture: boolean;
  mediaDownload: boolean;
}
