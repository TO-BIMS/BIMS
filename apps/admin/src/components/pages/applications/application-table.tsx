'use client';

import { buttonVariants, CohortBadge } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import type { AdminApplicationListItem } from '@/lib/schema/applications';
import { createApplicationDetailHref } from '@/lib/utils/applications';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { ApplicationStatusBadge } from './application-status-badge';

const getPortfolioLabel = ({ hasPortfolio, status }: AdminApplicationListItem) => {
  if (!hasPortfolio) return '없음';
  return status === 'SUBMITTED' || status === 'REVIEWING' ? '있음' : '파일 삭제됨';
};

export const ApplicationTable = ({
  applications,
}: {
  applications: AdminApplicationListItem[];
}) => {
  const searchParams = useSearchParams();

  return (
    <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
      <table className="w-full table-fixed text-left text-14 text-text-body">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="w-[15%] py-12 pr-12 pl-20">이름</th>
            <th className="px-12 py-12">이메일</th>
            <th className="w-[12%] px-12 py-12">기수</th>
            <th className="w-[12%] px-12 py-12">신청일</th>
            {/* 배지 72·버튼 80 + 좌우 여백 */}
            <th className="w-96 px-12 py-12">상태</th>
            <th className="w-[12%] px-12 py-12">포트폴리오</th>
            <th className="w-112 py-12 pr-20 pl-12">관리</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application.id} className="border-t border-border-divider">
              <td
                className="truncate py-12 pr-12 pl-20 font-bold text-text-primary"
                title={application.name}
              >
                {application.name}
              </td>
              <td className="truncate px-12 py-12" title={application.email}>
                {application.email}
              </td>
              <td className="px-12 py-12">
                <CohortBadge badge={application.cohortName} />
              </td>
              <td className="px-12 py-12">{formatDotDate(toKstDate(application.createdAt))}</td>
              <td className="px-12 py-12">
                <ApplicationStatusBadge status={application.status} size="table" />
              </td>
              <td className="px-12 py-12">{getPortfolioLabel(application)}</td>
              <td className="py-12 pr-20 pl-12">
                <Link
                  href={createApplicationDetailHref(searchParams, application.id)}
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
