import { Button } from '@repo/ui';

import { BOARD_REPORT_TARGET_LABELS, WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminBoardReport } from '@/lib/schema/board';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

import { ReportStatusBadge } from './report-status-badge';

type ReportTableProps = {
  reports: AdminBoardReport[];
  onReview: (report: AdminBoardReport) => void;
};

export const ReportTable = ({ reports, onReview }: ReportTableProps) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed text-left text-14 text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="w-280 px-12 py-12">신고 대상</th>
          <th className="px-12 py-12">작성자</th>
          <th className="px-12 py-12">신고자</th>
          <th className="w-280 px-12 py-12">신고 사유</th>
          <th className="px-12 py-12">신고 시각</th>
          <th className="px-12 py-12">상태</th>
          <th className="px-12 py-12">관리</th>
        </tr>
      </thead>
      <tbody>
        {reports.map((report) => (
          <tr key={report.id} className="border-t border-border-divider">
            <td className="truncate px-12 py-12 font-bold text-text-primary">
              [{BOARD_REPORT_TARGET_LABELS[report.targetType]}]{' '}
              {report.comment?.content ?? report.post.title}
            </td>
            <td className="truncate px-12 py-12">
              {report.targetAuthor.withdrawn
                ? WITHDRAWN_MEMBER_LABEL
                : report.targetAuthor.nickname}
            </td>
            <td className="truncate px-12 py-12">
              {report.reporter.withdrawn ? WITHDRAWN_MEMBER_LABEL : report.reporter.nickname}
            </td>
            <td className="truncate px-12 py-12">{report.reason}</td>
            <td className="px-12 py-12">{formatDotDate(toKstDate(report.createdAt))}</td>
            <td className="px-12 py-12">
              <ReportStatusBadge status={report.status} />
            </td>
            <td className="px-12 py-12">
              <Button
                variant="secondary"
                size="sm"
                className="whitespace-nowrap"
                onClick={() => onReview(report)}
              >
                검토하기
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
