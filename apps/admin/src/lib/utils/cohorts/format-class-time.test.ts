import { formatClassTime } from './format-class-time';

const time = { start: '09:00', end: '18:00' };

describe('formatClassTime (ADM-22 기본 정보)', () => {
  it('이어진 요일은 ~, 떨어진 요일은 ·로 잇는다', () => {
    expect(formatClassTime({ days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], ...time })).toBe(
      '월~금 09:00 ~ 18:00',
    );
    expect(formatClassTime({ days: ['MON', 'WED', 'FRI'], ...time })).toBe(
      '월·수·금 09:00 ~ 18:00',
    );
    expect(formatClassTime({ days: ['SAT'], ...time })).toBe('토 09:00 ~ 18:00');
  });
});
