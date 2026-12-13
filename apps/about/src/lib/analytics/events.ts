// GA4로 보내는 이벤트 이름. 이 목록에 있는 이름만 trackEvent로 보낸다(dev-guide 17장 표).
// 이벤트를 추가하면 GTM 맞춤 이벤트 트리거 정규식도 같이 바꾸고 PM에게 알린다.
export const ANALYTICS_EVENTS = {
  /** T/O에서 신청 화면으로 가는 버튼 클릭 (specs 18) */
  APPLY_CLICK: 'apply_click',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
