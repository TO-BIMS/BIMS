'use client';

import { EmptyState, Pagination } from '@repo/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { ErrorState } from '@/components/ui';
import { useInquiries } from '@/hooks/inquiries';
import type { InquiryListQuery } from '@/lib/schema/inquiries';
import { redirectToLastPage } from '@/lib/utils/pagination';

import { InquiryDetail } from './inquiry-detail';
import { InquiryList } from './inquiry-list';

export const InquiriesView = ({ query }: { query: InquiryListQuery }) => {
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<string>();
  const { data, isPending, isLoadingError, error, refetch } = useInquiries(query);

  // 첫 문의는 한 번만 고른다. 목록이 새로 와도 보던 문의가 바뀌지 않게 한다
  if (!selectedId && data?.data[0]) setSelectedId(data.data[0].id);

  if (isPending) return <p className="text-15 text-text-secondary">문의를 불러오는 중입니다…</p>;
  // 재조회 실패(isError)까지 바꾸면 쓰던 답변이 사라지므로 첫 조회 실패만 본다
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const getHref = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return `/inquiries?${params}`;
  };
  // 보던 문의가 있으면 쓰던 답변이 사라지지 않게 그대로 둔다
  if (!selectedId) redirectToLastPage(data.page, getHref);
  if (!selectedId) return <EmptyState icon="document" title="문의가 없습니다." />;

  return (
    <div className="grid grid-cols-[380px_1fr] items-start gap-20">
      <div className="flex flex-col gap-20">
        <InquiryList inquiries={data.data} selectedId={selectedId} onSelect={setSelectedId} />
        <Pagination
          linkComponent={Link}
          currentPage={data.page.page}
          totalPages={data.page.totalPages}
          getHref={getHref}
        />
      </div>
      {/* 다른 문의를 고르면 새로 그려 앞 문의의 오류 문구와 쓰던 답변이 남지 않게 한다 */}
      <InquiryDetail key={selectedId} inquiryId={selectedId} />
    </div>
  );
};
