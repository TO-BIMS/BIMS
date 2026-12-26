'use client';

import { Pagination } from '@repo/ui';
import Link from 'next/link';

import { ErrorState } from '@/components/ui';
import { useStudents } from '@/hooks/students';
import type { StudentListQuery } from '@/lib/schema/students';
import { redirectToLastPage } from '@/lib/utils/pagination';
import { createStudentHref } from '@/lib/utils/students';

import { StudentEmpty } from './student-empty';
import { StudentTable } from './student-table';

export const StudentsView = ({ query }: { query: StudentListQuery }) => {
  const { data, isPending, isLoadingError, error, refetch } = useStudents(query);

  if (isPending) return <p className="text-15 text-text-secondary">수강생을 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => createStudentHref(query, 'page', String(page));
  redirectToLastPage(data.page, getHref);

  if (data.data.length === 0) {
    const isFiltered = Boolean(query.cohortId || query.status || query.q);
    return <StudentEmpty isFiltered={isFiltered} />;
  }

  return (
    <div className="flex flex-col gap-20">
      <StudentTable students={data.data} />
      <Pagination
        linkComponent={Link}
        currentPage={data.page.page}
        totalPages={data.page.totalPages}
        getHref={getHref}
      />
    </div>
  );
};
