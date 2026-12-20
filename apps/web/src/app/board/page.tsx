import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { PostList } from '@/components/pages/board';
import { postKeys } from '@/lib/query/query-key';
import { listPosts } from '@/lib/server/board';
import { getRawPage, resolvePage } from '@/lib/utils/pagination';
import { normalizeSearchQuery } from '@/lib/utils/search';

const BoardPage = async ({ searchParams }: PageProps<'/board'>) => {
  const { page, q } = await searchParams;
  const rawPage = getRawPage(page);
  const query = normalizeSearchQuery(q);

  // 키는 PostList의 usePosts와 같아야 캐시를 이어받는다
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: postKeys.list(requestedPage, query),
    queryFn: () => listPosts(requestedPage, query || undefined),
  });

  return (
    <div className="mx-auto w-full max-w-568 md:max-w-1200">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <PostList rawPage={rawPage} q={query} />
      </HydrationBoundary>
    </div>
  );
};

export default BoardPage;
