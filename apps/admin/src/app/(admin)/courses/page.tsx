import { buttonVariants, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';

import { CoursesView } from '@/components/pages/courses';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { courseKeys } from '@/lib/query/query-key';
import { listAdminCourses } from '@/lib/server/courses';

export const generateMetadata = (): Metadata => createPageMetadata('과정');

const CoursesPage = async () => {
  await requirePageAccess('COURSES');
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses });

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">과정</h1>
          <p className="mt-4 text-14 leading-[20px] text-text-secondary">
            과정을 만들면 공개 사이트에 과정 상세 페이지가 생깁니다.
          </p>
        </div>
        <Link href="/courses/new" className={buttonVariants({})}>
          과정 등록
        </Link>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CoursesView />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default CoursesPage;
