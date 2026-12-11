import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { isNotFoundError } from '@/api/core';
import { LoadingState, PostDetail } from '@/components/pages/board';
import { postDetailQueryOptions } from '@/lib/query/query-options/board';

/** 서버에서 글을 미리 받아, 없거나 숨긴 글이면 404 화면을 보여 준다 */
const PostDetailLoader = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id: postId } = await params;
  const queryClient = new QueryClient();

  let isMissing = false;
  try {
    await queryClient.fetchQuery(postDetailQueryOptions(postId));
  } catch (error) {
    // 404 외의 오류(네트워크 등)는 클라이언트에서 다시 요청해 에러 상태를 보여 준다
    isMissing = isNotFoundError(error);
  }
  if (isMissing) notFound();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostDetail postId={postId} />
    </HydrationBoundary>
  );
};

const BoardDetailPage = ({ params }: PageProps<'/board/[id]'>) => (
  <Suspense fallback={<LoadingState message="게시글을 불러오는 중입니다…" />}>
    <PostDetailLoader params={params} />
  </Suspense>
);

export default BoardDetailPage;
