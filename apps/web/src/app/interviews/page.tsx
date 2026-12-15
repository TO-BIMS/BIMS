import { Suspense } from 'react';

import { InterviewList, InterviewLoading } from '@/components/pages/interviews';

// 데이터는 클라이언트에서 받는다(MSW 개발 중에는 서버 prefetch를 하지 않는다, AGENTS.md "MSW 목업 구조").
// InterviewList는 useSearchParams로 page를 읽으므로 Suspense가 필요하다
const InterviewsPage = () => (
  <Suspense fallback={<InterviewLoading />}>
    <InterviewList />
  </Suspense>
);

export default InterviewsPage;
