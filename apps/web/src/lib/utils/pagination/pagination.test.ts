import { getTotalPages } from './get-total-pages';
import { paginate } from './paginate';
import { resolvePage } from './resolve-page';

describe('pagination', () => {
  it('페이지당 10개로 나눈다', () => {
    const items = Array.from({ length: 26 }, (_, index) => index);
    expect(getTotalPages(items.length)).toBe(3);
    expect(paginate(items, 1)).toHaveLength(10);
    expect(paginate(items, 3)).toEqual([20, 21, 22, 23, 24, 25]);
  });

  it('잘못된 page 값은 1쪽', () => {
    expect(resolvePage(null, 3)).toBe(1);
    expect(resolvePage('2', 3)).toBe(2);
    for (const raw of ['0', '-1', '1.5', 'abc', '4']) expect(resolvePage(raw, 3)).toBe(1);
  });
});
