'use client';

import { Pagination, useModal, type FormDrafts } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type ComponentProps } from 'react';

import { AttendanceEditModal, BlockLoading, ErrorState } from '@/components/ui';
import { useStudentAttendance } from '@/hooks/students';
import type { AdminStudentDetail, StudentAttendanceRecord } from '@/lib/schema/students';
import { toKstDate } from '@/lib/utils/date';
import { createStudentAttendanceHref } from '@/lib/utils/students';

import { StudentAttendanceRow } from './student-attendance-row';

// 쪽을 바꿔도 표를 보던 높이를 유지한다
const PageLink = (props: ComponentProps<typeof Link>) => <Link {...props} scroll={false} />;

type StudentAttendanceCardProps = {
  student: AdminStudentDetail;
  page: number;
  /** 출결 관리 권한. 없으면 "수정" 칸을 숨긴다 */
  canEdit: boolean;
};

export const StudentAttendanceCard = ({ student, page, canEdit }: StudentAttendanceCardProps) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useStudentAttendance(
    student.id,
    page,
  );
  const [editing, setEditing] = useState<StudentAttendanceRecord | null>(null);
  const drafts = useState<FormDrafts>({});
  const editModal = useModal(
    (close) =>
      editing && (
        <AttendanceEditModal
          scheduleId={editing.scheduleId}
          studentId={student.id}
          studentName={student.name}
          date={toKstDate(editing.startAt)}
          finalStatus={editing.finalStatus}
          checkInAt={editing.checkInAt}
          checkOutAt={editing.checkOutAt}
          drafts={drafts}
          onClose={close}
        />
      ),
  );

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

    const { records } = data;
    if (records.data.length === 0) {
      return <p className="text-15 text-text-secondary">출결 기록이 없습니다.</p>;
    }

    return (
      <div className="flex flex-col gap-20">
        <div className="overflow-hidden rounded-md border-1 border-border-default">
          <table className="w-full table-fixed text-left">
            <thead>
              <tr className="h-44 bg-bg-subtle text-13 text-text-secondary">
                <th className="pl-20">날짜</th>
                <th className="w-[13%]">수업 시간</th>
                <th className="w-[9%]">입실 시각</th>
                <th className="w-[10%]">입실 결과</th>
                <th className="w-[9%]">퇴실 시각</th>
                <th className="w-[10%]">퇴실 결과</th>
                <th className="w-[10%]">최종 결과</th>
                <th className="w-[10%]">출처</th>
                {canEdit && (
                  <th className="w-104">
                    <span className="sr-only">수정</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {records.data.map((record) => (
                <StudentAttendanceRow
                  key={record.scheduleId}
                  record={record}
                  canEdit={canEdit}
                  isDropped={student.status === 'DROPPED'}
                  onEdit={() => {
                    setEditing(record);
                    editModal.open();
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          linkComponent={PageLink}
          currentPage={records.page.page}
          totalPages={records.page.totalPages}
          getHref={(next) => createStudentAttendanceHref(searchParams, student.id, next)}
        />
      </div>
    );
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="mb-16 text-17 leading-[26px] font-bold text-text-primary">전체 출결 기록</h2>
      {renderContent()}
      {editModal.modal}
    </section>
  );
};
