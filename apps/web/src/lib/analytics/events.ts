// GA4로 보내는 이벤트 이름. 이 목록에 있는 이름만 trackEvent로 보낸다(dev-guide 17장 표).
// 이벤트를 추가하면 GTM 맞춤 이벤트 트리거 정규식도 같이 바꾸고 PM에게 알린다.
export const ANALYTICS_EVENTS = {
  /** 기수 상세의 수강신청 버튼 클릭 (specs 05) */
  ENROLL_CLICK: 'enroll_click',
  /** 수강신청 접수 완료, 서버 응답 성공 후 (specs 05) */
  ENROLL_SUBMIT: 'enroll_submit',
  /** 회원가입 완료, 서버 응답 성공 후 (specs 02) */
  SIGN_UP: 'sign_up',
  /** 문의 접수 완료, 서버 응답 성공 후 (specs 11) */
  INQUIRY_SUBMIT: 'inquiry_submit',
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];
