'use client';

import { Button, buttonVariants, cn, EmptyState, Pagination, SearchForm } from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { ErrorState, PageHeading } from '@/components/ui';
import { useCurrentUser } from '@/hooks/auth';
import { usePosts } from '@/hooks/board';
import { useInvalidPageRedirect } from '@/hooks/pagination';
import { getListHref, resolvePage } from '@/lib/utils/pagination';

import { LoadingState } from './loading-state';
import { LoginRequiredDialog } from './login-required-dialog';
import { POST_ROW_COLUMNS, PostListItem } from './post-list-item';

type WriteButtonProps = {
  isLoggedIn: boolean;
  isBanned: boolean;
  /** 비로그인 사용자가 눌렀을 때 */
  onGuestClick: () => void;
};

/**
 * 글쓰기 버튼
 * - 비로그인: 누르면 로그인 안내창을 띄운다(화면 이동 없음) / 밴: 보이지만 비활성 / 활성 회원: 글쓰기 화면
 */
const WriteButton = ({ isLoggedIn, isBanned, onGuestClick }: WriteButtonProps) => {
  if (isBanned) return <Button disabled>글쓰기</Button>;
  if (!isLoggedIn) return <Button onClick={onGuestClick}>글쓰기</Button>;

  return (
    <Link href="/board/write" className={buttonVariants({ variant: 'primary' })}>
      글쓰기
    </Link>
  );
};

/** 검색어가 있으면 쪽 이동에도 남긴다 (화면설계서 "사용자 목록 검색") */
type PostListProps = {
  /** 주소의 page 값 그대로(없으면 null). 페이지(서버)가 searchParams에서 읽어 넘긴다 */
  rawPage: string | null;
  /** 검색어(없으면 ''). 페이지가 50자로 잘라 넘긴다 */
  q: string;
};

export const PostList = ({ rawPage, q }: PostListProps) => {
  const router = useRouter();
  const { isLoggedIn, isBanned, isPending: isUserPending } = useCurrentUser();
  // 숫자가 아님·0·음수·소수는 1쪽으로 요청한다(마지막 쪽 초과는 응답의 totalPages로 아래에서 거른다)
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const { data, isPending, isError, error, refetch } = usePosts(requestedPage, q || undefined);
  const [isLoginNoticeOpen, setIsLoginNoticeOpen] = useState(false);

  const posts = data?.data;
  const totalPages = data?.page.totalPages ?? 0;
  const totalPosts = data?.page.total ?? 0;
  const pageSize = data?.page.limit ?? 0;
  const currentPage = data ? resolvePage(rawPage, totalPages) : requestedPage;

  // 범위를 벗어난 page 값은 1쪽으로 보여 주고 주소도 맞춘다
  const isInvalidPage = useInvalidPageRedirect({
    path: '/board',
    q,
    rawPage,
    currentPage,
    isLoaded: data !== undefined,
  });

  const renderPosts = () => {
    // 로그인 정보(/api/me)도 받은 뒤에 목록을 그려, 로딩 화면이 한 번만 보이게 한다
    if (isPending || isUserPending || isInvalidPage) {
      return <LoadingState message="게시글을 불러오는 중입니다…" />;
    }
    if (isError) {
      return <ErrorState message={error.message} onRetry={() => refetch()} />;
    }
    if ((!posts || posts.length === 0) && q) {
      return (
        <EmptyState
          icon="search"
          title="검색 결과가 없습니다."
          action={
            <Link href="/board" className={buttonVariants({ variant: 'outline' })}>
              전체 목록 보기
            </Link>
          }
        />
      );
    }
    if (!posts || posts.length === 0) {
      return <EmptyState title="아직 작성된 글이 없습니다." />;
    }
    return (
      <>
        <div className="overflow-hidden rounded-[16px] border-1 border-border-default bg-bg-surface">
          {/* md 이상에서만 보이는 열 제목. 열 너비는 post-list-item.tsx의 POST_ROW_COLUMNS와 같다 */}
          <div
            aria-hidden
            className={cn(
              'hidden h-48 items-center border-b-1 border-border-default bg-bg-subtle px-20 text-13 leading-[18px] font-bold text-text-secondary md:grid md:gap-16',
              POST_ROW_COLUMNS,
            )}
          >
            <span className="text-center">번호</span>
            <span>제목</span>
            <span>작성자</span>
            <span>작성일</span>
          </div>
          <ul>
            {posts.map((post, index) => (
              <PostListItem
                key={post.id}
                post={post}
                // 번호는 API에 없어 전체 글 수에서 거꾸로 센다(최신 글이 가장 큰 번호)
                number={totalPosts - (currentPage - 1) * pageSize - index}
              />
            ))}
          </ul>
        </div>
        <Pagination
          linkComponent={Link}
          className="mt-24"
          currentPage={currentPage}
          totalPages={totalPages}
          getHref={(page) => getListHref('/board', q, page)}
        />
      </>
    );
  };

  return (
    <section>
      <header className="mb-16 flex flex-col gap-16 md:mb-20 md:flex-row md:items-end md:justify-between">
        <PageHeading
          label="COMMUNITY"
          title="커뮤니티"
          description={
            <>
              공개 질문은 커뮤니티, 1:1 문의는{' '}
              <Link href="/contact" className="font-bold text-text-link hover:underline">
                문의 폼
              </Link>
              을 이용해 주세요.
            </>
          }
        />
        {/* 글쓰기 버튼 위, 검색창 아래로 쌓는다 */}
        <div className="flex w-full shrink-0 flex-col items-start gap-16 md:w-340 md:items-end md:gap-22">
          {/* 로그인 정보를 받기 전에는 버튼을 그리지 않는다(비로그인 버튼이 잠깐 보이지 않게). 높이는 비워 둔다 */}
          {isUserPending ? (
            <div aria-hidden className="h-46" />
          ) : (
            <WriteButton
              isLoggedIn={isLoggedIn}
              isBanned={isBanned}
              onGuestClick={() => setIsLoginNoticeOpen(true)}
            />
          )}
          <div className="w-full">
            <SearchForm
              key={q}
              placeholder="제목 또는 닉네임으로 검색"
              defaultValue={q}
              onSearch={(next) => router.push(getListHref('/board', next))}
            />
          </div>
        </div>
      </header>

      <LoginRequiredDialog
        isOpen={!isLoggedIn && isLoginNoticeOpen}
        onClose={() => setIsLoginNoticeOpen(false)}
        message="로그인 후 글을 작성할 수 있습니다"
        returnTo="/board/write"
      />

      {renderPosts()}
    </section>
  );
};
