import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { BannerEditView } from '@/components/pages/banners';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { bannerKeys } from '@/lib/query/query-key';
import { listAdminBanners } from '@/lib/server/cms';

export const generateMetadata = (): Metadata => createPageMetadata('배너 수정');

const BannerEditPage = async ({ params }: PageProps<'/cms/banners/[id]/edit'>) => {
  await requirePageAccess('CMS');
  const { id } = await params;

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: bannerKeys.all,
    queryFn: listAdminBanners,
  });

  return (
    <PageContainer variant="admin">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <BannerEditView bannerId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default BannerEditPage;
