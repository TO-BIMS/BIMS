'use client';

import { buttonVariants, EmptyState, Pagination, SearchForm } from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { ErrorState } from '@/components/ui';
import { useCmsPosts, usePrefetchCmsPosts } from '@/hooks/cms';
import { useInvalidPageRedirect } from '@/hooks/pagination';
import { getListHref, resolvePage } from '@/lib/utils/pagination';

import { NewsCard } from './news-card';
import { NewsLoading } from './news-loading';

/** 검색어가 있으면 쪽 이동에도 남긴다 (화면설계서 "사용자 목록 검색") */
type NewsListProps = {
  /** 주소의 page 값 그대로(없으면 null). 페이지(서버)가 searchParams에서 읽어 넘긴다 */
  rawPage: string | null;
  /** 검색어(없으면 ''). 페이지가 50자로 잘라 넘긴다 */
  q: string;
};

export const NewsList = ({ rawPage, q }: NewsListProps) => {
  const router = useRouter();
  // 숫자가 아님·0·음수·소수는 1쪽으로 요청한다(마지막 쪽 초과는 응답의 totalPages로 아래에서 거른다)
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const { data, isPending, isError, error, refetch } = useCmsPosts(
    'NEWS',
    requestedPage,
    q || undefined,
  );

  const totalPages = data?.page.totalPages ?? 0;
  const currentPage = data ? resolvePage(rawPage, totalPages) : requestedPage;
  usePrefetchCmsPosts('NEWS', currentPage, totalPages, q || undefined);

  // 범위를 벗어난 page 값은 1쪽으로 보여 주고 주소도 맞춘다
  const isInvalidPage = useInvalidPageRedirect({
    path: '/news',
    q,
    rawPage,
    currentPage,
    isLoaded: data !== undefined,
  });

  const renderPosts = () => {
    if (isPending || isInvalidPage) return <NewsLoading />;
    if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
    if (data.data.length === 0 && q) {
      return (
        <EmptyState
          icon="search"
          title="검색 결과가 없습니다."
          action={
            <Link href="/news" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              전체 목록 보기
            </Link>
          }
        />
      );
    }
    if (data.data.length === 0) {
      // SPEC: 09 완료 기준 문구(시안의 "없어요."보다 명세 우선)
      return (
        <EmptyState
          title="아직 작성된 글이 없습니다."
          description="새 글이 올라오면 이곳에서 볼 수 있어요."
        />
      );
    }
    return (
      <>
        {/* 페이지당 8개(CMS_PAGE_SIZE)라 데스크톱은 4칸 × 2줄 */}
        <ul className="grid grid-cols-2 gap-12 md:grid-cols-4 md:gap-16">
          {data.data.map((post) => (
            <NewsCard key={post.id} post={post} />
          ))}
        </ul>
        <Pagination
          linkComponent={Link}
          className="mt-32"
          currentPage={currentPage}
          totalPages={totalPages}
          getHref={(page) => getListHref('/news', q, page)}
        />
      </>
    );
  };

  return (
    <section>
      <header className="mb-24 flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-4 text-14 leading-[20px] font-bold text-text-link">NEWS</p>
          <h1 className="font-heading text-24 leading-[32px] font-bold text-text-primary">뉴스</h1>
          <p className="mt-8 text-14 leading-[20px] text-text-body">
            T/O Camp의 새 소식을 알려 드려요.
          </p>
        </div>
        <div className="w-full shrink-0 sm:w-300">
          <SearchForm
            key={q}
            placeholder="제목으로 검색"
            defaultValue={q}
            onSearch={(next) => router.push(getListHref('/news', next))}
          />
        </div>
      </header>

      {renderPosts()}
    </section>
  );
};
