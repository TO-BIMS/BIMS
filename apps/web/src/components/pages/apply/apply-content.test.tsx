import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ApiError } from '@/api/core';

import { ApplyContent } from './apply-content';
import { ApplyForm } from './apply-form';
import { sampleApplyForms } from './sample-apply-forms';

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const renderSample = (key: string) =>
  act(() => root.render(<ApplyContent {...sampleApplyForms.get(key)!} />));
const labelOf = (name: string) =>
  container.querySelector<HTMLInputElement>(`[name="${name}"]`)?.labels?.[0]?.textContent;
const submitButton = () => container.querySelector<HTMLButtonElement>('button[type="submit"]')!;

describe('ApplyContent', () => {
  it.each([
    ['fe', '포트폴리오(필수)', '자소서 · 지원 이유와 바라는 목표'],
    ['be', '포트폴리오', undefined],
    ['ai', undefined, '자소서 · 지원 이유와 바라는 목표(필수)'],
  ])('모집 옵션대로 칸을 보여 준다: %s', (key, portfolio, essay) => {
    renderSample(key);

    expect(labelOf('portfolio')).toBe(portfolio);
    expect(labelOf('essay')).toBe(essay);
  });

  it('체크박스 두 개를 모두 켜야 제출 버튼이 켜진다', () => {
    renderSample('fe');
    const boxes = container.querySelectorAll<HTMLInputElement>('[type="checkbox"]');
    expect(submitButton().disabled).toBe(true);

    act(() => boxes[0]!.click());
    expect(submitButton().disabled).toBe(true);

    act(() => boxes[1]!.click());
    expect(submitButton().disabled).toBe(false);
  });

  it.each(['UPCOMING', 'CLOSED'] as const)(
    '모집 기간이 아니면 안내 카드만 보여 준다: %s',
    (recruitState) => {
      const sample = sampleApplyForms.get('fe')!;
      act(() =>
        root.render(<ApplyContent {...sample} cohort={{ ...sample.cohort, recruitState }} />),
      );

      expect(container.textContent).toContain('모집 기간이 아닙니다');
      expect(container.querySelector('h1')?.textContent).toBe('수강신청');
      expect(container.querySelector('form, aside, button')).toBeNull();
      expect(container.textContent).not.toContain('로그인은 필요 없어요');
    },
  );
});

describe('ApplyForm 서버 오류 자리', () => {
  const renderError = (error: ApiError) =>
    act(() => root.render(<ApplyForm {...sampleApplyForms.get('fe')!} error={error} />));

  it('일반 오류는 폼 맨 위에 보여 준다', () => {
    const message = '이미 이 기수에 지원하셨습니다.';
    renderError(new ApiError(409, { code: 'ALREADY_APPLIED', message }));

    expect(container.querySelector('form')?.firstElementChild?.textContent).toBe(message);
  });

  it('요청 제한은 제출 버튼 바로 아래에 보여 준다', () => {
    const message = '잠시 후 다시 시도해 주세요.';
    renderError(new ApiError(429, { code: 'RATE_LIMITED', message, retryAfterSec: 90 }));

    expect(submitButton().nextElementSibling?.textContent).toBe(
      `${message}약 2분 후 다시 시도할 수 있어요`,
    );
    expect(container.querySelector('[role="alert"]')).toBeNull();
  });
});
