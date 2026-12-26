import type { AdminStudentDetail } from '@/lib/schema/students';
import { formatKstDateTime } from '@/lib/utils/date';

export const StudentMemoCard = ({ memos }: { memos: AdminStudentDetail['memos'] }) => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="text-17 leading-[26px] font-bold text-text-primary">관리자 메모</h2>
    {memos.length === 0 ? (
      <p className="mt-16 text-15 text-text-secondary">작성한 메모가 없습니다.</p>
    ) : (
      <ul className="mt-4 divide-y divide-border-divider">
        {memos.map(({ id, content, by, at }) => (
          <li key={id} className="flex items-start justify-between gap-24 py-14 last:pb-0">
            <p className="min-w-0 text-14 leading-[22px] wrap-anywhere whitespace-pre-wrap text-text-primary">
              {content}
            </p>
            <p className="shrink-0 text-13 leading-[22px] text-text-secondary">
              {by.name} · {formatKstDateTime(at)}
            </p>
          </li>
        ))}
      </ul>
    )}
  </section>
);
