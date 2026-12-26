import type { StudentStatus } from '@repo/db/constants';
import { Badge, type BadgeProps } from '@repo/ui';

import { STUDENT_STATUS_LABELS } from '@/lib/constants';

const STATUS_TONES = {
  ENROLLED: 'present',
  ON_LEAVE: 'warning',
  COMPLETED: 'brand',
  DROPPED: 'error',
} as const;

type StudentStatusBadgeProps = { status: StudentStatus; size: BadgeProps['size'] };

export const StudentStatusBadge = ({ status, size }: StudentStatusBadgeProps) => (
  <Badge tone={STATUS_TONES[status]} size={size}>
    {STUDENT_STATUS_LABELS[status]}
  </Badge>
);
