import type { PageMeta } from '@repo/db/schemas';
import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { CmsPostList } from '@/components/pages/cms';
import { CMS_PAGE_SIZE, CMS_POST_PAGES } from '@/lib/constants';
import { createPageMetadata } from '@/lib/metadata';
import { cmsPostKeys } from '@/lib/query/query-key';
import { listCmsPosts } from '@/lib/server/cms';
import { getListHref, getRawPage, isInvalidPage, resolvePage } from '@/lib/utils/pagination';
import { normalizeSearchQuery } from '@/lib/utils/search';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: CMS_POST_PAGES.INTERVIEW.title, isIndexable: true });

const InterviewsPage = async ({ searchParams }: PageProps<'/interviews'>) => {
  const { page, q } = await searchParams;
  const rawPage = getRawPage(page);
  const query = normalizeSearchQuery(q);

  // 키는 CmsPostList의 useCmsPosts와 같아야 캐시를 이어받는다
  const requestedPage = resolvePage(rawPage, Number.POSITIVE_INFINITY);
  const queryClient = new QueryClient();
  const queryKey = cmsPostKeys.list('INTERVIEW', requestedPage, query);
  await queryClient.prefetchQuery({
    queryKey,
    queryFn: () =>
      listCmsPosts({
        type: 'INTERVIEW',
        page: requestedPage,
        limit: CMS_PAGE_SIZE,
        q: query || undefined,
      }),
  });

  // 조회에 실패하면 데이터가 없어 이동하지 않고 화면이 오류를 보여 준다
  const list = queryClient.getQueryData<{ page: PageMeta }>(queryKey);
  if (list && isInvalidPage(rawPage, list.page.totalPages)) {
    redirect(getListHref('/interviews', query));
  }

  return (
    <PageContainer>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostList type="INTERVIEW" rawPage={rawPage} q={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default InterviewsPage;
