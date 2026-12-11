import { toIsoDate } from './to-iso-date';

describe('toIsoDate', () => {
  it('유닉스 초·밀리초·ISO 문자열을 모두 ISO로 바꾼다', () => {
    expect(toIsoDate(1796716966)).toBe(new Date(1796716966 * 1000).toISOString());
    expect(toIsoDate('1796716966')).toBe(new Date(1796716966 * 1000).toISOString());
    expect(toIsoDate(1796716966000)).toBe(new Date(1796716966000).toISOString());
    expect(toIsoDate('2026-12-10T00:00:00.000Z')).toBe('2026-12-10T00:00:00.000Z');
  });

  it('읽을 수 없으면 빈 문자열', () => {
    expect(toIsoDate(null)).toBe('');
    expect(toIsoDate('not a date')).toBe('');
  });
});
