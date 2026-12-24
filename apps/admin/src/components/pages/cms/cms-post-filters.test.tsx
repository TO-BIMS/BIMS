import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { CmsPostFilters } from './cms-post-filters';

// 필터가 주소의 조건을 어떻게 바꾸는지 확인한다
const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams('type=INTERVIEW&status=DRAFT&page=3'),
}));

let container: HTMLDivElement;
let root: Root;

const chooseStatus = (value: string) =>
  act(() => {
    const select = container.querySelector('select')!;
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  push.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(<CmsPostFilters />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('CmsPostFilters (09번, ADM-14)', () => {
  it('상태를 고르면 유형은 두고 1쪽으로 돌아간다', () => {
    chooseStatus('HIDDEN');
    expect(push).toHaveBeenCalledWith('/cms/posts?type=INTERVIEW&status=HIDDEN');
  });

  it('전체를 고르면 status를 보내지 않는다', () => {
    chooseStatus('');
    expect(push).toHaveBeenCalledWith('/cms/posts?type=INTERVIEW');
  });

  it('유형 탭은 상태를 두고 1쪽으로 가는 링크다', () => {
    const hrefs = [...container.querySelectorAll('nav a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual([
      '/cms/posts?type=NEWS&status=DRAFT',
      '/cms/posts?type=INTERVIEW&status=DRAFT',
    ]);
  });

  it('글쓰기는 지금 보는 유형의 새 글로 간다', () => {
    const link = [...container.querySelectorAll('a')].at(-1);
    expect(link?.textContent).toBe('글쓰기');
    expect(link?.getAttribute('href')).toBe('/cms/posts/new?type=INTERVIEW');
  });
});
