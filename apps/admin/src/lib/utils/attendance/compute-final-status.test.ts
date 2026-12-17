import { describe, expect, it } from 'vitest';

import { computeFinalStatus } from './compute-final-status';

// 수업 2026-12-17 09:00~18:00 KST
const schedule = {
  startAt: new Date('2026-12-17T09:00:00+09:00'),
  endAt: new Date('2026-12-17T18:00:00+09:00'),
};
const at = (time: string, day = '17') => new Date(`2026-12-${day}T${time}+09:00`);
const qr = (fields: object) => ({
  finalStatus: 'PRESENT' as const,
  source: 'QR' as const,
  ...fields,
});

describe('computeFinalStatus', () => {
  it('기록 없음: 종료 전에는 판정 전(null), 종료 시각부터 미확인', () => {
    expect(computeFinalStatus(null, schedule, at('17:59:59'))).toBeNull();
    expect(computeFinalStatus(null, schedule, at('18:00:00'))).toBe('UNCONFIRMED');
  });

  it('입실만: 그날 안에는 입실 결과, 다음 날부터 미확인', () => {
    const record = qr({ checkInAt: at('09:10:00'), entryResult: 'LATE' });
    expect(computeFinalStatus(record, schedule, at('23:59:59'))).toBe('LATE');
    expect(computeFinalStatus(record, schedule, at('00:00:00', '18'))).toBe('UNCONFIRMED');
  });

  it('조퇴가 지각보다 우선, 정상 퇴실이면 입실 결과', () => {
    const base = { checkInAt: at('09:10:00'), entryResult: 'LATE', checkOutAt: at('17:00:00') };
    expect(
      computeFinalStatus(qr({ ...base, exitResult: 'EARLY_LEAVE' }), schedule, at('19:00:00')),
    ).toBe('EARLY_LEAVE');
    expect(
      computeFinalStatus(qr({ ...base, exitResult: 'CHECKED_OUT' }), schedule, at('19:00:00')),
    ).toBe('LATE');
  });

  it('관리자 확정값이 있으면 그 값이 우선', () => {
    const record = { checkInAt: null, finalStatus: 'EXCUSED' as const, source: 'ADMIN' as const };
    expect(computeFinalStatus(record, schedule, at('00:00:00', '20'))).toBe('EXCUSED');
  });
});
