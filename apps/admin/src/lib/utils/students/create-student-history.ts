import {
  DROP_TYPE_LABELS,
  STUDENT_INFO_FIELD_LABELS,
  STUDENT_STATUS_LABELS,
} from '@/lib/constants';
import type { AdminStudentDetail } from '@/lib/schema/students';

type StatusEntry = AdminStudentDetail['statusHistory'][number];

const getStatusContent = (
  { from, to, at, reason }: StatusEntry,
  drop: AdminStudentDetail['drop'],
) => {
  if (to === 'DROPPED') {
    // 하차 구분은 마지막 하차 기록에만 남는다
    const type = drop?.droppedAt === at ? DROP_TYPE_LABELS[drop.type] : null;
    const detail = [type, reason].filter(Boolean).join(' · ');
    return detail ? `DROP 처리 (${detail})` : 'DROP 처리';
  }
  const change = `${STUDENT_STATUS_LABELS[from]} → ${STUDENT_STATUS_LABELS[to]}`;
  if (from === 'DROPPED') return `복귀 · ${change}`;
  return `상태 변경 · ${change}${reason ? ` (${reason})` : ''}`;
};

/** 상태 변경·정보 수정·등록을 최신순 한 목록으로 합친다. 하차는 상태 변경에 이미 들어 있다 */
export const createStudentHistory = (student: AdminStudentDetail) =>
  [
    ...student.statusHistory.map((entry) => ({
      at: entry.at,
      content: getStatusContent(entry, student.drop),
      by: entry.by.name,
    })),
    ...student.infoHistory.map((entry) => ({
      at: entry.at,
      content: `정보 수정 · ${STUDENT_INFO_FIELD_LABELS[entry.field]}`,
      by: entry.by.name,
    })),
    { at: student.createdAt, content: '수강생 등록 (수강 확정)', by: '-' },
  ].sort((a, b) => b.at.localeCompare(a.at));
