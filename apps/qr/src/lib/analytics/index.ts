// 클라이언트에서도 쓰는 것만 내보낸다. Gtm(layout 전용)은 './gtm'에서 직접 import한다.
export { ANALYTICS_EVENTS } from './events';
export type { AnalyticsEventName } from './events';
export { trackEvent } from './track-event';
export type { AnalyticsEventParams } from './track-event';
