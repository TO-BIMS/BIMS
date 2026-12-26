'use client';

import { useRouter } from 'next/navigation';

import { PageHeading } from '@/components/ui';
import { useCreatePost } from '@/hooks/board';
import { getSubmitErrorMessage } from '@/lib/utils/board';

import { PostForm } from './post-form';

export const PostWrite = () => {
  const router = useRouter();
  const createPost = useCreatePost();

  return (
    <section>
      <PageHeading
        label="COMMUNITY"
        title="글쓰기"
        description="커뮤니티 이용 규칙을 지켜 주세요. 규칙을 어기면 이용이 제한될 수 있습니다."
        className="mb-18 md:mb-28"
      />
      <PostForm
        submitLabel="등록하기"
        // 성공한 뒤 상세로 옮겨 가는 동안에도 막아 두 번 등록되지 않게 한다
        isSubmitting={createPost.isPending || createPost.isSuccess}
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
