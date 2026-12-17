import { normalizeSearchQuery } from './normalize-search-query';

describe('normalizeSearchQuery', () => {
  it('없으면 빈 문자열, 앞뒤 공백은 지운다', () => {
    expect(normalizeSearchQuery(undefined)).toBe('');
    expect(normalizeSearchQuery('  안내  ')).toBe('안내');
  });

  it('여러 개면 첫 값을 쓴다', () => {
    expect(normalizeSearchQuery(['첫째', '둘째'])).toBe('첫째');
  });

  it('50자까지는 그대로, 51자부터는 50자로 자른다', () => {
    expect(normalizeSearchQuery('가'.repeat(50))).toBe('가'.repeat(50));
    expect(normalizeSearchQuery('가'.repeat(51))).toBe('가'.repeat(50));
  });

  it('50자 경계에서 잘린 이모지 반쪽은 지운다', () => {
    // 이모지는 2칸이라 49자 + 이모지면 50번째 칸에 앞쪽 반만 남는다
    expect(normalizeSearchQuery(`${'가'.repeat(49)}😀`)).toBe('가'.repeat(49));
  });
});
