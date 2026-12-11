'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { isNotFoundError } from '@/api/core';
import { useCurrentUser } from '@/hooks/auth';
import { useComments, useDeletePost, usePost } from '@/hooks/board';
import { isEdited } from '@/lib/utils/board';
import { formatDate } from '@/lib/utils/date';

import { AuthorLabel } from './author-label';
import { CommentCount } from './comment-count';
import { CommentSection } from './comment-section';
import { LoginPrompt } from './login-prompt';
import { PostContent } from './post-content';
import { ErrorState, LoadingState } from './status-message';

export const PostDetail = ({ postId }: { postId: string }) => {
  const router = useRouter();
  const { user, isLoggedIn, canWrite } = useCurrentUser();
  const { data: post, isPending, isError, error, refetch } = usePost(postId);
  const deletePost = useDeletePost(postId);
  // 머리의 댓글 수도 댓글 영역과 같은 데이터로 센다(저장된 commentCount는 어긋날 수 있음)
  const { data: comments } = useComments(postId);

  if (isPending) return <LoadingState message="게시글을 불러오는 중입니다…" />;
  if (isError) {
    // 서버에서 404를 처리하지만, 보는 도중 숨김·삭제된 경우를 대비한다
    if (isNotFoundError(error)) {
      return (
        <div className="py-40 text-center text-neutral-600">
          <p>존재하지 않거나 삭제된 게시글입니다.</p>
          <Link href="/board" className="mt-12 inline-block underline">
            목록으로
          </Link>
        </div>
      );
    }
    return <ErrorState message="게시글을 불러오지 못했습니다." onRetry={() => refetch()} />;
  }

  // 수정·삭제는 작성자이면서 활성 회원일 때만 (docs/specs/10 "작성자(활성)")
  const canManage = canWrite && user !== null && post.author.id === user.id;

  const handleDelete = () => {
    if (!window.confirm('게시글을 삭제할까요?')) return;
    deletePost.mutate(undefined, { onSuccess: () => router.push('/board') });
  };

  return (
    <article>
      <div className="mb-20 flex items-center justify-between gap-12">
        <Link
          href="/board"
          className="inline-flex items-center gap-4 rounded-md border-1 border-neutral-300 bg-white py-6 pr-14 pl-10 text-14 leading-[20px] font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            className="size-16"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5 6.5 10l5.5 5.5" />
          </svg>
          목록으로
        </Link>
        {canManage && (
          <div className="flex gap-4 text-14 leading-[20px] text-neutral-500">
            <Link
              href={`/board/${post.id}/edit`}
              className="rounded-md px-8 py-8 hover:bg-neutral-50 hover:text-neutral-900"
            >
              수정
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deletePost.isPending}
              className="rounded-md px-8 py-8 hover:bg-neutral-50 hover:text-red-600 disabled:opacity-50"
            >
              삭제
            </button>
          </div>
        )}
      </div>

      {/* 비로그인: 제목 위에 댓글 로그인 안내 */}
      {!isLoggedIn && (
        <div className="mb-20">
          <LoginPrompt
            message="로그인 후 댓글을 작성할 수 있습니다"
            redirectTo={`/board/${post.id}`}
          />
        </div>
      )}

      <header className="border-b-1 border-neutral-200 pb-16">
        <h1 className="text-24 leading-[32px] font-bold wrap-break-word">{post.title}</h1>
        {/* sm 이상: 왼쪽 작성자 + 댓글 수, 오른쪽 작성일 / 모바일: 두 줄 */}
        <div className="mt-12 flex flex-col gap-6 text-14 leading-[20px] text-neutral-500 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-16">
          <div className="flex flex-wrap items-center gap-8">
            <AuthorLabel author={post.author} />
            {comments && <CommentCount count={comments.length} />}
          </div>
          <div className="flex flex-wrap items-center gap-8 sm:ml-auto sm:justify-end">
            <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
            {isEdited(post) && (
              <>
                <span aria-hidden>·</span>
                <span className="text-neutral-400">
                  <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time> 수정됨
                </span>
              </>
            )}
          </div>
        </div>
        {deletePost.isError && (
          <p role="alert" className="mt-8 text-14 leading-[20px] text-red-600">
            게시글을 삭제하지 못했습니다.
          </p>
        )}
      </header>

      <div className="py-24">
        <PostContent html={post.contentHtml} />
      </div>

      <CommentSection postId={post.id} />
    </article>
  );
};
