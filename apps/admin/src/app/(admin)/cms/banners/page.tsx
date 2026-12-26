import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { BannerAddButton, BannersView } from '@/components/pages/banners';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { bannerKeys } from '@/lib/query/query-key';
import { listAdminBanners } from '@/lib/server/cms';

export const generateMetadata = (): Metadata => createPageMetadata('Hero 배너');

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
          <div>
            <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
              Hero 배너
            </h1>
            <p className="mt-4 text-14 leading-[20px] text-text-secondary">
              메인 홈 맨 위에 순서대로 돌아가며 보입니다.
            </p>
          </div>
          <BannerAddButton />
        </div>
        <BannersView />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsBannersPage;
