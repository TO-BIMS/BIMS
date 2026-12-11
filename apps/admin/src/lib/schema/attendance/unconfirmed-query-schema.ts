import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 GET /api/attendances/unconfirmed 요청 `{ cohortId?: Id }` */
export const unconfirmedQuerySchema = z.object({ cohortId: idSchema.optional() });

export type UnconfirmedQuery = z.infer<typeof unconfirmedQuerySchema>;
