'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useCurrentUser } from '@/hooks/auth';
import { useCreatePost } from '@/hooks/board';
import { getSubmitErrorMessage } from '@/lib/utils/board';

import { PostForm } from './post-form';
import { LoadingState } from './status-message';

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
      <p className="mb-4 text-14 leading-[20px] font-bold text-text-link">COMMUNITY</p>
      <h1 className="text-24 leading-[32px] font-bold text-text-primary">게시글 작성</h1>
      <p className="mt-8 mb-24 text-16 leading-[24px] text-text-body">
        커뮤니티 이용 규칙을 지켜 주세요. 규칙을 어기면 이용이 제한될 수 있어요.
      </p>
      <PostForm
        submitLabel="등록하기"
        isSubmitting={createPost.isPending}
        errorMessage={
          createPost.isError
            ? getSubmitErrorMessage(
                createPost.error,
                '글을 등록하지 못했습니다. 다시 시도해 주세요.',
              )
            : undefined
        }
        // 뒤로 가기 대신 목록으로: 작성 주소로 바로 들어온 경우 사이트 밖으로 나가지 않게 한다
        onCancel={() => router.push('/board')}
        onSubmit={(request) =>
          createPost.mutate(request, { onSuccess: (post) => router.push(`/board/${post.id}`) })
        }
      />
    </section>
  );
};
