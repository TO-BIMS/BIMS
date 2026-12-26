/** QR 스캔 회원당 1분 10회 (00·08번, 키 `QR_SCAN:<userId>`) */
export const QR_SCAN_RATE_LIMIT = { windowMs: 60_000, max: 10 } as const;

/** 스캔 결과 이름 (08번, QR-01) */
export const SCAN_RESULT_LABELS = {
  PRESENT: '출석',
  LATE: '지각',
  EARLY_LEAVE: '조퇴',
  CHECKED_OUT: '퇴실',
} as const;
