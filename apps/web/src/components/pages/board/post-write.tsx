'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { ApiError } from '@/api/core';
import { useCurrentUser } from '@/hooks/auth';
import { useCreatePost } from '@/hooks/board';

import { PostForm } from './post-form';
import { LoadingState } from './status-message';

const getErrorMessage = (error: Error | null) =>
  // 서버가 알려 준 이유(검사 실패·업로드 만료·밴 등)는 그대로 보여 준다
  error instanceof ApiError && error.status >= 400 && error.status < 500
    ? error.message
    : '글을 등록하지 못했습니다. 다시 시도해 주세요.';

export const PostWrite = () => {
  const router = useRouter();
  const { canWrite, isPending } = useCurrentUser();
  const createPost = useCreatePost();
  const isForbidden = !isPending && !canWrite;

  // 비로그인·밴은 목록으로 돌려보낸다 (비로그인은 proxy.ts가 로그인으로 먼저 보낸다, docs/specs/03)
  useEffect(() => {
    if (isForbidden) router.replace('/board');
  }, [isForbidden, router]);

  if (isPending) return <LoadingState message="회원 정보를 확인하는 중입니다…" />;
  if (isForbidden) return null;

  return (
    <section>
      <h1 className="mb-24 text-24 leading-[32px] font-bold">게시글 작성</h1>
      <PostForm
        submitLabel="등록하기"
        isSubmitting={createPost.isPending}
        errorMessage={createPost.isError ? getErrorMessage(createPost.error) : undefined}
        // 뒤로 가기 대신 목록으로: 작성 주소로 바로 들어온 경우 사이트 밖으로 나가지 않게 한다
        onCancel={() => router.push('/board')}
        onSubmit={(request) =>
          createPost.mutate(request, { onSuccess: (post) => router.push(`/board/${post.id}`) })
        }
      />
    </section>
  );
};
