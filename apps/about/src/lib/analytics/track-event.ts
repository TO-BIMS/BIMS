import { sendGTMEvent } from '@next/third-parties/google';

import type { AnalyticsEventName } from './events';

// 값은 문자열·숫자만 허용한다. 이름·이메일·전화번호 같은 개인정보는 넣지 않는다.
export type AnalyticsEventParams = Record<string, string | number>;

// GTM ID가 없는 환경(로컬·Preview·Staging)에서는 아무것도 보내지 않는다.
export const trackEvent = (name: AnalyticsEventName, params: AnalyticsEventParams = {}) => {
  if (!process.env.NEXT_PUBLIC_GTM_ID) return;
  sendGTMEvent({ ...params, event: name });
};
