import type { AttendanceOptions } from '@/lib/schema/attendance';

/** 고른 수업. 고르지 않았으면 휴강이 아닌 첫 수업, 모두 휴강이면 첫 수업 */
export const pickSchedule = (schedules: AttendanceOptions['schedules'], scheduleId: string) =>
  schedules.find((item) => item.id === scheduleId) ??
  schedules.find((item) => item.canceledAt === null) ??
  schedules[0];
