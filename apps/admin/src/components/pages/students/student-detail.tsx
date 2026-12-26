'use client';

import { EmailResultNotice, ErrorState, HistoryCard } from '@/components/ui';
import { useAdminMe } from '@/hooks/admin-users';
import { useResendStudentInvite, useStudent } from '@/hooks/students';
import { createStudentHistory } from '@/lib/utils/students';

import { StudentAccountCard } from './student-account-card';
import { StudentAttendanceCard } from './student-attendance-card';
import { StudentAttendanceSummary } from './student-attendance-summary';
import { StudentDropActions } from './student-drop-actions';
import { StudentInfoCard } from './student-info-card';
import { StudentMemoCard } from './student-memo-card';

type StudentDetailProps = {
  id: string;
  /** 전체 출결 기록의 쪽 번호 */
  attendancePage: number;
};

export const StudentDetail = ({ id, attendancePage }: StudentDetailProps) => {
  const { data: student, isPending, isLoadingError, error, refetch } = useStudent(id);
  const resend = useResendStudentInvite(id);
  const { data: me } = useAdminMe();
  const canEdit = me?.permissions.includes('STUDENTS_EDIT') ?? false;

  if (isPending) return <p className="text-15 text-text-secondary">수강생을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-20">
      <div className="flex min-h-46 items-center justify-between">
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          수강생 상세
        </h1>
        {canEdit && <StudentDropActions student={student} />}
      </div>
      {resend.data && !student.member && student.status !== 'DROPPED' && (
        <EmailResultNotice type="resend" email={resend.data.email} />
      )}
      <div className="grid grid-cols-[4fr_5fr] items-start gap-20 *:min-w-0">
        <StudentInfoCard student={student} canEdit={canEdit} />
        <div className="flex flex-col gap-20">
          <StudentAttendanceSummary student={student} attendancePage={attendancePage} />
          <StudentAccountCard student={student} canEdit={canEdit} resend={resend} />
        </div>
      </div>
      <StudentMemoCard student={student} canEdit={canEdit} />
      <StudentAttendanceCard
        student={student}
        page={attendancePage}
        canEdit={me?.permissions.includes('ATTENDANCE') ?? false}
      />
      <HistoryCard title="이력" entries={createStudentHistory(student)} />
    </div>
  );
};
