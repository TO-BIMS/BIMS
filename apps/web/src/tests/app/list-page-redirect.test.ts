import BoardPage from '@/app/board/page';
import InterviewsPage from '@/app/interviews/page';
import NewsPage from '@/app/news/page';
import { listPosts } from '@/lib/server/board';
import { listCmsPosts } from '@/lib/server/cms';

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  redirect: (url: string) => {
    throw new Error(`이동 ${url}`);
  },
}));
vi.mock('@/lib/server/board', () => ({ listPosts: vi.fn() }));
vi.mock('@/lib/server/cms', () => ({ listCmsPosts: vi.fn() }));

const props = (searchParams: object) =>
  ({ params: Promise.resolve({}), searchParams: Promise.resolve(searchParams) }) as never;
const response = { data: [], page: { page: 1, limit: 10, total: 25, totalPages: 3 } };

beforeEach(() => {
  vi.mocked(listPosts).mockResolvedValue(response);
  vi.mocked(listCmsPosts).mockResolvedValue(response);
});

describe.each([
  ['/board', BoardPage, listPosts],
  ['/news', NewsPage, listCmsPosts],
  ['/interviews', InterviewsPage, listCmsPosts],
] as const)('목록 주소의 쪽 번호: %s', (path, Page, list) => {
  it.each(['0', '-1', '1.5', '4', 'abc', '01', ''])('page=%s이면 1쪽으로 보낸다', async (page) => {
    await expect(Page(props({ page }))).rejects.toThrow(new Error(`이동 ${path}`));
  });

  it('검색어는 유지한다', async () => {
    await expect(Page(props({ page: '4', q: '안내' }))).rejects.toThrow(
      new Error(`이동 ${path}?q=%EC%95%88%EB%82%B4`),
    );
  });

  it('맞는 쪽 번호와 번호 없는 주소는 그대로 보여 준다', async () => {
    await expect(Page(props({}))).resolves.toBeDefined();
    await expect(Page(props({ page: '1' }))).resolves.toBeDefined();
    await expect(Page(props({ page: '3' }))).resolves.toBeDefined();
  });

  it('목록 조회에 실패하면 이동하지 않는다', async () => {
    vi.mocked(list).mockRejectedValue(new Error('조회 실패'));
    await expect(Page(props({ page: '4' }))).resolves.toBeDefined();
  });
});
