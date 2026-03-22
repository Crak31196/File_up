import { z } from 'zod';

export const accountAnalysisInputSchema = z.object({
  accountId: z.string().min(1),
  includeLearningSummary: z.boolean().default(true),
  includeBestTimes: z.boolean().default(true)
});
