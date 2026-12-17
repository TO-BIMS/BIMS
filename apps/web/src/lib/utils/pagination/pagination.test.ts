import { getListHref } from './get-list-href';
import { getRawPage } from './get-raw-page';
import { getTotalPages } from './get-total-pages';
import { paginate } from './pagination';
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

  it('주소의 page 값은 첫 값 그대로, 없으면 null', () => {
    expect(getRawPage(undefined)).toBeNull();
    expect(getRawPage('2')).toBe('2');
    expect(getRawPage(['3', '4'])).toBe('3');
  });

  it('목록 주소: 빈 검색어와 1쪽은 넣지 않는다', () => {
    expect(getListHref('/board', '')).toBe('/board');
    expect(getListHref('/board', '', 2)).toBe('/board?page=2');
    expect(getListHref('/news', '안내')).toBe('/news?q=%EC%95%88%EB%82%B4');
    expect(getListHref('/news', '안내', 3)).toBe('/news?q=%EC%95%88%EB%82%B4&page=3');
  });
});
