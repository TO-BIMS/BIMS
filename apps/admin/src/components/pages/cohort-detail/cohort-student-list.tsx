'use client';

import { EmptyState } from '@repo/ui';

import { BlockLoading, ErrorState } from '@/components/ui';
import { useCohortMonitor, useCohortStudents } from '@/hooks/cohort-detail';

import { CohortStudentTable } from './cohort-student-table';

export const CohortStudentList = ({ cohortId }: { cohortId: string }) => {
  const { data: students, error, isPending, refetch } = useCohortStudents(cohortId);
  const { data: monitor } = useCohortMonitor(cohortId);

  if (isPending) return <BlockLoading />;
  if (!students) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (students.length === 0) return <EmptyState title="등록된 수강생이 없어요." />;

  const droppedCount = students.filter(({ status }) => status === 'DROPPED').length;

  return (
    <div className="flex flex-col gap-12">
      <p className="text-13 leading-[18px] text-text-secondary">
        {students.length}명{droppedCount > 0 && `(하차 ${droppedCount}명 포함)`} · 이름순
      </p>
      <CohortStudentTable students={students} risks={monitor?.risks ?? []} />
    </div>
  );
};
