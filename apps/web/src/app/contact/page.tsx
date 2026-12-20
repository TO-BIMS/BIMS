import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import { InquiryWrite } from '@/components/pages/contact';
import { courseKeys } from '@/lib/query/query-key';
import { listCourseCards } from '@/lib/server/courses';

const ContactPage = async () => {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: courseKeys.list(),
    queryFn: listCourseCards,
  });

  return (
    <div className="mx-auto w-full max-w-568 md:max-w-1200">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <InquiryWrite />
      </HydrationBoundary>
    </div>
  );
};

export default ContactPage;
