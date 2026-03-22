import { z } from 'zod';

export const createCheckoutSchema = z.object({
  planCode: z.enum(['free', 'gold', 'platinum', 'diamond']),
  billingCycle: z.enum(['monthly', 'yearly'])
});
