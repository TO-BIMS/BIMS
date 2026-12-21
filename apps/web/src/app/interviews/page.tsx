import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { CmsPostList } from '@/components/pages/cms';
import { PageContainer } from '@/components/ui';
import { CMS_PAGE_SIZE } from '@/lib/constants';
import { cmsPostKeys } from '@/lib/query/query-key';
import { listCmsPosts } from '@/lib/server/cms';
import { getRawPage, resolvePage } from '@/lib/utils/pagination';
import { normalizeSearchQuery } from '@/lib/utils/search';

const InterviewsPage = async ({ searchParams }: PageProps<'/interviews'>) => {
  const { page, q } = await searchParams;
  const rawPage = getRawPage(page);
  const query = normalizeSearchQuery(q);

  // 키는 CmsPostList의 useCmsPosts와 같아야 캐시를 이어받는다
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: cmsPostKeys.list('INTERVIEW', requestedPage, query),
    queryFn: () =>
      listCmsPosts({
        type: 'INTERVIEW',
        page: requestedPage,
        limit: CMS_PAGE_SIZE,
        q: query || undefined,
      }),
  });

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostList type="INTERVIEW" rawPage={rawPage} q={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default InterviewsPage;
