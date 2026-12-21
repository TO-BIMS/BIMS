import type { IsoDate } from '@repo/db/schemas';
import { Notice, useModal } from '@repo/ui';
import { useState } from 'react';

import { AttendanceEditModal } from '@/components/ui';
import type { AttendanceRow } from '@/lib/schema/attendance';

import { SAMPLE_NEW_STUDENT_ID, SAMPLE_ROWS } from './attendance-samples';
import { AttendanceStat } from './attendance-stat';
import { AttendanceTable } from './attendance-table';

type AttendanceBoardProps = {
  date: IsoDate;
  /** 새 기록 강조는 오늘만 한다 */
  isToday: boolean;
};

/** 수업이 있는 날의 인원 카드·새 기록 안내·표 */
export const AttendanceBoard = ({ date, isToday }: AttendanceBoardProps) => {
  const [editing, setEditing] = useState<AttendanceRow | null>(null);
  const rows = SAMPLE_ROWS;

  const editModal = useModal(
    (close) =>
      editing && (
        <AttendanceEditModal
          studentName={editing.studentName}
          date={date}
          finalStatus={editing.finalStatus}
          checkInAt={editing.checkInAt}
          checkOutAt={editing.checkOutAt}
          onClose={close}
        />
      ),
  );

  const handleEdit = (row: AttendanceRow) => {
    setEditing(row);
    editModal.open();
  };

  return (
    <section aria-label="출결 결과" className="flex flex-col gap-24">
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

      {isToday && (
        <div role="status">
          <Notice
            tone="info"
            title="방금 새 스캔이 들어왔어요."
            description="최민준 · 입실 10:12 · 지각 (서버 시각 기준)"
          />
        </div>
      )}

      <AttendanceTable
        rows={rows}
        newStudentId={isToday ? SAMPLE_NEW_STUDENT_ID : null}
        onEdit={handleEdit}
      />

      {editModal.modal}
    </section>
  );
};
