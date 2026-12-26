'use client';

import { Badge, buttonVariants, CohortBadge } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import type { AdminApplicationListItem } from '@/lib/schema/applications';
import { createApplicationDetailHref } from '@/lib/utils/applications';
import { diffIsoDates, formatDotDate, toKstDate } from '@/lib/utils/date';

import { ApplicationStatusBadge } from './application-status-badge';

const getPortfolioLabel = ({ hasPortfolio, status }: AdminApplicationListItem) => {
  if (!hasPortfolio) return '없음';
  return status === 'SUBMITTED' || status === 'REVIEWING' ? '있음' : '파일 삭제됨';
};

/** 확정 대기 줄에 하나만 더 보여 준다: 초대 만료 → 메일 미전송 → 승인 후 지난 날 (05번) */
const renderAcceptanceMark = (
  { status, invite, decidedAt }: AdminApplicationListItem,
  today: string,
) => {
  if (status !== 'ACCEPTED') return null;
  if (invite?.state === 'EXPIRED') {
    return (
      <Badge tone="error" size="md">
        초대 만료
      </Badge>
    );
  }
  if (invite?.emailFailed) {
    return (
      <Badge tone="error" size="md">
        메일 미전송
      </Badge>
    );
  }
  if (!decidedAt) return null;
  const days = diffIsoDates(toKstDate(decidedAt), today);
  return (
    <span className="text-13 whitespace-nowrap text-text-secondary">
      {days > 0 ? `승인 후 ${days}일` : '오늘 승인'}
    </span>
  );
};

type ApplicationTableProps = {
  applications: AdminApplicationListItem[];
  /** 서버 기준 오늘 (KST, YYYY-MM-DD) */
  today: string;
};

export const ApplicationTable = ({ applications, today }: ApplicationTableProps) => {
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
            {/* 배지 72 + 6 + "메일 미전송" 배지, 버튼 80 + 좌우 여백 */}
            <th className="w-192 px-12 py-12">상태</th>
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
                <CohortBadge badge={application.cohortBadge} />
              </td>
              <td className="px-12 py-12">{formatDotDate(toKstDate(application.createdAt))}</td>
              <td className="px-12 py-12">
                <div className="flex items-center gap-6">
                  <ApplicationStatusBadge status={application.status} size="table" />
                  {renderAcceptanceMark(application, today)}
                </div>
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
