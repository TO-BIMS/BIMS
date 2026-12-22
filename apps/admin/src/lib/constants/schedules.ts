import type { ScheduleType } from '@repo/db/constants';

/** 일정 유형 이름 (04번) */
export const SCHEDULE_TYPE_LABELS: Record<ScheduleType, string> = {
  CLASS: '수업',
  SPECIAL: '행사',
  PROJECT: '프로젝트',
  HOLIDAY: '휴무',
  LEAVE: '연차·병가',
};
