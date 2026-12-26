import type { ReportExport } from '@/lib/schema/reports';
import { formatDotDate } from '@/lib/utils/date';

/** 내보내기 기록의 기간. 수강생 명단은 기간이 없다 */
export const formatReportPeriod = ({
  type,
  periodFrom,
  periodTo,
}: Pick<ReportExport, 'type' | 'periodFrom' | 'periodTo'>) => {
  if (type === 'ROSTER') return null;

  // 월별 출결 현황은 달만 적는다. 한 달 제한 전에 남긴 기록은 여러 달일 수 있다
  const length = type === 'MONTHLY_ATTENDANCE' ? 7 : 10;
  const from = formatDotDate(periodFrom.slice(0, length));
  const to = formatDotDate(periodTo.slice(0, length));
  return length === 7 && from === to ? from : `${from} ~ ${to}`;
};
