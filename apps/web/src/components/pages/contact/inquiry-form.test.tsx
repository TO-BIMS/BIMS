import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ApiError } from '@/api/core';
import { createInquiry } from '@/api/inquiries';

import { InquiryWrite } from './inquiry-write';

vi.mock('@/api/inquiries', () => ({ createInquiry: vi.fn() }));
vi.mock('@/hooks/courses', () => ({ useCourses: () => ({ data: [] }) }));

let container: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(async () => {
  vi.mocked(createInquiry).mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <InquiryWrite />
      </QueryClientProvider>,
    ),
  );
});
afterEach(() => {
  vi.useRealTimers();
  act(() => root.unmount());
  container.remove();
});

const submitButton = () => container.querySelector<HTMLButtonElement>('button[type="submit"]')!;

/** React가 입력을 알아채도록 브라우저의 원래 값 설정 함수로 넣는다 */
const fill = (name: string, value: string) => {
  const element = container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')!.set!.call(
    element,
    value,
  );
  const eventName = element.tagName === 'SELECT' ? 'change' : 'input';
  element.dispatchEvent(new Event(eventName, { bubbles: true }));
};

const fillAndSubmit = async () => {
  await act(async () => {
    fill('name', '홍길동');
    fill('email', 'a@example.com');
    fill('emailCode', '123456');
    fill('type', 'CURRICULUM');
    fill('content', '문의합니다');
    container.querySelectorAll<HTMLInputElement>('[type="checkbox"]').forEach((box) => box.click());
  });
  await act(async () => submitButton().click());
};

describe('InquiryForm', () => {
  it('접수되면 완료 카드만 보여 주고 제목으로 포커스를 옮긴다', async () => {
    expect(container.querySelector('h1')?.textContent).toBe('문의하기');
    vi.mocked(createInquiry).mockResolvedValue({ ok: true });
    await fillAndSubmit();

    await vi.waitFor(() => {
      expect(container.querySelector('h1')?.textContent).toBe('문의가 접수되었습니다');
    });
    expect(document.activeElement).toBe(container.querySelector('h1'));
    expect(container.textContent).not.toContain('문의하기');
  });

  it('일반 오류는 서버 문구를 안내 상자로 보여 준다', async () => {
    const message = '일시적인 오류가 발생했습니다.';
    vi.mocked(createInquiry).mockRejectedValue(new ApiError(500, { code: 'INTERNAL', message }));
    await fillAndSubmit();

    await vi.waitFor(() => {
      expect(container.querySelector('[role="alert"]')?.textContent).toBe(message);
    });
    expect(submitButton().disabled).toBe(false);
  });

  it('진행 중에는 문구를 바꾸고, 실패하면 되돌린다', async () => {
    let fail = () => {};
    vi.mocked(createInquiry).mockReturnValue(
      new Promise((_resolve, reject) => {
        fail = () => reject(new ApiError(500, { code: 'INTERNAL', message: '오류' }));
      }),
    );
    await fillAndSubmit();
    await vi.waitFor(() => expect(submitButton().textContent).toBe('접수 중…'));

    await act(async () => fail());
    await vi.waitFor(() => expect(submitButton().textContent).toBe('문의 접수하기'));
  });

  it('칸 오류는 그 칸에 서버 문구를 보여 준다', async () => {
    const message = '이메일 형식이 올바르지 않습니다.';
    vi.mocked(createInquiry).mockRejectedValue(
      new ApiError(400, {
        code: 'VALIDATION_ERROR',
        message: '입력값을 확인해 주세요.',
        fields: { email: message },
      }),
    );
    await fillAndSubmit();

    await vi.waitFor(() => {
      const email = container.querySelector('[name="email"]')!;
      // 오류 문구가 안내 문구보다 먼저 온다
      const errorId = email.getAttribute('aria-describedby')!.split(' ')[0]!;
      expect(document.getElementById(errorId)?.textContent).toBe(message);
    });
    expect(container.textContent).not.toContain('입력값을 확인해 주세요.');
  });

  it('요청 제한이면 남은 시간을 줄여 보여 주고, 끝나면 버튼을 다시 연다', async () => {
    vi.useFakeTimers();
    const passSeconds = (seconds: number) =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(seconds * 1000);
      });
    const notice = () => container.querySelector('form > [role="status"]')?.textContent;
    vi.mocked(createInquiry).mockRejectedValue(
      new ApiError(429, {
        code: 'RATE_LIMITED',
        message: '잠시 후 다시 시도해 주세요.',
        retryAfterSec: 90,
      }),
    );
    await fillAndSubmit();

    await passSeconds(1);
    expect(notice()).toBe('잠시 후 다시 시도해 주세요.약 2분 후 다시 시도할 수 있습니다');
    expect(submitButton().disabled).toBe(true);

    await passSeconds(60);
    expect(notice()).toContain('약 1분 후');

    await passSeconds(30);
    expect(notice()).toBe('');
    expect(submitButton().disabled).toBe(false);
  });
});
