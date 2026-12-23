import type { AttendanceRow } from '@/lib/schema/attendance';

import { AttendanceRowItem } from './attendance-row-item';

type AttendanceTableProps = {
  rows: AttendanceRow[];
  newStudentIds: string[];
  /** 아직 시작하지 않은 수업은 고칠 수 없다 */
  canEdit: boolean;
  onEdit: (row: AttendanceRow) => void;
};

export const AttendanceTable = ({ rows, newStudentIds, canEdit, onEdit }: AttendanceTableProps) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed">
      <thead>
        <tr className="h-44 bg-bg-subtle text-left text-13 text-text-secondary">
          <th className="px-20">이름</th>
          <th className="w-[11%]">입실 시각</th>
          <th className="w-[12%]">입실 결과</th>
          <th className="w-[11%]">퇴실 시각</th>
          <th className="w-[12%]">퇴실 결과</th>
          <th className="w-[12%]">최종 결과</th>
          <th className="w-[14%]">출처</th>
          <th className="w-[9%]">
            <span className="sr-only">수정</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <AttendanceRowItem
            key={row.studentId}
            row={row}
            isNew={newStudentIds.includes(row.studentId)}
            canEdit={canEdit}
            onEdit={() => onEdit(row)}
          />
        ))}
      </tbody>
    </table>
  </div>
);
