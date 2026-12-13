import { Suspense } from 'react';

import { LoadingState, PostList } from '@/components/pages/board';

// PostList는 useSearchParams로 page를 읽으므로 Suspense가 필요하다
const BoardPage = () => (
  <Suspense fallback={<LoadingState message="게시글을 불러오는 중입니다…" />}>
    <PostList />
  </Suspense>
);

export default BoardPage;
