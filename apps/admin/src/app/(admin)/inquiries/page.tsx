import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { InquiriesView, InquiryFilters } from '@/components/pages/inquiries';
import { requirePageAccess } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { courseKeys, inquiryKeys } from '@/lib/query/query-key';
import { inquiryListQuerySchema, type AdminInquiryPage } from '@/lib/schema/inquiries';
import { listAdminCourses } from '@/lib/server/courses';
import { findInquiry, listInquiries, toDetail } from '@/lib/server/inquiries';

export const generateMetadata = (): Metadata => createPageMetadata('문의');

const Page = async ({ searchParams }: PageProps<'/inquiries'>) => {
  await requirePageAccess('INQUIRIES');
  // 주소의 조건이 잘못됐으면 전체 목록을 보여 준다
  const parsed = inquiryListQuerySchema.safeParse(await searchParams);
  const query = parsed.data ?? inquiryListQuerySchema.parse({});

  // 키는 useInquiries·useCourses와 같아야 캐시를 이어받는다
  const queryClient = new QueryClient();
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: courseKeys.list(), queryFn: listAdminCourses }),
    queryClient.prefetchQuery({
      queryKey: inquiryKeys.list(query),
      queryFn: () => listInquiries(query),
    }),
  ]);
  const list = queryClient.getQueryData<AdminInquiryPage>(inquiryKeys.list(query));
  const firstId = list?.data[0]?.id;
  if (firstId) {
    await queryClient.prefetchQuery({
      queryKey: inquiryKeys.detail(firstId),
      queryFn: async () => toDetail(await findInquiry(firstId)),
    });
  }

  return (
    <PageContainer variant="admin" className="flex flex-col gap-24">
      <div>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">문의</h1>
        <p className="mt-4 text-14 leading-[20px] text-text-secondary">
          답변을 보내면 문의자 이메일로 발송됩니다.
        </p>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <InquiryFilters />
        <InquiriesView key={JSON.stringify(query)} query={query} />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default Page;
