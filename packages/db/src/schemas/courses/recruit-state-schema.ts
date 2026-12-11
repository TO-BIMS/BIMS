import { z } from 'zod';

/** 04번 `RecruitState`: getRecruitState(cohort, now)로 서버가 계산하는 화면용 값 */
export const recruitStateSchema = z.enum(['UPCOMING', 'OPEN', 'CLOSED']);

export type RecruitState = z.infer<typeof recruitStateSchema>;
