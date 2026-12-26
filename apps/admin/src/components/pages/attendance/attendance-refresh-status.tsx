'use client';

import { useEffect, useState } from 'react';

import { useScheduleAttendance } from '@/hooks/attendance';

/** 오늘 수업의 "N초 전 갱신" 표시 */
export const AttendanceRefreshStatus = ({ scheduleId }: { scheduleId: string }) => {
  // 갱신 시각만 읽는다. 5초마다 다시 불러오는 일은 AttendanceBoard가 한다
  const { dataUpdatedAt } = useScheduleAttendance(scheduleId, false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.floor((now - dataUpdatedAt) / 1000);

  return (
    <span className="flex h-42 items-center gap-8 rounded-[10px] bg-status-success-bg px-14 text-status-success-text">
      <span
        aria-hidden
        className="size-14 rounded-full border-4 border-status-success-border bg-status-success-fg"
      />
      자동 갱신
      {dataUpdatedAt > 0 && ` · ${seconds > 0 ? `${seconds}초 전` : '방금'} 갱신`}
    </span>
  );
};
