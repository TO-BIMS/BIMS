import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { NewsList } from '@/components/pages/news';
import { CMS_PAGE_SIZE } from '@/lib/constants';
import { cmsPostKeys } from '@/lib/query/query-key';
import { listCmsPosts } from '@/lib/server/cms';
import { resolvePage } from '@/lib/utils/pagination';
import { normalizeSearchQuery } from '@/lib/utils/search';

const NewsPage = async ({ searchParams }: PageProps<'/news'>) => {
  const { page, q } = await searchParams;
  // ?page=1&page=2처럼 여러 개면 첫 값을 쓴다(useSearchParams.get과 같은 동작)
  const rawPage = (Array.isArray(page) ? page[0] : page) ?? null;
  const query = normalizeSearchQuery(q);

  // 키는 NewsList의 useCmsPosts와 같아야 캐시를 이어받는다
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: cmsPostKeys.list('NEWS', requestedPage, query),
    queryFn: () =>
      listCmsPosts({
        type: 'NEWS',
        page: requestedPage,
        limit: CMS_PAGE_SIZE,
        q: query || undefined,
      }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NewsList rawPage={rawPage} q={query} />
    </HydrationBoundary>
  );
};

export default NewsPage;
