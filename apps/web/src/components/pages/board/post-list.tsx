'use client';

import { cn } from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useCurrentUser } from '@/hooks/auth';
import { usePosts } from '@/hooks/board';
import { resolvePage } from '@/lib/utils/pagination';

import { LoginRequiredDialog } from './login-required-dialog';
import { Pagination } from './pagination';
import { POST_ROW_COLUMNS, PostListItem } from './post-list-item';
import { PostSearchForm } from './post-search-form';
import { ErrorState, LoadingState } from './status-message';

/** 검색어가 있으면 쪽 이동에도 남긴다 (화면설계서 "사용자 목록 검색") */
const getListHref = (q: string, page = 1) => {
  const params = new URLSearchParams(q ? { q, page: String(page) } : { page: String(page) });
  return `/board?${params}`;
};

const writeButtonClass =
  'inline-flex h-36 shrink-0 items-center rounded-md px-16 text-14 leading-[20px] font-medium';

type WriteButtonProps = {
  isLoggedIn: boolean;
  isBanned: boolean;
  /** 비로그인 사용자가 눌렀을 때 */
  onGuestClick: () => void;
};

/**
 * 게시글 작성 버튼
 * - 비로그인: 누르면 로그인 안내창을 띄운다(화면 이동 없음) / 밴: 보이지만 비활성 / 활성 회원: 글쓰기 화면
 */
const WriteButton = ({ isLoggedIn, isBanned, onGuestClick }: WriteButtonProps) => {
  if (isBanned) {
    return (
      <button
        type="button"
        disabled
        className={cn(writeButtonClass, 'cursor-not-allowed bg-base-100 text-base-400')}
      >
        게시글 작성
      </button>
    );
  }

  const activeClass = cn(
    writeButtonClass,
    'bg-action-primary text-white hover:bg-action-primary-hover',
  );

  if (!isLoggedIn) {
    return (
      <button type="button" onClick={onGuestClick} className={activeClass}>
        게시글 작성
      </button>
    );
  }

  return (
    <Link href="/board/write" className={activeClass}>
      게시글 작성
    </Link>
  );
};

type PostListProps = {
  /** 주소의 page 값 그대로(없으면 null). 페이지(서버)가 searchParams에서 읽어 넘긴다 */
  rawPage: string | null;
  /** 주소의 q 값 그대로(없으면 '') */
  rawQuery: string;
};

export const PostList = ({ rawPage, rawQuery }: PostListProps) => {
  const router = useRouter();
  // 주소에 직접 넣은 51자 이상 검색어는 API가 400을 주므로 00번 상한(50자)까지만 쓴다.
  // 자른 끝에 이모지 반쪽이 남으면 요청 주소를 만들지 못하므로 지운다
  const q = rawQuery
    .trim()
    .slice(0, 50)
    .replace(/[\uD800-\uDBFF]$/, '');
  const { isLoggedIn, isBanned, isPending: isUserPending } = useCurrentUser();
  // 숫자가 아님·0·음수·소수는 1쪽으로 요청한다(마지막 쪽 초과는 응답의 totalPages로 아래에서 거른다)
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const { data, isPending, isError, refetch } = usePosts(requestedPage, q || undefined);
  const [isLoginNoticeOpen, setIsLoginNoticeOpen] = useState(false);

  const posts = data?.data;
  const totalPages = data?.page.totalPages ?? 0;
  const totalPosts = data?.page.total ?? 0;
  const pageSize = data?.page.limit ?? 0;
  const currentPage = data ? resolvePage(rawPage, totalPages) : requestedPage;

  // 범위를 벗어난 page 값은 1쪽으로 보여 주고 주소도 맞춘다
  const isInvalidPage = data !== undefined && rawPage !== null && String(currentPage) !== rawPage;
  useEffect(() => {
    if (isInvalidPage) router.replace(getListHref(q));
  }, [isInvalidPage, q, router]);

  const renderPosts = () => {
    // 로그인 정보(/api/me)도 받은 뒤에 목록을 그려, 로딩 화면이 한 번만 보이게 한다
    if (isPending || isUserPending || isInvalidPage) {
      return <LoadingState message="게시글을 불러오는 중입니다…" />;
    }
    if (isError) {
      return <ErrorState message="게시글을 불러오지 못했습니다." onRetry={() => refetch()} />;
    }
    if ((!posts || posts.length === 0) && q) {
      return (
        <div className="py-40 text-center text-text-secondary">
          <p>검색 결과가 없습니다.</p>
          <Link
            href="/board"
            className="mt-8 inline-block text-14 leading-[20px] text-text-link underline"
          >
            전체 목록 보기
          </Link>
        </div>
      );
    }
    if (!posts || posts.length === 0) {
      return <p className="py-40 text-center text-text-secondary">아직 작성된 글이 없습니다.</p>;
    }
    return (
      <>
        <div className="overflow-hidden rounded-[16px] border-1 border-border-default bg-bg-surface">
          {/* sm 이상에서만 보이는 열 제목. 열 너비는 post-list-item.tsx의 POST_ROW_COLUMNS와 같다 */}
          <div
            aria-hidden
            className={cn(
              'hidden border-b-1 border-border-default bg-bg-subtle px-20 py-12 text-13 leading-[18px] font-bold text-text-secondary sm:grid sm:gap-16',
              POST_ROW_COLUMNS,
            )}
          >
            <span className="text-center">번호</span>
            <span>제목</span>
            <span />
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
          <p className="mb-4 text-14 leading-[20px] font-bold text-text-link">COMMUNITY</p>
          <h1 className="text-24 leading-[32px] font-bold text-text-primary">커뮤니티</h1>
          <p className="mt-8 text-14 leading-[20px] text-text-body">
            공개 질문은 커뮤니티, 1:1 문의는 문의 폼을 이용해 주세요.
          </p>
        </div>
        {/* 게시글 작성 버튼 위, 검색창 아래로 쌓는다 */}
        <div className="flex w-full shrink-0 flex-col items-end gap-8 sm:w-300">
          {/* 로그인 정보를 받기 전에는 버튼을 그리지 않는다(비로그인 버튼이 잠깐 보이지 않게). 높이는 비워 둔다 */}
          {isUserPending ? (
            <div aria-hidden className="h-36" />
          ) : (
            <WriteButton
              isLoggedIn={isLoggedIn}
              isBanned={isBanned}
              onGuestClick={() => setIsLoginNoticeOpen(true)}
            />
          )}
          <div className="w-full">
            <PostSearchForm
              key={q}
              defaultValue={q}
              onSearch={(next) => router.push(getListHref(next))}
            />
          </div>
        </div>
      </header>

      <LoginRequiredDialog
        isOpen={!isLoggedIn && isLoginNoticeOpen}
        onClose={() => setIsLoginNoticeOpen(false)}
        message="로그인 후 글을 작성할 수 있습니다"
        redirectTo="/board/write"
      />

      {renderPosts()}
    </section>
  );
};
