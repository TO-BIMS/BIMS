import type { AttendanceRow } from '@/lib/schema/attendance';

import { AttendanceRowItem } from './attendance-row-item';

type AttendanceTableProps = {
  rows: AttendanceRow[];
  newStudentId: string | null;
  onEdit: (row: AttendanceRow) => void;
};

export const AttendanceTable = ({ rows, newStudentId, onEdit }: AttendanceTableProps) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed">
      <thead>
        <tr className="h-44 bg-bg-subtle text-left text-13 text-text-secondary">
          <th className="px-20">이름</th>
          <th className="w-122">입실 시각</th>
          <th className="w-132">입실 결과</th>
          <th className="w-122">퇴실 시각</th>
          <th className="w-132">퇴실 결과</th>
          <th className="w-132">최종 결과</th>
          <th className="w-160">출처</th>
          <th className="w-100">
            <span className="sr-only">수정</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <AttendanceRowItem
            key={row.studentId}
            row={row}
            isNew={row.studentId === newStudentId}
            onEdit={() => onEdit(row)}
          />
        ))}
      </tbody>
    </table>
  </div>
);
