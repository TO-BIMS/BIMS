import type { ReportFormValues, ReportRequest } from '@/lib/schema/reports';

import { getMonthDates } from './report-months';

/** 폼의 처음 값. 미리보기에서 돌아왔으면 그때 고른 값을 되살린다 */
export const toReportFormValues = (today: string, request?: ReportRequest): ReportFormValues => {
  const usesDateRange = request?.type === 'ATTENDANCE_RATE' || request?.type === 'DROPOUTS';
  const { from, to } = usesDateRange ? request : getMonthDates(today.slice(0, 7));

  return {
    type: request?.type ?? 'MONTHLY_ATTENDANCE',
    cohortId: request?.cohortId ?? null,
    month: request?.type === 'MONTHLY_ATTENDANCE' ? request.from.slice(0, 7) : null,
    from,
    to,
    format: request?.format ?? 'PDF',
    note: request?.note ?? '',
    maskPhone: request?.maskPhone ?? true,
  };
};

/** 검증을 통과한 폼 값 → 내보내기 요청 */
export const toReportRequest = (values: ReportFormValues, today: string): ReportRequest => {
  const { type, cohortId, month, from, to, format, note, maskPhone } = values;
  const request = { type, cohortId: cohortId!, format, note: note || undefined };

  if (type === 'MONTHLY_ATTENDANCE') return { ...request, ...getMonthDates(month!) };
  // 수강생 명단은 기간으로 거르지 않아 오늘을 보낸다 (14번)
  if (type === 'ROSTER') return { ...request, from: today, to: today, maskPhone };
  return { ...request, from, to };
};
