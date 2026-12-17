import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { PostEdit } from '@/components/pages/board';
import { getMemberSession } from '@/lib/auth';
import { postKeys } from '@/lib/query/query-key';
import { getPostDetail } from '@/lib/server/board';

const BoardEditPage = async ({ params }: PageProps<'/board/[id]/edit'>) => {
  const { id } = await params;
  // 비로그인이면 PostEdit이 막으므로 채우지 않는다. isMine 확인은 PostEdit이 한다
  const session = await getMemberSession(await headers());
  const queryClient = new QueryClient();
  if (session) {
    await queryClient.prefetchQuery({
      queryKey: postKeys.detail(id),
      queryFn: () => getPostDetail(id, session.user.id),
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostEdit postId={id} />
    </HydrationBoundary>
  );
};

export default BoardEditPage;
