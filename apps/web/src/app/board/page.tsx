import { PostList } from '@/components/pages/board';

// 주소 값은 서버에서 읽어 넘겨 Suspense 없이 그린다(뉴스 목록과 같은 방식). 데이터는 클라이언트에서 받는다
const BoardPage = async ({ searchParams }: PageProps<'/board'>) => {
  const { page, q } = await searchParams;
  // ?page=1&page=2처럼 여러 개면 첫 값을 쓴다(useSearchParams.get과 같은 동작)
  const rawPage = (Array.isArray(page) ? page[0] : page) ?? null;
  const rawQuery = (Array.isArray(q) ? q[0] : q) ?? '';
  return <PostList rawPage={rawPage} rawQuery={rawQuery} />;
};

export default BoardPage;
