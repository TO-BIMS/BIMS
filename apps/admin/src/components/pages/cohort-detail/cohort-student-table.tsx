import type { StudentStatus } from '@repo/db/constants';
import { Badge, type BadgeProps } from '@repo/ui';

import { STUDENT_STATUS_LABELS } from '@/lib/constants';
import type { CohortStudent } from '@/lib/schema/cohort-detail';
import type { RiskStudent } from '@/lib/schema/dashboard';

const STATUS_TONES: Record<StudentStatus, BadgeProps['tone']> = {
  ENROLLED: 'present',
  ON_LEAVE: 'warning',
  COMPLETED: 'brand',
  DROPPED: 'error',
};

type CohortStudentTableProps = {
  students: CohortStudent[];
  /** 모니터링의 위험 신호 명단. 걸린 항목만 색을 넣고 여기서 다시 판정하지 않는다 */
  risks: RiskStudent[];
};

export const CohortStudentTable = ({ students, risks }: CohortStudentTableProps) => {
  const reasonsById = new Map(risks.map(({ studentId, reasons }) => [studentId, reasons]));

  return (
    <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <table className="w-full table-fixed text-left text-14 text-text-body">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="py-12 pr-12 pl-20">이름</th>
            <th className="w-112 px-12 py-12">상태</th>
            <th className="w-112 px-12 py-12">인증</th>
            <th className="w-[20%] px-12 py-12">누적 출석률</th>
            <th className="w-[20%] px-12 py-12">누적 지각</th>
            <th className="w-[15%] py-12 pr-20 pl-12">위험 신호</th>
          </tr>
        </thead>
        <tbody>
          {students.map(({ id, name, status, linked, attendanceRate, lateCount, isRisk }) => {
            const reasons = reasonsById.get(id) ?? [];
            return (
              <tr key={id} className="border-t border-border-divider">
                <td className="truncate py-10 pr-12 pl-20 font-bold text-text-primary" title={name}>
                  {name}
                </td>
                <td className="px-12 py-10">
                  <Badge tone={STATUS_TONES[status]} size="table">
                    {STUDENT_STATUS_LABELS[status]}
                  </Badge>
                </td>
                <td className="px-12 py-10">
                  <Badge tone={linked ? 'brand' : 'neutral'} size="table">
                    {linked ? '인증' : '미인증'}
                  </Badge>
                </td>
                {/* SPEC: 19 PM 결정(2026-12-24) 출석률이 없으면 지각도 비운다 */}
                <td
                  className={
                    reasons.includes('LOW_RATE')
                      ? 'px-12 py-10 text-status-error-fg'
                      : 'px-12 py-10'
                  }
                >
                  {attendanceRate !== null && `${attendanceRate}%`}
                </td>
                <td
                  className={
                    reasons.includes('LATE_COUNT')
                      ? 'px-12 py-10 text-status-caution-fg'
                      : 'px-12 py-10'
                  }
                >
                  {attendanceRate !== null && `${lateCount}회`}
                </td>
                <td className="py-10 pr-20 pl-12">
                  {isRisk && (
                    <Badge tone="error" size="table">
                      위험
                    </Badge>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
