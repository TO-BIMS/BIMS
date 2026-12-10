// GA4로 보내는 이벤트 이름. 이 목록에 있는 이름만 trackEvent로 보낸다(dev-guide 17장).
// SPEC: dev-guide 17장 확정 이벤트 목록이 없어 가이드 예시 3개로 시작한다. 새 이벤트는 여기에 추가하고
// GTM 맞춤 이벤트 트리거 정규식에도 같이 넣는다.
export const ANALYTICS_EVENTS = {
  /** T/O(홍보 사이트) → 신청 화면 이동 버튼 */
  APPLY_CLICK: 'apply_click',
  /** 수강신청 버튼 */
  ENROLL_CLICK: 'enroll_click',
  /** QR 출결 스캔 */
  QR_SCAN: 'qr_scan',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
