import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { PostList } from '@/components/pages/board';
import { postKeys } from '@/lib/query/query-key';
import { listPosts } from '@/lib/server/board';
import { resolvePage } from '@/lib/utils/pagination';

const BoardPage = async ({ searchParams }: PageProps<'/board'>) => {
  const { page, q } = await searchParams;
  // ?page=1&page=2처럼 여러 개면 첫 값을 쓴다(useSearchParams.get과 같은 동작)
  const rawPage = (Array.isArray(page) ? page[0] : page) ?? null;
  // 주소에 직접 넣은 51자 이상 검색어는 API가 400을 주므로 00번 상한(50자)까지만 쓴다.
  // 자른 끝에 이모지 반쪽이 남으면 요청 주소를 만들지 못하므로 지운다
  const query = ((Array.isArray(q) ? q[0] : q) ?? '')
    .trim()
    .slice(0, 50)
    .replace(/[\uD800-\uDBFF]$/, '');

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
