import type { ApplicationStatus } from '@repo/db/constants';
import { Badge, type BadgeProps } from '@repo/ui';

import { APPLICATION_STATUS_LABELS } from '@/lib/constants';

const STATUS_TONES = {
  SUBMITTED: 'brand',
  REVIEWING: 'caution',
  ACCEPTED: 'success',
  REJECTED: 'neutral',
} as const;

type ApplicationStatusBadgeProps = { status: ApplicationStatus; size: BadgeProps['size'] };

export const ApplicationStatusBadge = ({ status, size }: ApplicationStatusBadgeProps) => (
  <Badge tone={STATUS_TONES[status]} size={size}>
    {APPLICATION_STATUS_LABELS[status]}
  </Badge>
);
