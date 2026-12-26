import { idSchema, isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { teamSchema } from './team-schema';

const teamProjectFields = {
  title: z.string().trim().min(1).max(50),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
};

/** 19번 `TeamProjectRequest` (POST /api/cohorts/[id]/team-projects, PATCH /api/team-projects/[id]) */
export const teamProjectRequestSchema = z
  .object(teamProjectFields)
  .refine((value) => value.endDate >= value.startDate, {
    path: ['endDate'],
    message: '종료일은 시작일과 같거나 늦어야 합니다.',
  });

export type TeamProjectRequest = z.infer<typeof teamProjectRequestSchema>;

/** 19번 `TeamProject` (차수 순, teams는 number 순) */
export const teamProjectSchema = z.object({
  id: idSchema,
  /** 서버가 매긴다 */
  round: z.int().min(1),
  ...teamProjectFields,
  teams: z.array(teamSchema),
});

export type TeamProject = z.infer<typeof teamProjectSchema>;
