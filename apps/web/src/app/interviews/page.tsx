import { InterviewList } from '@/components/pages/interviews';

// 데이터는 클라이언트에서 받는다(MSW 개발 중에는 서버 prefetch를 하지 않는다, AGENTS.md "MSW 목업 구조").
// 쪽 번호는 서버에서 읽어 넘겨, 제목·검색창이 첫 HTML에 들어가게 한다
const InterviewsPage = async ({ searchParams }: PageProps<'/interviews'>) => {
  const { page } = await searchParams;
  // ?page=1&page=2처럼 여러 개면 첫 값을 쓴다(useSearchParams.get과 같은 동작)
  const rawPage = (Array.isArray(page) ? page[0] : page) ?? null;
  return <InterviewList rawPage={rawPage} />;
};

export default InterviewsPage;
