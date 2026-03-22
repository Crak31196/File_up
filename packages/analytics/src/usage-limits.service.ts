import type { PlanCode } from '@replyforgeai/entitlements';
import { resolvePlanLimits } from '@replyforgeai/entitlements';

export function getUsageLimits(planCode: PlanCode) {
  return resolvePlanLimits(planCode);
}
