'use client';

import { useRouter } from 'next/navigation';

import { ErrorState, PageHeading } from '@/components/ui';
import { useEditPost, usePost } from '@/hooks/board';
import { getSubmitErrorMessage } from '@/lib/utils/board';

import { LoadingState } from './loading-state';
import { PostForm } from './post-form';

export const PostEdit = ({ postId }: { postId: string }) => {
  const router = useRouter();
  const { data: post, isPending, isError, error, refetch } = usePost(postId);
  const editPost = useEditPost(postId);

  // 권한(활성 회원·내 글)은 page(서버)가 확인하고 글을 채워 넘긴다
  if (isPending) return <LoadingState message="게시글을 불러오는 중입니다…" />;
  if (isError) {
    return <ErrorState message={error.message} onRetry={() => refetch()} />;
  }

  return (
    <section>
      <PageHeading
        label="COMMUNITY"
        title="글 수정"
        description="커뮤니티 이용 규칙을 지켜 주세요. 규칙을 어기면 이용이 제한될 수 있어요."
        className="mb-18 md:mb-28"
      />
      <PostForm
        defaultValues={{ title: post.title, contentHtml: post.contentHtml }}
        initialImageKeys={post.imageKeys}
        submitLabel="수정하기"
        isSubmitting={editPost.isPending}
        errorMessage={
          editPost.isError
            ? getSubmitErrorMessage(editPost.error, '글을 수정하지 못했습니다. 다시 시도해 주세요.')
            : undefined
        }
        // 뒤로 가기 대신 상세로: 수정 주소로 바로 들어온 경우 사이트 밖으로 나가지 않게 한다
        onCancel={() => router.push(`/board/${postId}`)}
        onSubmit={(request) =>
          editPost.mutate(request, { onSuccess: () => router.push(`/board/${postId}`) })
        }
      />
    </section>
  );
};
