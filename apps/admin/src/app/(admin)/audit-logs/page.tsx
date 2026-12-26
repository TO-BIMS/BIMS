import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { AuditLogFilter, AuditLogsView } from '@/components/pages/audit-logs';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { auditLogKeys } from '@/lib/query/query-key';
import { auditLogListQuerySchema } from '@/lib/schema/audit-logs';
import { listAuditLogs } from '@/lib/server/audit';

export const generateMetadata = (): Metadata => createPageMetadata('감사 로그');

const AuditLogsPage = async ({ searchParams }: PageProps<'/audit-logs'>) => {
  await requirePageAccess('super_admin');
  // 주소의 조건이 잘못됐으면 전체 1쪽을 보여 준다
  const parsed = auditLogListQuerySchema.safeParse(await searchParams);
  const query = parsed.data ?? auditLogListQuerySchema.parse({});

  // 키는 useAuditLogs와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: auditLogKeys.list(query),
    queryFn: () => listAuditLogs(query),
  });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          감사 로그
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          관리자의 변경 작업만 남습니다. 조회만 하는 화면이라 수정 · 삭제할 수 없습니다.
        </p>
      </div>
      <AuditLogFilter query={query} />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <AuditLogsView query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default AuditLogsPage;
