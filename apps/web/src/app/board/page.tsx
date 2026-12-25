import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { redirect } from 'next/navigation';

import { PostList } from '@/components/pages/board';
import { postKeys } from '@/lib/query/query-key';
import type { PostPage } from '@/lib/schema/board';
import { listPosts } from '@/lib/server/board';
import { getListHref, getRawPage, isInvalidPage, resolvePage } from '@/lib/utils/pagination';
import { normalizeSearchQuery } from '@/lib/utils/search';

const BoardPage = async ({ searchParams }: PageProps<'/board'>) => {
  const { page, q } = await searchParams;
  const rawPage = getRawPage(page);
  const query = normalizeSearchQuery(q);

  // 키는 PostList의 usePosts와 같아야 캐시를 이어받는다
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const queryClient = new QueryClient();
  const queryKey = postKeys.list(requestedPage, query);
  await queryClient.prefetchQuery({
    queryKey,
    queryFn: () => listPosts(requestedPage, query || undefined),
  });

  // 조회에 실패하면 데이터가 없어 이동하지 않고 화면이 오류를 보여 준다
  const list = queryClient.getQueryData<PostPage>(queryKey);
  if (list && isInvalidPage(rawPage, list.page.totalPages)) redirect(getListHref('/board', query));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostList rawPage={rawPage} q={query} />
    </HydrationBoundary>
  );
};

export default BoardPage;
