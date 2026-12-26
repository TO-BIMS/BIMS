import { Notice } from '@repo/ui';

import { ATTENDANCE_STATUS_LABELS } from '@/lib/constants';
import type { AttendanceRow } from '@/lib/schema/attendance';
import { formatKstTime } from '@/lib/utils/date';

/** 방금 들어온 QR 스캔 안내. 퇴실 시각이 있으면 퇴실 스캔이다 */
export const NewScanNotice = ({ row }: { row: AttendanceRow }) => {
  const details = [row.studentName];
  if (row.checkOutAt) {
    details.push(`퇴실 ${formatKstTime(row.checkOutAt)}`);
    if (row.exitResult === 'EARLY_LEAVE') details.push(ATTENDANCE_STATUS_LABELS.EARLY_LEAVE);
  } else if (row.checkInAt && row.entryResult) {
    details.push(`입실 ${formatKstTime(row.checkInAt)}`);
    details.push(ATTENDANCE_STATUS_LABELS[row.entryResult]);
  }

  return (
    <Notice
      tone="info"
      title="방금 새 스캔이 들어왔습니다."
      description={`${details.join(' · ')} (서버 시각 기준)`}
    />
  );
};
