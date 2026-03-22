import { z } from 'zod';

export const factcheckResultSchema = z.object({
  claims: z.array(
    z.object({
      claim: z.string(),
      status: z.enum(['supported', 'unsupported', 'uncertain', 'likely_false']),
      notes: z.string().optional()
    })
  ),
  saferRewrite: z.string().optional()
});
