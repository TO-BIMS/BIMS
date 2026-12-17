import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { PostDetail } from '@/components/pages/board';
import { getMemberSession } from '@/lib/auth';
import { commentKeys, postKeys } from '@/lib/query/query-key';
import { getPostDetail, listComments } from '@/lib/server/board';

// 없거나 숨긴 글이면 prefetch가 실패해 캐시에 남지 않고, PostDetail이 404를 받아 notFound()를 부른다
const BoardDetailPage = async ({ params }: PageProps<'/board/[id]'>) => {
  const { id } = await params;
  // isMine 계산용(GET 상세·댓글 Route Handler와 같다)
  const session = await getMemberSession(await headers());
  const viewerId = session?.user.id;
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: postKeys.detail(id),
      queryFn: () => getPostDetail(id, viewerId),
    }),
    queryClient.prefetchQuery({
      queryKey: commentKeys.list(id),
      queryFn: () => listComments(id, viewerId),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostDetail postId={id} />
    </HydrationBoundary>
  );
};

export default BoardDetailPage;
