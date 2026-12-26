import type { ExitResult } from '@repo/db/constants';
import { Badge } from '@repo/ui';

import { AttendanceStatusBadge } from './attendance-status-badge';

/** 퇴실 결과 칸. 출결 현황과 수강생 상세가 함께 쓴다 */
export const ExitResultBadge = ({ result }: { result: ExitResult }) =>
  result === 'EARLY_LEAVE' ? (
    <AttendanceStatusBadge status="EARLY_LEAVE" />
  ) : (
    <Badge tone="present" size="table">
      퇴실
    </Badge>
  );
