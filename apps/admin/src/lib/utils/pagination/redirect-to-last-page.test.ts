import { redirect } from 'next/navigation';

import { redirectToLastPage } from './redirect-to-last-page';

vi.mock('next/navigation', () => ({ redirect: vi.fn() }));

const getHref = (page: number) => `/list?status=OPEN&page=${page}`;
const pageOf = (page: number, total: number, totalPages: number) => ({
  page,
  limit: 20,
  total,
  totalPages,
});

beforeEach(() => vi.mocked(redirect).mockClear());

describe('redirectToLastPage', () => {
  it('마지막 쪽보다 큰 쪽이면 조건을 유지한 마지막 쪽으로 보낸다', () => {
    redirectToLastPage(pageOf(3, 40, 2), getHref);
    expect(redirect).toHaveBeenCalledExactlyOnceWith('/list?status=OPEN&page=2');
  });

  it.each([
    ['마지막 쪽', pageOf(2, 40, 2)],
    ['남은 항목이 없는 목록', pageOf(3, 0, 0)],
  ])('%s에서는 옮기지 않는다', (_, page) => {
    redirectToLastPage(page, getHref);
    expect(redirect).not.toHaveBeenCalled();
  });
});
