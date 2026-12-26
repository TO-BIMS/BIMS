import { formatKstDateTimeCell } from '@/lib/utils/date';

import { ListTable } from './list-table';

type HistoryCardProps = {
  title: string;
  /** 최신순 */
  entries: { at: string; content: string; by: string }[];
};

export const HistoryCard = ({ title, entries }: HistoryCardProps) => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="text-17 leading-[26px] font-bold text-text-primary">{title}</h2>
    <ListTable className="mt-16 rounded-md leading-[20px]">
      <thead>
        <tr>
          <th className="w-[20%] py-12 pr-12">일시</th>
          <th className="px-12 py-12">내용</th>
          <th className="w-[17%] py-12 pr-20 pl-12">처리자</th>
        </tr>
      </thead>
      <tbody>
        {entries.map(({ at, content, by }) => (
          <tr key={`${at}:${content}`} className="border-t border-border-divider">
            <td className="py-14 pr-12 text-text-secondary">{formatKstDateTimeCell(at)}</td>
            <td className="px-12 py-14 wrap-anywhere whitespace-pre-wrap text-text-primary">
              {content}
            </td>
            <td className="truncate py-14 pr-20 pl-12 text-text-secondary">{by}</td>
          </tr>
        ))}
      </tbody>
    </ListTable>
  </section>
);
