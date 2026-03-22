import type { PlanCode } from './plans';
import { resolvePlanLimits } from './resolver';

export function canGenerateReply(planCode: PlanCode, currentDailyCount: number): boolean {
  const limits = resolvePlanLimits(planCode);
  return limits.replyGenerationsPerDay === -1 || currentDailyCount < limits.replyGenerationsPerDay;
}

export function canGenerateTweet(planCode: PlanCode, currentDailyCount: number): boolean {
  const limits = resolvePlanLimits(planCode);
  return limits.tweetGenerationsPerDay === -1 || currentDailyCount < limits.tweetGenerationsPerDay;
}

export function canGenerateThread(planCode: PlanCode, currentRollingCount: number): boolean {
  const limits = resolvePlanLimits(planCode);
  return currentRollingCount < limits.threadsPer30Days;
}
