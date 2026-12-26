'use client';

import { Badge, Pagination } from '@repo/ui';
import Link from 'next/link';
import type { ComponentProps } from 'react';

import { BlockLoading, ErrorState } from '@/components/ui';
import { useReportExports } from '@/hooks/reports';
import { REPORT_FORMAT_LABELS, REPORT_TITLES } from '@/lib/constants';
import type { ReportExportListQuery } from '@/lib/schema/reports';
import { formatKstDateTime } from '@/lib/utils/date';
import { formatReportPeriod } from '@/lib/utils/reports';

// 쪽을 바꿔도 표를 보던 높이를 유지한다
const PageLink = (props: ComponentProps<typeof Link>) => <Link {...props} scroll={false} />;

export const ReportExports = ({ query }: { query: ReportExportListQuery }) => {
  const { data, isPending, isLoadingError, error, refetch } = useReportExports(query);

  const renderContent = () => {
    if (isPending) return <BlockLoading />;
    if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
    if (data.data.length === 0) {
      return <p className="text-15 text-text-secondary">내보낸 기록이 없습니다.</p>;
    }

    return (
      <div className="flex flex-col gap-20">
        <div className="overflow-hidden rounded-md border-1 border-border-default">
          <table className="w-full table-fixed text-left text-14 text-text-body">
            <thead className="bg-bg-subtle text-13 text-text-secondary">
              <tr>
                <th className="w-[17%] py-12 pr-12 pl-20">일시</th>
                <th className="w-[22%] px-12 py-12">보고서</th>
                <th className="px-12 py-12">기수 · 기간</th>
                <th className="w-[11%] px-12 py-12">형식</th>
                <th className="w-[17%] py-12 pr-20 pl-12">내보낸 사람</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((item) => (
                <tr key={item.id} className="border-t border-border-divider">
                  <td className="py-12 pr-12 pl-20">{formatKstDateTime(item.exportedAt)}</td>
                  <td className="px-12 py-12 font-bold text-text-primary">
                    {REPORT_TITLES[item.type]}
                  </td>
                  <td className="px-12 py-12">
                    {[item.cohortName, formatReportPeriod(item)].filter(Boolean).join(' · ')}
                  </td>
                  <td className="px-12 py-12">
                    <Badge tone="brand" size="table">
                      {REPORT_FORMAT_LABELS[item.format]}
                    </Badge>
                  </td>
                  <td className="truncate py-12 pr-20 pl-12" title={item.exportedBy.name}>
                    {item.exportedBy.name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          linkComponent={PageLink}
          currentPage={data.page.page}
          totalPages={data.page.totalPages}
          getHref={(page) => `/reports?page=${page}`}
        />
      </div>
    );
  };

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <h2 className="mb-16 text-17 leading-[26px] font-bold text-text-primary">내보내기 기록</h2>
      {renderContent()}
    </section>
  );
};
