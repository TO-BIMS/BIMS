import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { BannerAddButton, BannersView } from '@/components/pages/banners';
import { requirePageAccess } from '@/lib/auth';
import { bannerKeys } from '@/lib/query/query-key';
import { listAdminBanners } from '@/lib/server/cms';

const CmsBannersPage = async () => {
  await requirePageAccess('CMS');
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: bannerKeys.all,
    queryFn: listAdminBanners,
  });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <div className="flex items-center justify-between">
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            Hero 배너
          </h1>
          <BannerAddButton />
        </div>
        <BannersView />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsBannersPage;
