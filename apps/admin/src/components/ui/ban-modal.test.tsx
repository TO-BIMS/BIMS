import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { banMember } from '@/api/members';

import { BanModal } from './ban-modal';

vi.mock('@/api/members', () => ({ banMember: vi.fn() }));

const MEMBER_ID = '64b0000000000000000000a1';
const onClose = vi.fn();

let container: HTMLDivElement;
let root: Root;

const buttonOf = (text: string) =>
  [...container.querySelectorAll('button')].find((button) => button.textContent === text);

const fill = (name: string, value: string) =>
  act(async () => {
    const field = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      `[name="${name}"]`,
    )!;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });

const chooseDate = () =>
  act(async () => container.querySelector<HTMLInputElement>('input[value="DATE"]')!.click());

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(async () => {
  vi.mocked(banMember)
    .mockReset()
    .mockResolvedValue({ ok: true } as never);
  onClose.mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <BanModal memberId={MEMBER_ID} nickname="회원" drafts={[{}, vi.fn()]} onClose={onClose} />
      </QueryClientProvider>,
    ),
  );
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('BanModal: 만료일 보내기 (10번)', () => {
  it('"해제 시까지"면 만료일을 보내지 않는다', async () => {
    await fill('reason', '광고 글 반복');
    await act(async () => buttonOf('회원 차단')!.click());
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());

    expect(banMember).toHaveBeenCalledWith(MEMBER_ID, {
      reason: '광고 글 반복',
      expiresAt: undefined,
    });
  });

  it('"날짜 지정"이면 고른 날짜를 보낸다', async () => {
    await fill('reason', '광고 글 반복');
    await chooseDate();
    await fill('expiresAt', '2099-12-31');
    await act(async () => buttonOf('회원 차단')!.click());
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());

    expect(banMember).toHaveBeenCalledWith(MEMBER_ID, {
      reason: '광고 글 반복',
      expiresAt: '2099-12-31',
    });
  });

  it('"날짜 지정"에서 날짜를 비우면 안내하고 보내지 않는다', async () => {
    await fill('reason', '광고 글 반복');
    await chooseDate();
    await act(async () => buttonOf('회원 차단')!.click());

    await vi.waitFor(() =>
      expect(container.textContent).toContain('오늘 이후 날짜를 선택해 주세요.'),
    );
    expect(banMember).not.toHaveBeenCalled();
  });
});
