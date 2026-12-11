import { z } from 'zod';

/** 06번 `LinkInviteResponse` */
export const linkInviteResponseSchema = z.object({ cohortName: z.string() });

export type LinkInviteResponse = z.infer<typeof linkInviteResponseSchema>;
