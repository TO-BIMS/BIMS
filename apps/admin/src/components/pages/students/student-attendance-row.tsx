import { Button } from '@repo/ui';

import { AttendanceStatusBadge, ExitResultBadge } from '@/components/ui';
import { ATTENDANCE_STATUS_LABELS } from '@/lib/constants';
import type { StudentAttendanceRecord } from '@/lib/schema/students';
import {
  formatDotDateWithWeekday,
  formatKstDateTime,
  formatKstTime,
  toKstDate,
} from '@/lib/utils/date';

type StudentAttendanceRowProps = {
  record: StudentAttendanceRecord;
  canEdit: boolean;
  /** 하차한 수강생의 출결은 고칠 수 없다 (08번) */
  isDropped: boolean;
  onEdit: () => void;
};

/** 출결 기록 한 줄. 관리자가 적은 사유가 있으면 바로 아래 줄에 모두 보여 준다 */
export const StudentAttendanceRow = ({
  record,
  canEdit,
  isDropped,
  onEdit,
}: StudentAttendanceRowProps) => (
  <>
    <tr className="h-52 border-t-1 border-border-divider text-14 text-text-primary">
      <th scope="row" className="pl-20 text-left font-normal">
        {formatDotDateWithWeekday(toKstDate(record.startAt))}
      </th>
      <td className="text-text-secondary">
        {formatKstTime(record.startAt)} ~ {formatKstTime(record.endAt)}
      </td>
      <td>{record.checkInAt ? formatKstTime(record.checkInAt) : '-'}</td>
      <td>{record.entryResult ? <AttendanceStatusBadge status={record.entryResult} /> : '-'}</td>
      <td>{record.checkOutAt ? formatKstTime(record.checkOutAt) : '-'}</td>
      <td>{record.exitResult ? <ExitResultBadge result={record.exitResult} /> : '-'}</td>
      <td>{record.finalStatus ? <AttendanceStatusBadge status={record.finalStatus} /> : '-'}</td>
      <td className="text-13 text-text-secondary">
        {record.source === 'ADMIN' ? (
          <span className="font-bold text-status-warning-fg">관리자 수정</span>
        ) : (
          (record.source ?? '-')
        )}
      </td>
      {canEdit && (
        <td className="pr-20 text-right">
          <Button
            variant="secondary"
            size="table"
            aria-label={`${formatDotDateWithWeekday(toKstDate(record.startAt))} 출결 수정`}
            disabled={isDropped}
            onClick={onEdit}
          >
            수정
          </Button>
        </td>
      )}
    </tr>
    {record.comments.length > 0 && (
      <tr>
        <td colSpan={canEdit ? 9 : 8} className="px-20 pb-12">
          <ul className="flex flex-col gap-8">
            {record.comments.map(({ from, to, reason, by, at }) => (
              <li
                key={at}
                className="flex items-start gap-12 rounded-sm bg-bg-subtle px-14 py-10 text-13 leading-[18px] text-text-body"
              >
                <strong className="shrink-0 text-text-primary">관리자 {by.name}의 코멘트</strong>
                <span className="min-w-0 flex-1 wrap-anywhere whitespace-pre-wrap">
                  {from ? ATTENDANCE_STATUS_LABELS[from] : '기록 없음'} →{' '}
                  {ATTENDANCE_STATUS_LABELS[to]} · {reason}
                </span>
                <span className="shrink-0 text-text-secondary">{formatKstDateTime(at)}</span>
              </li>
            ))}
          </ul>
        </td>
      </tr>
    )}
  </>
);
