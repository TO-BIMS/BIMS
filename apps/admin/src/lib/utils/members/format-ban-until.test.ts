import { formatBanUntil } from './format-ban-until';

describe('formatBanUntil', () => {
  it('만료일이 없으면 "해제 시까지"를 보여 준다', () => {
    expect(formatBanUntil(null)).toBe('해제 시까지');
  });

  it('만료일은 한국 날짜로 보여 준다', () => {
    expect(formatBanUntil('2027-01-10T14:59:59.000Z')).toBe('2027.01.10');
    expect(formatBanUntil('2027-01-10T15:00:00.000Z')).toBe('2027.01.11');
  });
});
