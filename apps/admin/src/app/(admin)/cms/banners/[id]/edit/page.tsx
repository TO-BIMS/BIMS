import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { headers } from 'next/headers';

import { BannerEditView } from '@/components/pages/banners';
import { getAdminSession } from '@/lib/auth';
import { bannerKeys } from '@/lib/query/query-key';
import { listAdminBanners } from '@/lib/server/cms';

const BannerEditPage = async ({ params }: PageProps<'/cms/banners/[id]/edit'>) => {
  const { id } = await params;

  const queryClient = new QueryClient();
  const session = await getAdminSession(await headers());
  // manager는 볼 수 없는 화면이라 미리 가져오지 않는다
  if (session && session.user.role !== 'manager') {
    await queryClient.prefetchQuery({
      queryKey: bannerKeys.all,
      queryFn: listAdminBanners,
    });
  }

  return (
    <PageContainer variant="admin">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <BannerEditView bannerId={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default BannerEditPage;
