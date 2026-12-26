import 'server-only';

import { utcToKstDate } from '@repo/utils';

import type { WeekBlock } from '@/lib/schema/dashboard';
import { listSchedules } from '@/lib/server/schedules';
import { getWeekRange } from '@/lib/utils/date';

/** 15번 `WeekBlock`: 이번 주(월~일, KST) 주요 일정. 문구는 캘린더의 주요 일정 그대로 */
export const getWeekBlock = async (now: Date): Promise<WeekBlock> => {
  const { from, to } = getWeekRange(utcToKstDate(now));
  const schedules = await listSchedules({ from, to });
  return {
    from,
    to,
    items: schedules.map(
      ({ startAt, type, title, cohortId, cohortName, cohortBadge, canceledAt }) => {
        const date = utcToKstDate(new Date(startAt));
        return {
          date: date < from ? from : date,
          type,
          title,
          cohortId,
          cohortName,
          cohortBadge,
          // SPEC: 15 PM 결정(2026-12-18) 직접 휴강한 수업은 제목을 바꾸지 않고 휴강 시각을 넘긴다
          canceledAt: type === 'CLASS' ? canceledAt : null,
        };
      },
    ),
  };
};
