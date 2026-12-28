import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ScreenSwitch } from './screen-switch';

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(<ScreenSwitch />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const pressed = () =>
  [...container.querySelectorAll('button')].map((button) => button.getAttribute('aria-pressed'));
const visibleScreens = () =>
  [...container.querySelectorAll('div:not([hidden]) > .max-md\\:hidden img')]
    .filter((image) => !image.closest('[hidden]'))
    .map((image) => image.getAttribute('src'));

// ABT-01 차별점 1번 화면 전환
describe('ScreenSwitch', () => {
  it('처음에는 기수 등록 화면이 보인다', () => {
    expect(pressed()).toEqual(['true', 'false']);
    expect(visibleScreens()).toEqual([
      '/assets/screens/admin-cohort.webp',
      '/assets/screens/web-cohort.webp',
    ]);
  });

  it('신청 승인을 누르면 두 창이 함께 바뀐다', () => {
    act(() => container.querySelectorAll('button')[1]!.click());
    expect(pressed()).toEqual(['false', 'true']);
    expect(visibleScreens()).toEqual([
      '/assets/screens/admin-application.webp',
      '/assets/screens/web-invite.webp',
    ]);
  });
});
