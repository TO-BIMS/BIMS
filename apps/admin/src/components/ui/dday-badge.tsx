import { Badge } from '@repo/ui';

import type { CohortMonitor } from '@/lib/schema/cohort-detail';
import { getDdayText } from '@/lib/utils/dashboard';

// 14일 이하로 남으면 빨강으로 강조한다(담당 팀원 결정)
const URGENT_DAYS = 14;

export const DdayBadge = ({ dday }: { dday: NonNullable<CohortMonitor['dday']> }) => (
  <Badge tone={dday.days <= URGENT_DAYS ? 'error' : 'neutral'}>{getDdayText(dday)}</Badge>
);
