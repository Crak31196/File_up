export type BillingInterval = 'monthly' | 'yearly';
export type PlanCode = 'free' | 'gold' | 'platinum' | 'diamond';

export type PricePoint = {
  planCode: PlanCode;
  interval: BillingInterval;
  amountUsd: number;
};
