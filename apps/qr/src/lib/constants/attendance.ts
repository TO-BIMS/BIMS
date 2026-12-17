/** QR 스캔 회원당 1분 10회 (00·08번, 키 `QR_SCAN:<userId>`) */
export const QR_SCAN_RATE_LIMIT = { windowMs: 60_000, max: 10 } as const;
