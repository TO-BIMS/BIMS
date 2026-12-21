import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { InquiryWrite } from '@/components/pages/contact';
import { PageContainer } from '@/components/ui';
import { courseKeys } from '@/lib/query/query-key';
import { listCourseCards } from '@/lib/server/courses';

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
