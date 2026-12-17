import { describe, expect, it } from 'vitest';

import { judgeScan } from './judge-scan';

// 수업 09:00~18:00 KST
const schedule = {
  startAt: new Date('2026-12-17T09:00:00+09:00'),
  endAt: new Date('2026-12-17T18:00:00+09:00'),
};
const at = (time: string) => new Date(`2026-12-17T${time}+09:00`);
const checkedIn = { checkInAt: at('08:50:00'), checkOutAt: null };

describe('judgeScan', () => {
  it('첫 스캔: 08:59:59 출석, 09:00:00 지각', () => {
    expect(judgeScan(null, schedule, at('08:59:59'))).toEqual({ kind: 'ENTRY', result: 'PRESENT' });
    expect(judgeScan(null, schedule, at('09:00:00'))).toEqual({ kind: 'ENTRY', result: 'LATE' });
  });

  it('관리자가 만든 기록이라도 입실이 없으면 입실로 판정', () => {
    expect(judgeScan({ checkInAt: null }, schedule, at('10:00:00')).kind).toBe('ENTRY');
  });

  it('두 번째 스캔: 17:59:59 조퇴, 18:00:00 퇴실', () => {
    expect(judgeScan(checkedIn, schedule, at('17:59:59'))).toEqual({
      kind: 'EXIT',
      result: 'EARLY_LEAVE',
    });
    expect(judgeScan(checkedIn, schedule, at('18:00:00'))).toEqual({
      kind: 'EXIT',
      result: 'CHECKED_OUT',
    });
  });

  it('세 번째 스캔은 끝남', () => {
    const done = { checkInAt: at('08:50:00'), checkOutAt: at('18:01:00') };
    expect(judgeScan(done, schedule, at('18:02:00'))).toEqual({ kind: 'DONE' });
  });
});
