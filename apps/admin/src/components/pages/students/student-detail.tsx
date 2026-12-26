'use client';

import { ErrorState } from '@/components/ui';
import { useStudent } from '@/hooks/students';

import { StudentAccountCard } from './student-account-card';
import { StudentAttendanceCard } from './student-attendance-card';
import { StudentAttendanceSummary } from './student-attendance-summary';
import { StudentHistoryCard } from './student-history-card';
import { StudentInfoCard } from './student-info-card';
import { StudentMemoCard } from './student-memo-card';

type StudentDetailProps = {
  id: string;
  /** 전체 출결 기록의 쪽 번호 */
  attendancePage: number;
};

export const StudentDetail = ({ id, attendancePage }: StudentDetailProps) => {
  const { data: student, isPending, isLoadingError, error, refetch } = useStudent(id);

  if (isPending) return <p className="text-15 text-text-secondary">수강생을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-20">
      <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
        수강생 상세
      </h1>
      <div className="grid grid-cols-[4fr_5fr] items-start gap-20 *:min-w-0">
        <StudentInfoCard student={student} />
        <div className="flex flex-col gap-20">
          <StudentAttendanceSummary student={student} attendancePage={attendancePage} />
          <StudentAccountCard student={student} />
        </div>
      </div>
      <StudentMemoCard memos={student.memos} />
      <StudentAttendanceCard studentId={id} page={attendancePage} />
      <StudentHistoryCard student={student} />
    </div>
  );
};
