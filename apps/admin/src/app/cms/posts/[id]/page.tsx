import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { CmsPostEditView } from '@/components/pages/cms';
import { getAdminSession } from '@/lib/auth';
import { cmsPostKeys } from '@/lib/query/query-key';
import { getAdminCmsPost } from '@/lib/server/cms';

const CmsPostEditPage = async ({ params }: PageProps<'/cms/posts/[id]'>) => {
  const { id } = await params;

  const queryClient = new QueryClient();
  const session = await getAdminSession(await headers());

  // manager는 볼 수 없는 글이라 미리 가져오지 않는다
  if (session && session.user.role !== 'manager') {
    await queryClient.prefetchQuery({
      queryKey: cmsPostKeys.detail(id),
      queryFn: () => getAdminCmsPost(id),
    });
  }

  return (
    <PageContainer variant="admin">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CmsPostEditView postId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsPostEditPage;
