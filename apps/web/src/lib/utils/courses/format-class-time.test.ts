import { formatClassTime } from './format-class-time';

describe('formatClassTime', () => {
  it('월~금이면 평일로 쓴다', () => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'] as const;
    expect(formatClassTime({ days: [...days], start: '09:00', end: '18:00' })).toBe(
      '평일 09:00 ~ 18:00',
    );
  });

  it('그 밖의 요일은 하나씩 쓴다', () => {
    expect(formatClassTime({ days: ['MON', 'WED', 'FRI'], start: '19:00', end: '22:00' })).toBe(
      '월·수·금 19:00 ~ 22:00',
    );
  });
});
