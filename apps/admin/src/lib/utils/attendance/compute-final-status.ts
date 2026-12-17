import type {
  AttendanceFinalStatus,
  AttendanceSource,
  EntryResult,
  ExitResult,
} from '@repo/db/constants';
import { utcToKstDate } from '@repo/utils';

type FinalStatusRecord = {
  checkInAt?: Date | null;
  entryResult?: EntryResult | null;
  checkOutAt?: Date | null;
  exitResult?: ExitResult | null;
  finalStatus: AttendanceFinalStatus;
  source: AttendanceSource;
} | null;

/**
 * 08번 finalStatus 계산. 출결 화면·미확인 목록·보고서·대시보드가 모두 이 함수를 쓴다.
 * 예약 작업이 없어 미확인은 조회할 때 계산한다. null = 기록 없음이고 아직 판정 전.
 */
export const computeFinalStatus = (
  record: FinalStatusRecord,
  schedule: { startAt: Date; endAt: Date },
  now: Date,
): AttendanceFinalStatus | null => {
  if (record?.source === 'ADMIN') {
    return record.finalStatus;
  }
  if (!record?.checkInAt) {
    return now >= schedule.endAt ? 'UNCONFIRMED' : null;
  }
  if (record.exitResult === 'EARLY_LEAVE') {
    return 'EARLY_LEAVE';
  }
  if (record.checkOutAt) {
    return record.entryResult ?? null;
  }
  // 입실만 있으면 그날(KST)이 끝날 때까지는 진행 중으로 입실 결과를 보여 준다
  return utcToKstDate(now) > utcToKstDate(schedule.startAt)
    ? 'UNCONFIRMED'
    : (record.entryResult ?? null);
};
