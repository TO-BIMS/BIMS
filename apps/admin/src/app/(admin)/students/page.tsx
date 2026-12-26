import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { StudentFilters, StudentsView } from '@/components/pages/students';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { cohortKeys, studentKeys } from '@/lib/query/query-key';
import { studentListQuerySchema } from '@/lib/schema/students';
import { listAdminCohorts } from '@/lib/server/cohorts';
import { listStudents } from '@/lib/server/students';

export const generateMetadata = (): Metadata => createPageMetadata('수강생 목록');

const StudentsPage = async ({ searchParams }: PageProps<'/students'>) => {
  const { role } = await requirePageAccess('STUDENTS_VIEW');
  // 주소의 조건이 잘못됐으면 전체 목록을 보여 준다
  const parsed = studentListQuerySchema.safeParse(await searchParams);
  const query = parsed.data ?? studentListQuerySchema.parse({});

  // 키는 useStudents·useCohorts와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: studentKeys.list(query),
      queryFn: () => listStudents(query),
    }),
    queryClient.prefetchQuery({
      queryKey: cohortKeys.list(),
      queryFn: () => listAdminCohorts(undefined, role),
    }),
  ]);

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          수강생 목록
        </h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          수강을 확정한 지원자가 수강생으로 등록됩니다.
        </p>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <StudentFilters query={query} />
        <StudentsView query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default StudentsPage;
