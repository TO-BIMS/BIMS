'use client';

import { buttonVariants, CohortBadge } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { StudentStatusBadge } from '@/components/ui';
import type { AdminStudentListItem } from '@/lib/schema/students';
import { createStudentDetailHref } from '@/lib/utils/students';

export const StudentTable = ({ students }: { students: AdminStudentListItem[] }) => {
  const searchParams = useSearchParams();

  return (
    <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <table className="w-full table-fixed text-left text-14 text-text-body">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="w-[20%] py-12 pr-12 pl-20">이름</th>
            <th className="px-12 py-12">이메일</th>
            <th className="w-[18%] px-12 py-12">기수</th>
            <th className="w-[16%] px-12 py-12">상태</th>
            <th className="w-112 py-12 pr-20 pl-12">관리</th>
          </tr>
        </thead>
        <tbody>
          {students.map(({ id, name, email, cohortBadge, status }) => (
            <tr key={id} className="border-t border-border-divider">
              <td className="truncate py-12 pr-12 pl-20 font-bold text-text-primary" title={name}>
                {name}
              </td>
              <td className="truncate px-12 py-12" title={email}>
                {email}
              </td>
              <td className="px-12 py-12">
                <CohortBadge badge={cohortBadge} />
              </td>
              <td className="px-12 py-12">
                <StudentStatusBadge status={status} size="table" />
              </td>
              <td className="py-12 pr-20 pl-12">
                <Link
                  href={createStudentDetailHref(searchParams, id)}
                  aria-label={`${name} 상세 보기`}
                  className={buttonVariants({ variant: 'secondary', size: 'table' })}
                >
                  상세 보기
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
