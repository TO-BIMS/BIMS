import { ANALYTICS_EVENTS } from './events';
import { trackEvent } from './track-event';

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

describe('trackEvent', () => {
  beforeEach(() => {
    delete (window as DataLayerWindow).dataLayer;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('GTM ID가 있으면 dataLayer에 이벤트를 넣는다', () => {
    vi.stubEnv('NEXT_PUBLIC_GTM_ID', 'GTM-TEST000');

    trackEvent(ANALYTICS_EVENTS.ENROLL_CLICK, { cohort: 'fe-16' });

    expect((window as DataLayerWindow).dataLayer).toEqual([
      { cohort: 'fe-16', event: 'enroll_click' },
    ]);
  });

  it('GTM ID가 없으면(Production 외) 아무것도 보내지 않는다', () => {
    vi.stubEnv('NEXT_PUBLIC_GTM_ID', '');

    trackEvent(ANALYTICS_EVENTS.SIGN_UP);

    expect((window as DataLayerWindow).dataLayer).toBeUndefined();
  });

  it('params의 event 키로 이벤트 이름을 덮어쓸 수 없다', () => {
    vi.stubEnv('NEXT_PUBLIC_GTM_ID', 'GTM-TEST000');

    trackEvent(ANALYTICS_EVENTS.ENROLL_SUBMIT, { event: 'other' });

    expect((window as DataLayerWindow).dataLayer?.[0]?.event).toBe('enroll_submit');
  });
});
