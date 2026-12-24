import type { CohortStatus } from '@repo/db/constants';
import { Badge, type BadgeProps } from '@repo/ui';

import { COHORT_STATUS_SHORT_LABELS } from '@/lib/constants';

const STATUS_TONES: Record<CohortStatus, BadgeProps['tone']> = {
  RECRUITING: 'brand',
  IN_PROGRESS: 'success',
  ENDED: 'neutral',
};

type CohortStatusBadgeProps = { status: CohortStatus; size?: BadgeProps['size'] };

export const CohortStatusBadge = ({ status, size }: CohortStatusBadgeProps) => (
  <Badge tone={STATUS_TONES[status]} size={size}>
    {COHORT_STATUS_SHORT_LABELS[status]}
  </Badge>
);
