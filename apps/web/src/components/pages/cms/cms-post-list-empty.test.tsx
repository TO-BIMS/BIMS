import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { CmsPostList } from './cms-post-list';

// 목록이 비었을 때 검색어 유무로 문구가 갈리는지 확인한다(09번 완료 기준). 데이터 훅은 빈 목록을 주는 가짜로 바꾼다
vi.mock('@/hooks/cms', () => ({
  useCmsPosts: () => ({
    data: { data: [], page: { page: 1, limit: 8, total: 0, totalPages: 0 } },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
  usePrefetchCmsPosts: () => {},
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn() }),
}));

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  // React에 테스트 환경임을 알려 act 경고를 끈다
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe.each([
  { type: 'INTERVIEW', path: '/interviews' },
  { type: 'NEWS', path: '/news' },
] as const)('CmsPostList $type 빈 목록', ({ type, path }) => {
  it('검색어가 있으면 "검색 결과가 없습니다."와 전체 목록 링크를 보인다', () => {
    act(() => root.render(<CmsPostList type={type} rawPage={null} q="없는제목" />));

    expect(container.textContent).toContain('검색 결과가 없습니다.');
    expect(container.textContent).not.toContain('아직 작성된 글이 없습니다.');
    const allLink = [...container.querySelectorAll('a')].find(
      (link) => link.textContent === '전체 목록 보기',
    );
    expect(allLink?.getAttribute('href')).toBe(path);
  });

  it('검색어가 없으면 "아직 작성된 글이 없습니다."를 보인다', () => {
    act(() => root.render(<CmsPostList type={type} rawPage={null} q="" />));

    expect(container.textContent).toContain('아직 작성된 글이 없습니다.');
    expect(container.textContent).not.toContain('검색 결과가 없습니다.');
  });
});
