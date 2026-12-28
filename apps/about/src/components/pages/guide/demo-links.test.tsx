import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { FEATURE_COUNTS } from '@/lib/constants';

import { DemoLinks } from './demo-links';

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackEvent,
}));

let container: HTMLDivElement;
let root: Root;

const render = () => act(() => root.render(<DemoLinks />));
const stubUrls = (web: string, admin: string, qr: string) => {
  vi.stubEnv('APP_BASE_URL', web);
  vi.stubEnv('ADMIN_BASE_URL', admin);
  vi.stubEnv('QR_BASE_URL', qr);
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  trackEvent.mockClear();
  container = document.createElement('div');
  // jsdom은 페이지 이동을 못 하므로 링크의 기본 동작만 막는다
  container.addEventListener('click', (event) => event.preventDefault());
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllEnvs();
});

// ABT-02 데모 링크
describe('DemoLinks', () => {
  it('데모 3개를 새 탭으로 열고 web 링크만 apply_click을 보낸다', () => {
    stubUrls('https://web.example.com', 'https://admin.example.com', 'https://qr.example.com');
    render();
    const links = [...container.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://web.example.com',
      'https://admin.example.com',
      'https://qr.example.com',
    ]);
    expect(links.every((link) => link.target === '_blank')).toBe(true);

    act(() => links[1]!.click());
    act(() => links[2]!.click());
    expect(trackEvent).not.toHaveBeenCalled();
    act(() => links[0]!.click());
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith('apply_click');
  });

  it('주소 값이 없으면 링크 없이 글자만 보인다', () => {
    stubUrls('', '', '');
    render();
    expect(container.querySelectorAll('a')).toHaveLength(0);
    expect(container.textContent).toContain('데모 열기');
  });
});

it('전체 기능은 관리자 28개, 홈페이지 10개, QR 2개로 40개다', () => {
  expect(FEATURE_COUNTS).toEqual({ admin: 28, homepage: 10, qr: 2, total: 40 });
});
