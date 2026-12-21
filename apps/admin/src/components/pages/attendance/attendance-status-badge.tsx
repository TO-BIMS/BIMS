import type { AttendanceFinalStatus } from '@repo/db/constants';
import { Badge } from '@repo/ui';

const STATUS_BADGES = {
  PRESENT: { label: '출석', tone: 'present' },
  LATE: { label: '지각', tone: 'warning' },
  EARLY_LEAVE: { label: '조퇴', tone: 'caution' },
  ABSENT: { label: '결석', tone: 'error' },
  EXCUSED: { label: '공결', tone: 'brand' },
  UNCONFIRMED: { label: '미확인', tone: 'neutral' },
} as const;

/** 입실·퇴실·최종 결과 칸이 함께 쓰는 뱃지 */
export const AttendanceStatusBadge = ({ status }: { status: AttendanceFinalStatus }) => (
  <Badge tone={STATUS_BADGES[status].tone} size="md">
    {STATUS_BADGES[status].label}
  </Badge>
);
