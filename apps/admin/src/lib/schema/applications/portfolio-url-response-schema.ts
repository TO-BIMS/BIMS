import { isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 05번 GET /api/applications/[id]/portfolio 응답 (GET presigned, 5분) */
export const portfolioUrlResponseSchema = z.object({
  url: z.string(),
  expiresAt: isoDateTimeSchema,
});

export type PortfolioUrlResponse = z.infer<typeof portfolioUrlResponseSchema>;
