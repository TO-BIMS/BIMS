import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { sendEmailCode } from '@/api/email-verifications';
import type { EmailVerificationRequest } from '@/lib/schema/email-verifications';

import { EmailCodeField } from './email-code-field';

vi.mock('@/api/email-verifications', () => ({ sendEmailCode: vi.fn() }));

const REQUEST: EmailVerificationRequest = { purpose: 'INQUIRY', email: 'a@example.com' };
const SENT = '인증번호를 보냈습니다. 10분 안에 입력해 주세요.';

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

const TestForm = ({ request }: { request: EmailVerificationRequest | null }) => {
  const { control } = useForm({ defaultValues: { emailCode: '654321' } });
  return <EmailCodeField control={control} name="emailCode" getRequest={async () => request} />;
};
const render = (request: EmailVerificationRequest | null = REQUEST) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <TestForm request={request} />
      </QueryClientProvider>,
    ),
  );
const button = () => container.querySelector('button')!;
const status = () => container.querySelector('[role="status"]')!.textContent;
const passSeconds = (seconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
const send = async () => {
  await act(async () => button().click());
  await passSeconds(0.1);
};

describe('EmailCodeField', () => {
  it('보내는 중에는 막고, 보낸 뒤 안내와 "다시 받기"를 보여 준다', async () => {
    let finish = (_value: { ok: true }) => {};
    vi.mocked(sendEmailCode).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await render();
    expect(button().textContent).toBe('인증번호 받기');
    await send();
    expect(vi.mocked(sendEmailCode).mock.calls[0]![0]).toEqual(REQUEST);
    expect(button().disabled).toBe(true);

    await act(async () => finish({ ok: true }));
    await passSeconds(0.1);
    expect(status()).toBe(SENT);
    expect(button().textContent).toBe('다시 받기');
    expect(button().disabled).toBe(false);
  });

  it('이메일이 올바르지 않으면 보내지 않는다', async () => {
    await render(null);
    await send();
    expect(sendEmailCode).not.toHaveBeenCalled();
  });

  it('다시 받기가 실패해도 입력한 번호를 지우지 않는다', async () => {
    const message = '메일 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.';
    vi.mocked(sendEmailCode).mockResolvedValueOnce({ ok: true });
    vi.mocked(sendEmailCode).mockRejectedValueOnce(
      new ApiError(502, { code: 'EMAIL_FAILED', message }),
    );
    await render();
    await send();
    await send();
    expect(status()).toBe(message);
    expect(button().textContent).toBe('다시 받기');
    expect(button().disabled).toBe(false);
    expect(container.querySelector('input')!.value).toBe('654321');
  });

  it('요청 제한이면 남은 시간 동안 버튼을 막고, 끝나면 문구를 지운다', async () => {
    vi.mocked(sendEmailCode).mockRejectedValue(
      new ApiError(429, {
        code: 'RATE_LIMITED',
        message: '잠시 후 다시 시도해 주세요.',
        retryAfterSec: 90,
      }),
    );
    await render();
    await send();
    expect(status()).toBe('잠시 후 다시 시도해 주세요. 약 2분 후 다시 시도할 수 있습니다');
    expect(button().disabled).toBe(true);

    await passSeconds(60);
    await passSeconds(30);
    expect(status()).toBe('');
    expect(button().disabled).toBe(false);
  });
});
