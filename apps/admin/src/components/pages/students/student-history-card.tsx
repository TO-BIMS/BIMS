import type { AdminStudentDetail } from '@/lib/schema/students';
import { formatKstDateTime } from '@/lib/utils/date';
import { createStudentHistory } from '@/lib/utils/students';

export const StudentHistoryCard = ({ student }: { student: AdminStudentDetail }) => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="text-17 leading-[26px] font-bold text-text-primary">이력</h2>
    <div className="mt-16 overflow-hidden rounded-md border-1 border-border-default">
      <table className="w-full table-fixed text-left text-14 leading-[20px]">
        <thead className="bg-bg-subtle text-13 text-text-secondary">
          <tr>
            <th className="w-[20%] py-12 pr-12 pl-20">일시</th>
            <th className="px-12 py-12">내용</th>
            <th className="w-[17%] py-12 pr-20 pl-12">처리자</th>
          </tr>
        </thead>
        <tbody>
          {createStudentHistory(student).map(({ at, content, by }) => (
            <tr key={`${at}:${content}`} className="border-t border-border-divider">
              <td className="py-14 pr-12 pl-20 text-text-secondary">{formatKstDateTime(at)}</td>
              <td className="px-12 py-14 wrap-anywhere text-text-primary">{content}</td>
              <td className="truncate py-14 pr-20 pl-12 text-text-secondary">{by}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);
