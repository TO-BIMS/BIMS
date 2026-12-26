'use client';

import { EmptyState } from '@repo/ui';

import { BlockLoading, ErrorState } from '@/components/ui';
import { useCohortMonitor, useCohortStudents } from '@/hooks/cohort-detail';

import { CohortStudentTable } from './cohort-student-table';

type CohortStudentListProps = { cohortId: string; canViewStudents: boolean };

export const CohortStudentList = ({ cohortId, canViewStudents }: CohortStudentListProps) => {
  const { data: students, error, isPending, refetch } = useCohortStudents(cohortId);
  const { data: monitor } = useCohortMonitor(cohortId);

  if (isPending) return <BlockLoading />;
  if (!students) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (students.length === 0) return <EmptyState title="등록된 수강생이 없습니다." />;

  const droppedCount = students.filter(({ status }) => status === 'DROPPED').length;

  return (
    <div className="flex flex-col gap-12">
      <div className="flex justify-between text-13 leading-[18px] text-text-secondary">
        <p>
          {students.length}명{droppedCount > 0 && `(하차 ${droppedCount}명 포함)`} · 이름순
        </p>
        {canViewStudents && <p>이메일과 전화번호는 수강생 상세에서 볼 수 있습니다.</p>}
      </div>
      <CohortStudentTable
        students={students}
        risks={monitor?.risks ?? []}
        canViewStudents={canViewStudents}
      />
    </div>
  );
};
