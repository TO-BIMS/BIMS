import { Button, cn } from '@repo/ui';

import { UNCONFIRMED_REASON_LABELS } from '@/lib/constants';
import type { UnconfirmedItem } from '@/lib/schema/attendance';
import { formatDotDate } from '@/lib/utils/date';

const REASON_COLORS = {
  NO_CHECK_IN: 'text-status-error-fg',
  NO_CHECK_OUT: 'text-status-warning-fg',
} as const;

type UnconfirmedTableProps = {
  items: UnconfirmedItem[];
  onConfirm: (item: UnconfirmedItem) => void;
};

export const UnconfirmedTable = ({ items, onConfirm }: UnconfirmedTableProps) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed text-left">
      <thead>
        <tr className="h-44 bg-bg-subtle text-13 text-text-secondary">
          <th className="px-20">이름</th>
          <th>기수</th>
          <th>수업일</th>
          <th>미확인 사유</th>
          <th>처리</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr
            // 한 수강생이 여러 날 미확인일 수 있어 수업까지 묶는다
            key={`${item.scheduleId}:${item.studentId}`}
            className="h-52 border-t-1 border-border-divider text-14 text-text-primary"
          >
            <th scope="row" className="px-20 text-left font-bold">
              {item.studentName}
            </th>
            <td className="text-text-body">{item.cohortName}</td>
            <td className="text-text-body">{formatDotDate(item.date)}</td>
            <td className={cn('font-bold', REASON_COLORS[item.reason])}>
              {UNCONFIRMED_REASON_LABELS[item.reason]}
            </td>
            <td>
              <Button
                variant="link"
                aria-label={`${item.studentName} ${formatDotDate(item.date)} 출결 확정`}
                onClick={() => onConfirm(item)}
              >
                확정
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
