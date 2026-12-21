import type { AttendanceRow } from '@/lib/schema/attendance';

// 시안(ADM-11) 예시 값. JavaScript 단계에서 GET /api/attendances 응답으로 바꾸고 이 파일을 지운다.
export const SAMPLE_TODAY = '2026-12-11';
export const SAMPLE_NO_CLASS_DATE = '2026-12-06';
export const SAMPLE_CANCELED_DATE = '2026-12-09';
export const SAMPLE_NEW_STUDENT_ID = '최민준';

const toDateTime = (time: string) => new Date(`2026-12-11T${time}:00+09:00`).toISOString();

const createRow = (studentName: string, checkIn: string): AttendanceRow => ({
  studentId: studentName,
  studentName,
  attendanceId: studentName,
  checkInAt: toDateTime(checkIn),
  entryResult: 'PRESENT',
  checkOutAt: null,
  exitResult: null,
  finalStatus: 'PRESENT',
  source: 'QR',
  updatedAt: toDateTime(checkIn),
});

const checkedOut = { checkOutAt: toDateTime('18:01'), exitResult: 'CHECKED_OUT' } as const;

export const SAMPLE_ROWS: AttendanceRow[] = [
  { ...createRow('최민준', '10:12'), entryResult: 'LATE', finalStatus: 'LATE' },
  { ...createRow('김하늘', '09:52'), ...checkedOut },
  { ...createRow('이도윤', '09:52'), ...checkedOut },
  { ...createRow('박서연', '09:52'), ...checkedOut },
  {
    ...createRow('정지우', '09:55'),
    checkOutAt: toDateTime('15:20'),
    exitResult: 'EARLY_LEAVE',
    finalStatus: 'EARLY_LEAVE',
  },
  {
    // 입실 기록은 없고 관리자가 공결로 고친 예
    ...createRow('강예린', '09:00'),
    checkInAt: null,
    entryResult: null,
    finalStatus: 'EXCUSED',
    source: 'ADMIN',
  },
  { ...createRow('조하준', '09:40'), source: 'ADMIN' },
  createRow('윤서아', '09:50'),
  createRow('장도현', '09:50'),
  createRow('임수아', '09:48'),
  createRow('한지호', '09:47'),
  createRow('오유나', '09:45'),
  createRow('서준서', '09:44'),
  createRow('신채원', '09:41'),
  createRow('권시우', '09:39'),
  createRow('황다은', '09:37'),
  createRow('안건우', '09:35'),
  createRow('송지민', '09:31'),
];
