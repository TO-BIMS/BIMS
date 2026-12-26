import type { ScanResult } from '@repo/db/schemas';
import { Badge } from '@repo/ui';

import { SCAN_RESULT_LABELS } from '@/lib/constants';
import type { QrMe } from '@/lib/schema/attendance';
import { formatKstTime } from '@/lib/utils/date';

const RESULT_TONES = {
  PRESENT: 'present',
  LATE: 'warning',
  EARLY_LEAVE: 'caution',
  CHECKED_OUT: 'brand',
} as const;

const ResultBadge = ({ result, at }: { result: ScanResult; at: string }) => (
  <Badge tone={RESULT_TONES[result]} size="md">
    {SCAN_RESULT_LABELS[result]} {formatKstTime(at)}
  </Badge>
);

/** 오늘 내 출결. 서버가 판정한 결과만 그린다 */
export const MyAttendance = ({
  today,
  myAttendance,
}: Pick<QrMe['cohorts'][number], 'today' | 'myAttendance'>) => {
  if (!today) return <Badge size="md">오늘은 수업이 없습니다</Badge>;
  if (!myAttendance?.checkInAt || !myAttendance.entryResult) {
    return <Badge size="md">아직 입실하지 않았습니다</Badge>;
  }

  const { checkInAt, entryResult, checkOutAt, exitResult } = myAttendance;
  return (
    <div className="flex flex-wrap items-center gap-10">
      <ResultBadge result={entryResult} at={checkInAt} />
      {checkOutAt && exitResult && <ResultBadge result={exitResult} at={checkOutAt} />}
      <span className="text-12 leading-[18px] text-text-secondary">서버 기준 시각</span>
    </div>
  );
};
