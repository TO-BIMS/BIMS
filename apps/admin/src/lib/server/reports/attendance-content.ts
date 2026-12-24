import type { AttendanceFinalStatus } from '@repo/db/constants';
import { utcToKstDate } from '@repo/utils';

import type { RiskReason } from '@/lib/constants';
import type { OperationSettings } from '@/lib/schema/settings';
import { averageAttendanceRate, getRiskReasons, summarizeAttendance } from '@/lib/utils/attendance';

import { formatPercent, type ReportContent, type ReportTable } from './report-data';

/** 수강생 한 명의 수업별 최종 결과. statuses는 classes와 같은 순서이고, 하차한 수강생은 하차 전 수업까지라 더 짧다 */
export type AttendanceReportStudent = {
  name: string;
  dropped: boolean;
  statuses: AttendanceFinalStatus[];
};
type AttendanceInput = { classes: { startAt: Date }[]; students: AttendanceReportStudent[] };

const SYMBOLS: Record<AttendanceFinalStatus, string> = {
  PRESENT: '○',
  LATE: '△',
  EARLY_LEAVE: '▽',
  ABSENT: '×',
  EXCUSED: '◎',
  UNCONFIRMED: '?',
};
const RISK_LABELS: Record<RiskReason, string> = {
  LOW_RATE: '출석률',
  CONSECUTIVE_ABSENCE: '연속 결석',
  LATE_COUNT: '누적 지각',
};
const COUNT_HEADERS = ['출석', '지각', '조퇴', '결석', '공결', '미확인'];

const toCounts = (statuses: AttendanceFinalStatus[]) => {
  const sum = summarizeAttendance(statuses);
  return [sum.present, sum.late, sum.earlyLeave, sum.absent, sum.excused, sum.unconfirmed];
};

const averageRate = (students: AttendanceReportStudent[]) =>
  averageAttendanceRate(
    students.map(({ statuses }) => summarizeAttendance(statuses).attendanceRate),
  );

const commonMetrics = ({ classes, students }: AttendanceInput) => [
  { label: '대상 인원', value: `${students.length}명` },
  { label: '수업일수', value: `${classes.length}일` },
  { label: '평균 출석률', value: formatPercent(averageRate(students)) },
];

const toMonthTable = (month: string, { classes, students }: AttendanceInput): ReportTable => {
  const dates = classes.map((item) => utcToKstDate(item.startAt));
  const indexes = dates.flatMap((date, index) => (date.startsWith(month) ? [index] : []));
  return {
    title: `${month.slice(0, 4)}년 ${Number(month.slice(5))}월`,
    newPage: !dates[0]!.startsWith(month),
    columns: [
      { header: '이름', width: 14 },
      ...indexes.map((index) => ({ header: String(Number(dates[index]!.slice(8))), width: 4 })),
      ...COUNT_HEADERS.map((header) => ({ header, width: 7 })),
    ],
    rows: students.map(({ name, statuses }) => {
      const symbols = indexes.map((index) => (statuses[index] ? SYMBOLS[statuses[index]] : ''));
      const monthStatuses = statuses.filter((_, index) => indexes.includes(index));
      return [name, ...symbols, ...toCounts(monthStatuses)];
    }),
    footnote: '○ 출석  △ 지각  ▽ 조퇴  × 결석  ◎ 공결  ? 미확인',
  };
};

/** 월별 출결 현황: 수업이 있는 날만 열로, 달마다 표 하나 */
export const buildMonthlyAttendance = (input: AttendanceInput): ReportContent => {
  const months = [...new Set(input.classes.map((item) => utcToKstDate(item.startAt).slice(0, 7)))];
  let unconfirmed = 0;
  for (const { statuses } of input.students) {
    unconfirmed += summarizeAttendance(statuses).unconfirmed;
  }
  return {
    metrics: [...commonMetrics(input), { label: '미확인 건수', value: `${unconfirmed}건` }],
    tables:
      months.length === 0
        ? [{ title: '출결 현황', columns: [{ header: '이름', width: 14 }], rows: [] }]
        : months.map((month) => toMonthTable(month, input)),
  };
};

/** 개인별 출석률: 기준 미달은 보고 기간 안의 수업만으로 판정하고 하차한 수강생은 뺀다 */
export const buildAttendanceRate = (
  input: AttendanceInput,
  settings: OperationSettings,
): ReportContent => {
  let riskCount = 0;
  const rows = input.students.map(({ name, dropped, statuses }) => {
    const { classDays, attendanceRate } = summarizeAttendance(statuses);
    const reasons = dropped ? [] : getRiskReasons(statuses, settings);
    if (reasons.length > 0) riskCount += 1;
    const risk = reasons.map((reason) => RISK_LABELS[reason]).join(', ') || '-';
    return [name, classDays, ...toCounts(statuses), attendanceRate ?? '-', risk];
  });
  return {
    metrics: [...commonMetrics(input), { label: '기준 미달 인원', value: `${riskCount}명` }],
    tables: [
      {
        title: '수강생별 출석률',
        columns: [
          { header: '이름', width: 14 },
          { header: '수업일수', width: 9 },
          ...COUNT_HEADERS.map((header) => ({ header, width: 7 })),
          { header: '출석률', width: 9, percent: true },
          { header: '기준 미달', width: 20 },
        ],
        rows,
        // SPEC: 14 PM 결정(2026-12-17) 대시보드와 결과가 다를 수 있어 판정 범위를 적는다
        footnote: '보고 기간 안의 수업으로 판정',
      },
    ],
  };
};
