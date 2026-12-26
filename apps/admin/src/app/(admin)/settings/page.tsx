import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { SettingsView } from '@/components/pages/settings';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { settingsKeys } from '@/lib/query/query-key';
import { getOperationSettings } from '@/lib/server/settings';

export const generateMetadata = (): Metadata => createPageMetadata('운영 설정');

const SettingsPage = async () => {
  await requirePageAccess('super_admin');

  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey: settingsKeys.all, queryFn: getOperationSettings });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          운영 설정
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          super_admin만 볼 수 있습니다. 바꾼 내용은 감사 로그에 남습니다.
        </p>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <SettingsView />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default SettingsPage;
