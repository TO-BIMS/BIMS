import { Badge, buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { StudentStatusBadge } from '@/components/ui';
import type { CohortStudent } from '@/lib/schema/cohort-detail';
import type { RiskStudent } from '@/lib/schema/dashboard';

type CohortStudentTableProps = {
  students: CohortStudent[];
  /** 모니터링의 위험 신호 명단. 걸린 항목만 색을 넣고 여기서 다시 판정하지 않는다 */
  risks: RiskStudent[];
  /** STUDENTS_VIEW 권한. 없으면 수강생 상세로 가는 버튼을 숨긴다 (21번) */
  canViewStudents: boolean;
};

export const CohortStudentTable = ({
  students,
  risks,
  canViewStudents,
}: CohortStudentTableProps) => {
  const reasonsById = new Map(risks.map(({ studentId, reasons }) => [studentId, reasons]));

  return (
    <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <table className="w-full table-fixed text-left text-14 text-text-body">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="py-12 pr-12 pl-20">이름</th>
            <th className="w-112 px-12 py-12">상태</th>
            <th className="w-[20%] px-12 py-12">누적 출석률</th>
            <th className="w-[20%] px-12 py-12">누적 지각</th>
            <th className="w-[15%] py-12 pr-20 pl-12">위험 신호</th>
            {canViewStudents && <th className="w-112 py-12 pr-20 pl-12">관리</th>}
          </tr>
        </thead>
        <tbody>
          {students.map(({ id, name, status, attendanceRate, lateCount, isRisk }) => {
            const reasons = reasonsById.get(id) ?? [];
            return (
              <tr key={id} className="border-t border-border-divider">
                <td className="truncate py-10 pr-12 pl-20 font-bold text-text-primary" title={name}>
                  {name}
                </td>
                <td className="px-12 py-10">
                  <StudentStatusBadge status={status} size="table" />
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
                {canViewStudents && (
                  <td className="py-10 pr-20 pl-12">
                    <Link
                      href={`/students/${id}`}
                      aria-label={`${name} 상세 보기`}
                      className={buttonVariants({ variant: 'secondary', size: 'table' })}
                    >
                      상세 보기
                    </Link>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
