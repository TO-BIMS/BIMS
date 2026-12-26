import { PageContainer } from '@repo/ui';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { InquiryWrite } from '@/components/pages/contact';
import { createPageMetadata } from '@/lib/metadata';
import { courseKeys } from '@/lib/query/query-key';
import { listCourseCards } from '@/lib/server/courses';

export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '문의하기', isIndexable: true });

const ContactPage = async () => {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: courseKeys.list(),
    queryFn: listCourseCards,
  });

  return (
    <PageContainer width={760}>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <InquiryWrite />
      </HydrationBoundary>
    </PageContainer>
  );
};

export default ContactPage;
