import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { signIn } from '@/api/auth';
import { ApiError } from '@/api/core';

import { LoginForm } from './login-form';

vi.mock('@/api/auth', () => ({ signIn: vi.fn() }));

const assign = vi.fn();
let container: HTMLDivElement;
let root: Root;

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(signIn).mockReset();
  assign.mockReset();
  vi.stubGlobal('location', { assign });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <LoginForm />
      </QueryClientProvider>,
    ),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  act(() => root.unmount());
  container.remove();
});

const button = () => container.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const status = () => container.querySelector('[role="status"]')!.textContent;
const alert = () => container.querySelector('[role="alert"]')?.textContent;

/** React가 입력을 알아채도록 브라우저의 원래 값 설정 함수로 넣는다 */
const fill = (name: string, value: string) => {
  const input = container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

const submit = async () => {
  await act(async () => {
    fill('email', 'a@example.com');
    fill('password', 'x');
  });
  await act(async () => button().click());
  await vi.waitFor(() => expect(signIn).toHaveBeenCalled());
};

const failWith = (status: number, code: string, message = 'x', retryAfterSec?: number) =>
  vi.mocked(signIn).mockRejectedValue(new ApiError(status, { code, message, retryAfterSec }));

const passSeconds = (seconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });

describe('LoginForm (ADM-01)', () => {
  it('성공하면 / 를 새로 연다', async () => {
    vi.mocked(signIn).mockResolvedValue();
    await submit();
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/'));
    expect(vi.mocked(signIn).mock.calls[0]?.[0]).toEqual({ email: 'a@example.com', password: 'x' });
  });

  it.each([
    [401, 'INVALID_EMAIL_OR_PASSWORD', '이메일 또는 비밀번호가 올바르지 않습니다.'],
    [403, 'BANNED_USER', '비활성화된 계정입니다. super_admin에게 문의해 주세요.'],
    [500, 'INTERNAL', '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'],
  ])('%i %s 안내를 보여 주고 버튼은 열어 둔다', async (httpStatus, code, message) => {
    failWith(httpStatus, code);
    await submit();
    await vi.waitFor(() => expect(alert()).toBe(message));
    expect(button().disabled).toBe(false);
  });

  it('차단되면 버튼 아래에 서버 문구를 보여 주고, 분이 줄다가 시간이 지나면 풀린다', async () => {
    vi.useFakeTimers();
    const blocked = (minutes: number) =>
      `로그인 시도가 너무 많습니다. ${minutes}분 후 다시 시도해 주세요.`;
    failWith(429, 'RATE_LIMITED', blocked(2), 90);
    await submit();

    await passSeconds(1);
    expect(status()).toBe(blocked(2));
    expect(button().disabled).toBe(true);

    await passSeconds(60);
    expect(status()).toBe(blocked(1));

    await passSeconds(30);
    expect(status()).toBe('');
    expect(button().disabled).toBe(false);
  });

  it('retryAfterSec가 없는 기본 제한은 한 줄만 보여 주고 버튼을 막지 않는다', async () => {
    failWith(429, 'RATE_LIMITED', 'Too many requests');
    await submit();
    await vi.waitFor(() => expect(status()).toBe('잠시 후 다시 시도해 주세요.'));
    expect(button().disabled).toBe(false);
  });
});
