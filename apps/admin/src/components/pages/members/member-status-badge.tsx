import { Badge } from '@repo/ui';

import { MEMBER_STATUS_LABELS } from '@/lib/constants';
import type { MemberListItem } from '@/lib/schema/members';

const STATUS_TONES = { ACTIVE: 'success', BANNED: 'error' } as const;

export const MemberStatusBadge = ({ status }: { status: MemberListItem['status'] }) => (
  <Badge tone={STATUS_TONES[status]} size="table">
    {MEMBER_STATUS_LABELS[status]}
  </Badge>
);
