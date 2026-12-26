import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { MemberFilters, MembersView } from '@/components/pages/members';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { memberKeys } from '@/lib/query/query-key';
import { memberListQuerySchema } from '@/lib/schema/members';
import { listMembers } from '@/lib/server/members';

export const generateMetadata = (): Metadata => createPageMetadata('회원 관리');

const CmsMembersPage = async ({ searchParams }: PageProps<'/cms/members'>) => {
  await requirePageAccess('MEMBERS');
  // 주소의 조건이 잘못됐으면 전체 목록을 보여 준다
  const parsed = memberListQuerySchema.safeParse(await searchParams);
  const query = parsed.data ?? memberListQuerySchema.parse({});

  // 키는 useMembers와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: memberKeys.list(query),
    queryFn: () => listMembers(query),
  });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          회원 관리
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          차단된 회원은 커뮤니티에 글과 댓글을 쓸 수 없습니다.
        </p>
      </div>
      <MemberFilters query={query} />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <MembersView query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CmsMembersPage;
