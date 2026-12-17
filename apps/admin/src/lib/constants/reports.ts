import type { ReportType } from '@repo/db/constants';

import type { ReportExportFormat } from '@/lib/schema/reports';

/** 보고서명 (14번, 화면·파일·감사 로그가 같은 이름) */
export const REPORT_TITLES: Record<ReportType, string> = {
  MONTHLY_ATTENDANCE: '월별 출결 현황',
  ATTENDANCE_RATE: '개인별 출석률',
  DROPOUTS: '하차·중도 이탈 현황',
  ROSTER: '수강생 명단',
};

/** 보고서별 내보내기 허용 형식 (14번 "보고서 4종") */
export const REPORT_ALLOWED_FORMATS: Record<ReportType, readonly ReportExportFormat[]> = {
  MONTHLY_ATTENDANCE: ['PDF', 'XLSX'],
  ATTENDANCE_RATE: ['PDF', 'XLSX'],
  DROPOUTS: ['PDF'],
  ROSTER: ['XLSX'],
};
