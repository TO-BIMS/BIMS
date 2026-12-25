'use client';

import type { IsoDate } from '@repo/db/schemas';
import { useModal, type FormDrafts } from '@repo/ui';
import { useState } from 'react';

import { AttendanceEditModal, ErrorState } from '@/components/ui';
import { useScheduleAttendance } from '@/hooks/attendance';
import type { AttendanceRow } from '@/lib/schema/attendance';

import { AttendanceLoading } from './attendance-loading';
import { AttendanceStat } from './attendance-stat';
import { AttendanceTable } from './attendance-table';
import { NewScanNotice } from './new-scan-notice';

type AttendanceBoardProps = {
  scheduleId: string;
  date: IsoDate;
  /** 자동 갱신과 새 기록 강조는 오늘만 한다 */
  isToday: boolean;
};

/** 수업이 있는 날의 인원 카드·새 기록 안내·표 */
export const AttendanceBoard = ({ scheduleId, date, isToday }: AttendanceBoardProps) => {
  const [editing, setEditing] = useState<AttendanceRow | null>(null);
  const { data, isPending, error, refetch } = useScheduleAttendance(scheduleId, isToday);
  const serverTime = data?.serverTime ?? null;
  const [times, setTimes] = useState({ last: null as string | null, current: serverTime });
  // 새 응답이 오면 지금까지의 시각을 "지난번 시각"으로 넘긴다
  if (serverTime !== times.current) setTimes({ last: times.current, current: serverTime });

  const drafts = useState<FormDrafts>({});
  const editModal = useModal(
    (close) =>
      editing && (
        <AttendanceEditModal
          scheduleId={scheduleId}
          studentId={editing.studentId}
          studentName={editing.studentName}
          date={date}
          finalStatus={editing.finalStatus}
          checkInAt={editing.checkInAt}
          checkOutAt={editing.checkOutAt}
          drafts={drafts}
          onClose={close}
        />
      ),
  );

  if (isPending) return <AttendanceLoading />;
  if (!data) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const { schedule, rows } = data;
  const lastServerTime = times.last;
  const newRows = rows.filter(
    (row) =>
      isToday &&
      lastServerTime !== null &&
      row.updatedAt !== null &&
      row.updatedAt > lastServerTime,
  );
  // 관리자 수정도 줄은 강조하지만 "새 스캔" 안내는 하지 않는다
  const [newest] = newRows
    .filter((row) => row.source === 'QR')
    .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''));

  return (
    <div className="flex flex-col gap-24">
      <div className="grid grid-cols-4 gap-14">
        <AttendanceStat
          label="출석"
          tone="success"
          count={rows.filter((row) => row.entryResult === 'PRESENT').length}
        />
        <AttendanceStat
          label="지각"
          tone="warning"
          count={rows.filter((row) => row.entryResult === 'LATE').length}
        />
        <AttendanceStat
          label="조퇴"
          tone="error"
          count={rows.filter((row) => row.exitResult === 'EARLY_LEAVE').length}
        />
        <AttendanceStat
          label="기록 없음"
          tone="error"
          count={rows.filter((row) => row.entryResult === null).length}
        />
      </div>

      <div role="status" className="empty:hidden">
        {newest && <NewScanNotice row={newest} />}
      </div>

      <AttendanceTable
        rows={rows}
        newStudentIds={newRows.map((row) => row.studentId)}
        canEdit={data.serverTime >= schedule.startAt}
        onEdit={(row) => {
          setEditing(row);
          editModal.open();
        }}
      />

      {editModal.modal}
    </div>
  );
};
