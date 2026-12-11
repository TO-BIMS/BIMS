import { z } from 'zod';

/** 04번 `ScheduleScopeQuery`. 기본 one */
export const scheduleScopeQuerySchema = z.object({
  scope: z.enum(['one', 'following']).default('one'),
});

export type ScheduleScopeQuery = z.input<typeof scheduleScopeQuerySchema>;
