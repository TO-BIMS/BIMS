'use client';

import { Badge, buttonVariants, CohortBadge } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ListTable } from '@/components/ui';
import type { AdminApplicationListItem } from '@/lib/schema/applications';
import { createApplicationDetailHref } from '@/lib/utils/applications';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { ApplicationStatusBadge } from './application-status-badge';

/** 확정 대기인데 초대가 만료됐거나 메일이 가지 않았으면 그 문제를 대신 보여 준다 (05번) */
// SPEC: 05 상태 칸의 뱃지는 하나만 (2026-12-27 PM 결정)
const renderStatusBadge = ({ status, invite }: AdminApplicationListItem) => {
  if (status === 'ACCEPTED' && invite?.state === 'EXPIRED') {
    return (
      <Badge tone="error" size="table">
        초대 만료
      </Badge>
    );
  }
  if (status === 'ACCEPTED' && invite?.emailFailed) {
    return (
      <Badge tone="error" size="table">
        메일 미전송
      </Badge>
    );
  }
  return <ApplicationStatusBadge status={status} size="table" />;
};

type ApplicationTableProps = { applications: AdminApplicationListItem[] };

export const ApplicationTable = ({ applications }: ApplicationTableProps) => {
  const searchParams = useSearchParams();

  return (
    <ListTable className="whitespace-nowrap [&>table]:table-auto">
      <thead>
        <tr>
          <th className="w-[20%] py-12 pr-12">이름</th>
          <th className="w-[40%] px-12 py-12">이메일</th>
          <th className="w-[10%] px-12 py-12">기수</th>
          <th className="w-[10%] px-12 py-12">신청일</th>
          <th className="w-[10%] px-12 py-12">상태</th>
          <th className="w-[10%] py-12 pr-20 pl-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {applications.map((application) => (
          <tr key={application.id} className="border-t border-border-divider">
            <td
              className="max-w-0 truncate py-12 pr-12 font-bold text-text-primary"
              title={application.name}
            >
              {application.name}
            </td>
            <td className="max-w-0 truncate px-12 py-12" title={application.email}>
              {application.email}
            </td>
            <td className="px-12 py-12">
              <CohortBadge badge={application.cohortBadge} size="table" />
            </td>
            <td className="px-12 py-12">{formatDotDate(toKstDate(application.createdAt))}</td>
            <td className="px-12 py-12">{renderStatusBadge(application)}</td>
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
    </ListTable>
  );
};
