'use client';

import { buttonVariants } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { ListTable } from '@/components/ui';
import { BOARD_REPORT_TARGET_LABELS } from '@/lib/constants';
import type { AdminBoardReport } from '@/lib/schema/board';
import { createBoardReportHref } from '@/lib/utils/board';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { BoardAuthorName } from './board-author-name';
import { ReportStatusBadge } from './report-status-badge';

export const ReportTable = ({ reports }: { reports: AdminBoardReport[] }) => {
  const searchParams = useSearchParams();

  return (
    <ListTable>
      <thead>
        <tr>
          <th className="py-12 pr-12">신고 대상</th>
          <th className="w-120 px-12 py-12">작성자</th>
          <th className="w-120 px-12 py-12">신고자</th>
          <th className="w-104 px-12 py-12">신고 시각</th>
          <th className="w-104 px-12 py-12">상태</th>
          <th className="w-112 py-12 pr-20 pl-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {reports.map((report) => (
          <tr key={report.id} className="border-t border-border-divider">
            <td className="truncate py-12 pr-12 font-bold text-text-primary">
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
            <td className="py-12 pr-20 pl-12">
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
    </ListTable>
  );
};
