import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { DemoResetBanner } from './demo-reset-banner';

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('빌드 때 그린 HTML에는 시간이 없고, 브라우저에서 지금 시각으로 계산해 1분마다 바꾼다', async () => {
  vi.setSystemTime(new Date('2026-12-18T10:00:00+09:00'));
  const container = document.createElement('div');
  container.innerHTML = renderToString(<DemoResetBanner />);
  const link = container.querySelector('a');
  expect(link?.textContent).toBe('프로젝트 소개 보기');
  expect(link?.getAttribute('href')).toBe('https://about.bims.kr');
  expect(container.textContent).not.toMatch(/\d/);

  // 빌드 다음 날 01:00에 접속
  vi.setSystemTime(new Date('2026-12-19T01:00:00+09:00'));
  const onRecoverableError = vi.fn();
  const root = await act(async () =>
    hydrateRoot(container, <DemoResetBanner />, { onRecoverableError }),
  );
  expect(container.textContent).toContain('다음 초기화까지 약 3시간');
  expect(onRecoverableError).not.toHaveBeenCalled();

  // 01:00 → 02:00이 되면 2시간
  act(() => vi.advanceTimersByTime(60 * 60 * 1000));
  expect(container.textContent).toContain('약 2시간');
  // 02:01에는 1시간 59분이라 올림해서 그대로 2시간
  act(() => vi.advanceTimersByTime(60 * 1000));
  expect(container.textContent).toContain('약 2시간');
  act(() => root.unmount());
});
