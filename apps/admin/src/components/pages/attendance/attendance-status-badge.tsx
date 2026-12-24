import type { AttendanceFinalStatus } from '@repo/db/constants';
import { Badge } from '@repo/ui';

import { ATTENDANCE_STATUS_LABELS } from '@/lib/constants';

const STATUS_TONES = {
  PRESENT: 'present',
  LATE: 'warning',
  EARLY_LEAVE: 'caution',
  ABSENT: 'error',
  EXCUSED: 'brand',
  UNCONFIRMED: 'neutral',
} as const;

/** 입실·퇴실·최종 결과 칸이 함께 쓰는 뱃지 */
export const AttendanceStatusBadge = ({ status }: { status: AttendanceFinalStatus }) => (
  <Badge tone={STATUS_TONES[status]} size="table">
    {ATTENDANCE_STATUS_LABELS[status]}
  </Badge>
);
