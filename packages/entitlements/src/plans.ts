export const PLANS = {
  FREE: 'free',
  GOLD: 'gold',
  PLATINUM: 'platinum',
  DIAMOND: 'diamond'
} as const;

export type PlanCode = (typeof PLANS)[keyof typeof PLANS];
