'use client';

import { buttonVariants } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { BOARD_REPORT_TARGET_LABELS } from '@/lib/constants';
import type { AdminBoardReport } from '@/lib/schema/board';
import { createBoardReportHref } from '@/lib/utils/board';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { BoardAuthorName } from './board-author-name';
import { ReportStatusBadge } from './report-status-badge';

export const ReportTable = ({ reports }: { reports: AdminBoardReport[] }) => {
  const searchParams = useSearchParams();

  return (
    <div className="overflow-x-auto rounded-lg border-1 border-border-default bg-bg-surface">
      <table className="w-full min-w-1080 table-fixed text-left text-14 text-text-body">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="py-12 pr-12 pl-20">신고 대상</th>
            <th className="w-[11%] px-12 py-12">작성자</th>
            <th className="w-[11%] px-12 py-12">신고자</th>
            <th className="w-[11%] px-12 py-12">신고 시각</th>
            <th className="w-[11%] px-12 py-12">상태</th>
            <th className="w-[11%] px-12 py-12">관리</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="border-t border-border-divider">
              <td className="truncate py-12 pr-12 pl-20 font-bold text-text-primary">
                [{BOARD_REPORT_TARGET_LABELS[report.targetType]}]{' '}
                {report.comment?.content ?? report.post.title}
              </td>
              <td className="truncate px-12 py-12">
                <BoardAuthorName author={report.targetAuthor} />
              </td>
              <td className="truncate px-12 py-12">
                <BoardAuthorName author={report.reporter} />
              </td>
              <td className="px-12 py-12">{formatDotDate(toKstDate(report.createdAt))}</td>
              <td className="px-12 py-12">
                <ReportStatusBadge status={report.status} />
              </td>
              <td className="px-12 py-12">
                <Link
                  href={createBoardReportHref(searchParams, report.id)}
                  className={buttonVariants({ variant: 'secondary', size: 'table' })}
                >
                  검토하기
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
