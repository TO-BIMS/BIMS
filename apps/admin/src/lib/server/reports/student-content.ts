import type { StudentDoc } from '@repo/db';
import type { StudentGender, StudentStatus } from '@repo/db/constants';
import { utcToKstDate } from '@repo/utils';

import { formatPercent, type ReportContent } from './report-data';

export type ReportStudent = Pick<
  StudentDoc,
  'name' | 'email' | 'phone' | 'gender' | 'status' | 'userId' | 'drop'
>;

const STATUS_LABELS: Record<StudentStatus, string> = {
  ENROLLED: '재적',
  ON_LEAVE: '휴학',
  COMPLETED: '수료',
  DROPPED: '하차',
};
const GENDER_LABELS: Record<StudentGender, string> = { MALE: '남', FEMALE: '여' };

const formatPhone = (phone: string | null | undefined, mask: boolean) => {
  if (!phone) return '-';
  const digits = phone.replace(/\D/g, '');
  const middle = mask ? '****' : digits.slice(3, -4);
  return `${digits.slice(0, 3)}-${middle}-${digits.slice(-4)}`;
};

/** 하차·중도 이탈 현황. 개강 전 취소(PRE_START)는 숫자에서 빼고 별도 표에만 적는다 */
export const buildDropouts = (
  students: ReportStudent[],
  { capacity, from, to }: { capacity: number; from: string; to: string },
): ReportContent => {
  // 복귀한 수강생은 drop 기록이 남아 있어도 status가 DROPPED가 아니다
  const dropped = students.flatMap(({ name, status, drop }) =>
    status === 'DROPPED' && drop
      ? [{ name, type: drop.type, reason: drop.reason, date: utcToKstDate(drop.droppedAt) }]
      : [],
  );
  dropped.sort((a, b) => a.date.localeCompare(b.date));
  // SPEC: 14 PM 결정(2026-12-17) 취소 표는 보고 기간과 관계없이 기수 전체, 하차는 기간 안만
  const preStart = dropped.filter((item) => item.type === 'PRE_START');
  const dropouts = dropped.filter(
    (item) => item.type === 'DROP_OUT' && item.date >= from && item.date <= to,
  );
  const registered = students.length - preStart.length;
  const rate = registered === 0 ? null : (dropouts.length / registered) * 100;

  const reasons = new Map<string, number>();
  for (const { reason } of dropouts) {
    reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  }

  return {
    metrics: [
      { label: '정원', value: `${capacity}명` },
      { label: '등록 인원', value: `${registered}명` },
      { label: '하차 인원', value: `${dropouts.length}명` },
      { label: '하차율', value: formatPercent(rate) },
    ],
    tables: [
      {
        title: '사유별 집계',
        columns: [
          { header: '사유', width: 50 },
          { header: '인원', width: 10 },
        ],
        rows: [...reasons].sort((a, b) => b[1] - a[1]),
      },
      {
        title: '하차자 목록',
        columns: [
          { header: '이름', width: 14 },
          { header: '일자', width: 12 },
          { header: '구분', width: 12 },
          { header: '사유', width: 40 },
        ],
        rows: dropouts.map((item) => [item.name, item.date, '하차', item.reason]),
      },
      {
        title: '개강 전 취소 (기수 전체)',
        columns: [
          { header: '이름', width: 14 },
          { header: '일자', width: 12 },
          { header: '사유', width: 40 },
        ],
        rows: preStart.map((item) => [item.name, item.date, item.reason]),
      },
    ],
  };
};

/** 수강생 명단: 만드는 시점의 상태. 보고 기간으로 거르지 않는다 */
export const buildRoster = (students: ReportStudent[], maskPhone: boolean): ReportContent => {
  const active = students.filter((student) => student.status !== 'DROPPED');
  const countOf = (status: StudentStatus) =>
    `${active.filter((student) => student.status === status).length}명`;
  return {
    metrics: [
      { label: '전체', value: `${active.length}명` },
      { label: '재적', value: countOf('ENROLLED') },
      { label: '휴학', value: countOf('ON_LEAVE') },
      { label: '수료', value: countOf('COMPLETED') },
      { label: '인증 인원', value: `${active.filter((student) => student.userId).length}명` },
    ],
    tables: [
      {
        title: '수강생 명단',
        columns: [
          { header: '이름', width: 14 },
          { header: '이메일', width: 32 },
          { header: '전화번호', width: 16 },
          { header: '성별', width: 7 },
          { header: '상태', width: 8 },
          { header: '인증 여부', width: 10 },
        ],
        rows: active.map((student) => [
          student.status === 'ON_LEAVE' ? `${student.name} (휴학)` : student.name,
          student.email,
          formatPhone(student.phone, maskPhone),
          student.gender ? GENDER_LABELS[student.gender] : '-',
          STATUS_LABELS[student.status],
          student.userId ? '인증' : '미인증',
        ]),
      },
    ],
  };
};
