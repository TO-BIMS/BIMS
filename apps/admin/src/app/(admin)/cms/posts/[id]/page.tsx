import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { CmsPostEditView } from '@/components/pages/cms';
import { requirePageAccess } from '@/lib/auth';
import { cmsPostKeys } from '@/lib/query/query-key';
import { getAdminCmsPost } from '@/lib/server/cms';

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
