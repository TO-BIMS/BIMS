import type { StudentStatus } from '@repo/db/constants';

/** 수강생 관리자 메모 길이 (07번, 2026-12-16) */
export const STUDENT_MEMO_MAX = 1000;

export const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  ENROLLED: '재적',
  ON_LEAVE: '휴학',
  COMPLETED: '수료',
  DROPPED: 'DROP',
};
