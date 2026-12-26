import { SCHEDULE_TYPES } from '@repo/db/constants';
import { z } from 'zod';

/** 04번 `ScheduleType`. 타입은 `@repo/db/constants`의 `ScheduleType` */
export const scheduleTypeSchema = z.enum(SCHEDULE_TYPES);

/** 조회 응답의 type. 뒤 3개는 기수·팀 프로젝트에서 만든 모집·교육·프로젝트 기간(저장하지 않음) */
export const scheduleItemTypeSchema = z.enum([
  ...SCHEDULE_TYPES,
  'RECRUIT',
  'COURSE',
  'TEAM_PROJECT',
]);
