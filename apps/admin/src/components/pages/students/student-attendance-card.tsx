'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ComponentProps } from 'react';

import { BlockLoading, ErrorState } from '@/components/ui';
import { useStudentAttendance } from '@/hooks/students';
import { createStudentAttendanceHref } from '@/lib/utils/students';

import { StudentAttendanceRow } from './student-attendance-row';

// 쪽을 바꿔도 표를 보던 높이를 유지한다
const PageLink = (props: ComponentProps<typeof Link>) => <Link {...props} scroll={false} />;

export const StudentAttendanceCard = ({ studentId, page }: { studentId: string; page: number }) => {
  const searchParams = useSearchParams();
  const { data, isPending, isLoadingError, error, refetch } = useStudentAttendance(studentId, page);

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
                <th className="px-20">날짜</th>
                <th className="w-[14%]">수업 시간</th>
                <th className="w-[10%]">입실 시각</th>
                <th className="w-[11%]">입실 결과</th>
                <th className="w-[10%]">퇴실 시각</th>
                <th className="w-[11%]">퇴실 결과</th>
                <th className="w-[11%]">최종 결과</th>
                <th className="w-[13%]">출처</th>
              </tr>
            </thead>
            <tbody>
              {records.data.map((record) => (
                <StudentAttendanceRow key={record.scheduleId} record={record} />
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          linkComponent={PageLink}
          currentPage={records.page.page}
          totalPages={records.page.totalPages}
          getHref={(next) => createStudentAttendanceHref(searchParams, studentId, next)}
        />
      </div>
    );
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="mb-16 text-17 leading-[26px] font-bold text-text-primary">전체 출결 기록</h2>
      {renderContent()}
    </section>
  );
};
