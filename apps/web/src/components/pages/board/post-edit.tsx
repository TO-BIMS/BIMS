'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { ApiError, isNotFoundError } from '@/api/core';
import { useCurrentUser } from '@/hooks/auth';
import { useEditPost, usePost } from '@/hooks/board';

import { PostForm } from './post-form';
import { ErrorState, LoadingState } from './status-message';

const getErrorMessage = (error: Error | null) =>
  // 서버가 알려 준 이유(검사 실패·업로드 만료·밴 등)는 그대로 보여 준다
  error instanceof ApiError && error.status >= 400 && error.status < 500
    ? error.message
    : '글을 수정하지 못했습니다. 다시 시도해 주세요.';

export const PostEdit = ({ postId }: { postId: string }) => {
  const router = useRouter();
  const { canWrite, isPending: isUserPending } = useCurrentUser();
  const { data: post, isPending, isError, error, refetch } = usePost(postId);
  const editPost = useEditPost(postId);

  // 비로그인·밴·다른 사람 글·없는(숨긴) 글이면 목록으로 돌려보낸다
  const isForbidden =
    (!isUserPending && !canWrite) || isNotFoundError(error) || (post !== undefined && !post.isMine);

  useEffect(() => {
    if (isForbidden) router.replace('/board');
  }, [isForbidden, router]);

  if (isForbidden) return null;
  if (isPending || isUserPending) return <LoadingState message="게시글을 불러오는 중입니다…" />;
  if (isError) {
    return <ErrorState message="게시글을 불러오지 못했습니다." onRetry={() => refetch()} />;
  }

  return (
    <section>
      <h1 className="mb-24 text-24 leading-[32px] font-bold">게시글 수정</h1>
      <PostForm
        defaultValues={{ title: post.title, contentHtml: post.contentHtml }}
        initialImageKeys={post.imageKeys}
        submitLabel="수정"
        isSubmitting={editPost.isPending}
        errorMessage={editPost.isError ? getErrorMessage(editPost.error) : undefined}
        // 뒤로 가기 대신 상세로: 수정 주소로 바로 들어온 경우 사이트 밖으로 나가지 않게 한다
        onCancel={() => router.push(`/board/${postId}`)}
        onSubmit={(request) =>
          editPost.mutate(request, { onSuccess: () => router.push(`/board/${postId}`) })
        }
      />
    </section>
  );
};
