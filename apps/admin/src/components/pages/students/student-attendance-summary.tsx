'use client';

import { cn, CohortBadge } from '@repo/ui';

import { BlockLoading, ErrorState } from '@/components/ui';
import { useStudentAttendance } from '@/hooks/students';
import type { AdminStudentDetail } from '@/lib/schema/students';

type StudentAttendanceSummaryProps = { student: AdminStudentDetail; attendancePage: number };

export const StudentAttendanceSummary = ({
  student,
  attendancePage,
}: StudentAttendanceSummaryProps) => {
  const { data, isPending, isLoadingError, error, refetch } = useStudentAttendance(
    student.id,
    attendancePage,
  );

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

    const { summary } = data;
    if (!summary) {
      return (
        <p className="rounded-md bg-bg-subtle px-18 py-16 text-14 leading-[20px] text-text-body">
          개강 전 취소한 수강생은 출석률을 계산하지 않습니다.
        </p>
      );
    }

    const counts = [
      { label: '수업일수', value: summary.classDays },
      { label: '출석', value: summary.present },
      { label: '지각', value: summary.late },
      { label: '조퇴', value: summary.earlyLeave },
      { label: '결석', value: summary.absent },
      { label: '공결', value: summary.excused },
      { label: '미확인', value: summary.unconfirmed },
    ];
    return (
      <>
        <dl className="flex items-end justify-between gap-12 rounded-md bg-bg-subtle px-20 py-16">
          <div>
            <dt className="text-13 leading-[18px] font-bold text-text-secondary">출석률</dt>
            <dd className="font-heading text-32 leading-[40px] font-bold text-text-primary">
              {summary.attendanceRate === null ? '-' : `${summary.attendanceRate}%`}
            </dd>
          </div>
          {counts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-13 leading-[18px] font-bold whitespace-nowrap text-text-secondary">
                {label}
              </dt>
              <dd
                className={cn(
                  'font-heading text-18 leading-[28px] font-bold text-text-primary',
                  label === '결석' && value > 0 && 'text-status-error-fg',
                )}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 text-12 leading-[18px] text-text-secondary">
          출석률 = (수업일수 − 결석 − (지각 + 조퇴) ÷ 3의 몫) ÷ 수업일수 · 공결은 출석, 미확인은
          결석으로 계산합니다.
        </p>
      </>
    );
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <div className="mb-16 flex items-center justify-between">
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">출결 요약</h2>
        <div className="flex items-center gap-8 text-13 text-text-secondary">
          <CohortBadge badge={student.cohortBadge} />
          {/* 하차한 수강생은 하차 시점까지만 센다 */}
          {student.status !== 'DROPPED' && '개강일 ~ 어제'}
        </div>
      </div>
      {renderContent()}
    </section>
  );
};
