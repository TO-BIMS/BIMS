import type { ReportType } from '@repo/db/constants';

export type ReportColumn = {
  header: string;
  /** PDF 열 너비 비율, Excel 열 너비(글자 수) */
  width: number;
  /** 출석률 열: 숫자로 두고 "85.0%"로 보여 준다 */
  percent?: boolean;
};

export type ReportTable = {
  title: string;
  columns: ReportColumn[];
  rows: (string | number)[][];
  footnote?: string;
  /** PDF에서 새 페이지로 시작 (월별 출결: 달마다) */
  newPage?: boolean;
};

/** 보고서 내용. PDF·XLSX가 이 값만 그리므로 두 파일의 숫자가 같다 (14번) */
export type ReportData = {
  type: ReportType;
  title: string;
  courseName: string;
  cohortName: string;
  from: string;
  to: string;
  authorName: string;
  createdAt: Date;
  metrics: { label: string; value: string }[];
  tables: ReportTable[];
  note: string;
};

export type ReportContent = Pick<ReportData, 'metrics' | 'tables'>;

/** 출석률·하차율 표시. 나눌 수가 0이었으면 "-" */
export const formatPercent = (rate: number | null) => (rate === null ? '-' : `${rate.toFixed(1)}%`);
