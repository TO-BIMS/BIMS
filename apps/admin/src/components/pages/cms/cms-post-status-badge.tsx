import type { CmsPostStatus } from '@repo/db/constants';
import { Badge } from '@repo/ui';

import { CMS_POST_STATUS_LABELS } from '@/lib/constants';

const STATUS_TONES = { DRAFT: 'warning', PUBLISHED: 'success', HIDDEN: 'neutral' } as const;

export const CmsPostStatusBadge = ({
  status,
  size = 'md',
}: {
  status: CmsPostStatus;
  size?: 'md' | 'table';
}) => (
  <Badge tone={STATUS_TONES[status]} size={size}>
    {CMS_POST_STATUS_LABELS[status]}
  </Badge>
);
