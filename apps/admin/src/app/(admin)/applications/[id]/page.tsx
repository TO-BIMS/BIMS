import { ApiError } from '@repo/api';
import { idParam } from '@repo/db/schemas';
import { buttonVariants, Icon, PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ApplicationDetail } from '@/components/pages/applications';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { applicationKeys } from '@/lib/query/query-key';
import { findApplication, toDetail } from '@/lib/server/applications';

export const generateMetadata = (): Metadata => createPageMetadata('신청 상세');

const ApplicationDetailPage = async ({ params, searchParams }: PageProps<'/applications/[id]'>) => {
  await requirePageAccess('APPLICATIONS');
  const { id } = await params;
  // 들어온 목록의 조건. 주소로 바로 들어왔으면 없다
  const list = (await searchParams).list?.toString();

  // 형식이 틀린 id로 조회하면 DB 오류(500)가 나서 먼저 막는다
  if (!idParam.safeParse(id).success) notFound();
  const doc = await findApplication(id).catch((error: unknown) => {
    // 없는 신청만 404로 보내고 DB 장애 등은 에러 화면으로 넘긴다
    if (error instanceof ApiError) return null;
    throw error;
  });
  if (!doc) notFound();

  const queryClient = new QueryClient();
  queryClient.setQueryData(applicationKeys.detail(id), await toDetail(doc));

  return (
    <PageContainer variant="admin" className="flex flex-col gap-16">
      <Link
        href={list ? `/applications?${list}` : '/applications'}
        className={buttonVariants({ variant: 'link', className: 'self-start text-15' })}
      >
        <Icon type="chevron-left" className="size-16" />
        신청 목록
      </Link>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <ApplicationDetail id={id} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default ApplicationDetailPage;
