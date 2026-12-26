import { Badge, Button, cn } from '@repo/ui';

import { AttendanceStatusBadge, ExitResultBadge } from '@/components/ui';
import type { AttendanceRow } from '@/lib/schema/attendance';
import { formatKstTime } from '@/lib/utils/date';

type AttendanceRowItemProps = {
  row: AttendanceRow;
  /** 방금 들어온 기록이면 강조한다 */
  isNew: boolean;
  canEdit: boolean;
  onEdit: () => void;
};

export const AttendanceRowItem = ({ row, isNew, canEdit, onEdit }: AttendanceRowItemProps) => (
  <tr
    className={cn(
      'h-52 border-t-1 border-border-divider text-14 text-text-primary',
      isNew && 'bg-bg-brand-subtle',
    )}
  >
    <th
      scope="row"
      className={cn(
        'pr-12 text-left font-bold',
        isNew && 'shadow-[inset_4px_0_0_var(--color-action-primary)]',
      )}
    >
      {row.studentName}
      {isNew && (
        <Badge tone="brand" className="ml-8">
          방금
        </Badge>
      )}
    </th>
    <td>{row.checkInAt ? formatKstTime(row.checkInAt) : '-'}</td>
    <td>
      {row.entryResult ? (
        <AttendanceStatusBadge status={row.entryResult} />
      ) : (
        <Badge size="table">기록 없음</Badge>
      )}
    </td>
    <td>{row.checkOutAt ? formatKstTime(row.checkOutAt) : '-'}</td>
    <td>{row.exitResult ? <ExitResultBadge result={row.exitResult} /> : '-'}</td>
    <td>{row.finalStatus ? <AttendanceStatusBadge status={row.finalStatus} /> : '-'}</td>
    <td className="text-13 text-text-secondary">
      {row.source === 'ADMIN' ? (
        <span className="font-bold text-status-warning-fg">관리자 수정</span>
      ) : (
        (row.source ?? '-')
      )}
    </td>
    <td className="pr-20 text-right">
      <Button
        variant="secondary"
        size="table"
        aria-label={`${row.studentName} 출결 수정`}
        disabled={!canEdit}
        onClick={onEdit}
      >
        수정
      </Button>
    </td>
  </tr>
);
