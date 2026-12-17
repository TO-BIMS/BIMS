'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useCmsPosts, usePrefetchCmsPosts } from '@/hooks/cms';
import { resolvePage } from '@/lib/utils/pagination';

import { InterviewCard } from './interview-card';
import { InterviewEmpty } from './interview-empty';
import { InterviewError } from './interview-error';
import { InterviewLoading } from './interview-loading';
import { InterviewPagination } from './interview-pagination';
import { InterviewSearchForm } from './interview-search-form';

/** 검색어가 있으면 쪽 이동에도 남긴다 (화면설계서 "사용자 목록 검색") */
const getListHref = (q: string, page = 1) => {
  const params = new URLSearchParams(q ? { q, page: String(page) } : { page: String(page) });
  return `/interviews?${params}`;
};

type InterviewListProps = {
  /** 주소의 page 값 그대로(없으면 null). 페이지(서버)가 searchParams에서 읽어 넘긴다 */
  rawPage: string | null;
  /** 검색어(없으면 ''). 페이지가 50자로 잘라 넘긴다 */
  q: string;
};

export const InterviewList = ({ rawPage, q }: InterviewListProps) => {
  const router = useRouter();
  // 숫자가 아님·0·음수·소수는 1쪽으로 요청한다(마지막 쪽 초과는 응답의 totalPages로 아래에서 거른다)
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const { data, isPending, isError, error, refetch } = useCmsPosts(
    'INTERVIEW',
    requestedPage,
    q || undefined,
  );

  const totalPages = data?.page.totalPages ?? 0;
  const currentPage = data ? resolvePage(rawPage, totalPages) : requestedPage;
  usePrefetchCmsPosts('INTERVIEW', currentPage, totalPages, q || undefined);

  // 범위를 벗어난 page 값은 1쪽으로 보여 주고 주소도 맞춘다
  const isInvalidPage = data !== undefined && rawPage !== null && String(currentPage) !== rawPage;
  useEffect(() => {
    if (isInvalidPage) router.replace(getListHref(q));
  }, [isInvalidPage, q, router]);

  const renderPosts = () => {
    if (isPending || isInvalidPage) return <InterviewLoading />;
    if (isError) return <InterviewError message={error.message} onRetry={() => refetch()} />;
    if (data.data.length === 0 && q) {
      return (
        <div className="flex flex-col items-center rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
          <p className="text-16 leading-[24px] font-bold text-text-primary">
            검색 결과가 없습니다.
          </p>
          <Link href="/interviews" className="mt-8 text-14 leading-[20px] text-text-link underline">
            전체 목록 보기
          </Link>
        </div>
      );
    }
    if (data.data.length === 0) return <InterviewEmpty />;
    return (
      <>
        {/* 페이지당 8개(CMS_PAGE_SIZE)라 데스크톱은 4칸 × 2줄 */}
        <ul className="grid grid-cols-2 gap-12 md:grid-cols-4 md:gap-16">
          {data.data.map((post) => (
            <InterviewCard key={post.id} post={post} />
          ))}
        </ul>
        <InterviewPagination
          currentPage={currentPage}
          totalPages={totalPages}
          getHref={(page) => getListHref(q, page)}
        />
      </>
    );
  };

  return (
    <section>
      <header className="mb-24 flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-4 text-14 leading-[20px] font-bold text-text-link">INTERVIEW</p>
          <h1 className="font-heading text-24 leading-[32px] font-bold text-text-primary">
            수강생 인터뷰
          </h1>
          <p className="mt-8 text-14 leading-[20px] text-text-body">
            먼저 수료한 선배들의 이야기를 모았어요.
          </p>
        </div>
        <div className="w-full shrink-0 sm:w-300">
          <InterviewSearchForm
            key={q}
            defaultValue={q}
            onSearch={(next) => router.push(getListHref(next))}
          />
        </div>
      </header>

      {renderPosts()}
    </section>
  );
};
