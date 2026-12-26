import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { CmsPostFilters, CmsPostsView } from '@/components/pages/cms';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cmsPostKeys } from '@/lib/query/query-key';
import { adminCmsPostListQuerySchema } from '@/lib/schema/cms';
import { listAdminCmsPosts } from '@/lib/server/cms';

export const generateMetadata = (): Metadata => createPageMetadata('뉴스 · 인터뷰');

const CmsPostListPage = async ({ searchParams }: PageProps<'/cms/posts'>) => {
  await requirePageAccess('CMS');
  // 주소의 조건이 잘못됐으면 뉴스 전체 목록을 보여 준다
  const parsed = adminCmsPostListQuerySchema.safeParse(await searchParams);
  const conditions = parsed.data ?? adminCmsPostListQuerySchema.parse({});
  const query = { ...conditions, type: conditions.type ?? 'NEWS' };

  // 키는 useCmsPosts와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: cmsPostKeys.list(query),
    queryFn: () => listAdminCmsPosts(query),
  });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
        뉴스 · 인터뷰
      </h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostFilters />
        <CmsPostsView key={JSON.stringify(query)} query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsPostListPage;
