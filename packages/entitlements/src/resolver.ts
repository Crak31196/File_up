import type { PlanCode } from './plans';
import { PLAN_LIMITS } from './limits';

export function resolvePlanLimits(planCode: PlanCode) {
  return PLAN_LIMITS[planCode];
}
