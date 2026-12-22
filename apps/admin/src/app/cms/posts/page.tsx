import { buttonVariants, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';
import Link from 'next/link';

import { CmsPostFilters, CmsPostsView } from '@/components/pages/cms';
import { getAdminSession } from '@/lib/auth';
import { cmsPostKeys } from '@/lib/query/query-key';
import { adminCmsPostListQuerySchema } from '@/lib/schema/cms';
import { listAdminCmsPosts } from '@/lib/server/cms';

const CmsPostListPage = async ({ searchParams }: PageProps<'/cms/posts'>) => {
  // 주소의 조건이 잘못됐으면 뉴스 전체 목록을 보여 준다
  const parsed = adminCmsPostListQuerySchema.safeParse(await searchParams);
  const conditions = parsed.data ?? adminCmsPostListQuerySchema.parse({});
  const query = { ...conditions, type: conditions.type ?? 'NEWS' };

  // 키는 useCmsPosts와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  const session = await getAdminSession(await headers());
  // manager는 볼 수 없는 목록이라 미리 가져오지 않는다
  if (session && session.user.role !== 'manager') {
    await queryClient.prefetchQuery({
      queryKey: cmsPostKeys.list(query),
      queryFn: () => listAdminCmsPosts(query),
    });
  }

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div className="flex items-center justify-between">
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          뉴스 · 인터뷰
        </h1>
        <Link
          href={`/cms/posts/new?type=${query.type}`}
          className={buttonVariants({ variant: 'primary' })}
        >
          글쓰기
        </Link>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostFilters />
        <CmsPostsView key={JSON.stringify(query)} query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsPostListPage;
