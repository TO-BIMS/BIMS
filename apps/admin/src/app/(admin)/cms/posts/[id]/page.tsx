import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { CmsPostEditView } from '@/components/pages/cms';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cmsPostKeys } from '@/lib/query/query-key';
import { getAdminCmsPost } from '@/lib/server/cms';

export const generateMetadata = (): Metadata => createPageMetadata('뉴스 · 인터뷰 편집');

const CmsPostEditPage = async ({ params }: PageProps<'/cms/posts/[id]'>) => {
  await requirePageAccess('CMS');
  const { id } = await params;

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: cmsPostKeys.detail(id),
    queryFn: () => getAdminCmsPost(id),
  });

  return (
    <PageContainer variant="admin">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostEditView postId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsPostEditPage;
