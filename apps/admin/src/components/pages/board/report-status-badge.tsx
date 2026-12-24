import type { BoardReportStatus } from '@repo/db/constants';
import { Badge } from '@repo/ui';

import { BOARD_REPORT_STATUS_LABELS } from '@/lib/constants';

const STATUS_TONES = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'neutral' } as const;

export const ReportStatusBadge = ({ status }: { status: BoardReportStatus }) => (
  <Badge tone={STATUS_TONES[status]} size="table">
    {BOARD_REPORT_STATUS_LABELS[status]}
  </Badge>
);
