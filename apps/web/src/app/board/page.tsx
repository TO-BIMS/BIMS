import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { PostList } from '@/components/pages/board';
import { postKeys } from '@/lib/query/query-key';
import { listPosts } from '@/lib/server/board';
import { resolvePage } from '@/lib/utils/pagination';
import { normalizeSearchQuery } from '@/lib/utils/search';

const BoardPage = async ({ searchParams }: PageProps<'/board'>) => {
  const { page, q } = await searchParams;
  // ?page=1&page=2처럼 여러 개면 첫 값을 쓴다(useSearchParams.get과 같은 동작)
  const rawPage = (Array.isArray(page) ? page[0] : page) ?? null;
  const query = normalizeSearchQuery(q);

  // 키는 PostList의 usePosts와 같아야 캐시를 이어받는다
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: postKeys.list(requestedPage, query),
    queryFn: () => listPosts(requestedPage, query || undefined),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostList rawPage={rawPage} q={query} />
    </HydrationBoundary>
  );
};

export default BoardPage;
