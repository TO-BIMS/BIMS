import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getInquiry, replyInquiry, updateInquiryStatus } from '@/api/inquiries';
import type { AdminInquiryDetail } from '@/lib/schema/inquiries';

import { InquiryDetail } from './inquiry-detail';

// 답변과 상태 변경 뒤에 화면이 최신 내용으로 바뀌는지 확인한다
vi.mock('@/api/inquiries', () => ({
  getInquiry: vi.fn(),
  replyInquiry: vi.fn(),
  updateInquiryStatus: vi.fn(),
}));

const admin = { id: '64b0000000000000000000b1', name: '데모 관리자' };
const inquiry: AdminInquiryDetail = {
  id: '64b0000000000000000000a1',
  type: 'ETC',
  name: '홍길동',
  email: 'a@example.com',
  course: null,
  contentPreview: '문의합니다',
  status: 'OPEN',
  createdAt: '2026-12-20T00:00:00.000Z',
  content: '문의합니다',
  statusHistory: [],
  repliedAt: null,
  reply: null,
};
const answered: AdminInquiryDetail = {
  ...inquiry,
  status: 'ANSWERED',
  repliedAt: '2026-12-21T00:00:00.000Z',
  reply: { body: '안녕하세요', sentBy: admin, sentAt: '2026-12-21T00:00:00.000Z' },
};

let container: HTMLDivElement;
let root: Root;

const buttonIn = (parent: ParentNode, text: string) =>
  [...parent.querySelectorAll('button')].find((button) => button.textContent === text)!;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(async () => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  vi.mocked(getInquiry).mockReset().mockResolvedValueOnce(inquiry);
  await act(async () =>
    root.render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <InquiryDetail inquiryId={inquiry.id} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.querySelector('textarea')).not.toBeNull());
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const sendReply = async () => {
  const textarea = container.querySelector('textarea')!;
  await act(async () => {
    // React가 입력을 알아채도록 브라우저의 원래 값 설정 함수로 넣는다
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
      textarea,
      '안녕하세요',
    );
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => buttonIn(container, '답변 보내기').click());
  await act(async () => buttonIn(document.querySelector('dialog')!, '보내기').click());
};

describe('InquiryDetail', () => {
  // SPEC: 11 PM 결정(2026-12-21) 메일 키가 없는 환경도 안내 없이 정상 발송과 같게 보여 준다
  it('답변을 보내면 다시 조회가 실패해도 보낸 답변이 나온다', async () => {
    vi.mocked(getInquiry).mockRejectedValue(new Error('네트워크 오류'));
    vi.mocked(replyInquiry).mockResolvedValue({ inquiry: answered, email: 'SKIPPED_NO_KEY' });
    await sendReply();
    await vi.waitFor(() => expect(container.querySelector('textarea')).toBeNull());

    expect(container.textContent).toContain('안녕하세요');
    expect(container.textContent).not.toContain('메일을 보내지 않습니다');
    expect(container.querySelectorAll('input[type="radio"]:disabled')).toHaveLength(3);
  });

  it('보내는 동안에는 취소할 수 없다', async () => {
    vi.mocked(replyInquiry).mockReturnValue(new Promise(() => {}));
    await sendReply();
    // TanStack Query가 보내는 중 상태를 setTimeout으로 늦게 알려서 기다린다
    await vi.waitFor(() =>
      expect(buttonIn(document.querySelector('dialog')!, '취소').disabled).toBe(true),
    );
  });

  it('다른 관리자가 먼저 답변했으면 그 답변을 보여 준다', async () => {
    vi.mocked(getInquiry).mockResolvedValue(answered);
    vi.mocked(replyInquiry).mockRejectedValue(new Error('이미 답변한 문의입니다.'));
    await sendReply();
    await vi.waitFor(() => expect(container.querySelector('textarea')).toBeNull());
  });

  it('메일 발송에 실패하면 오류를 보여 주고 쓰던 답변은 남긴다', async () => {
    vi.mocked(getInquiry).mockResolvedValue({ ...inquiry });
    vi.mocked(replyInquiry).mockRejectedValue(new Error('메일 발송에 실패했습니다.'));
    await sendReply();
    await vi.waitFor(() => expect(container.textContent).toContain('메일 발송에 실패했습니다.'));
    expect(container.querySelector('textarea')!.value).toBe('안녕하세요');
  });

  it('다른 관리자가 먼저 상태를 바꿨으면 오류와 함께 최신 상태를 보여 준다', async () => {
    vi.mocked(getInquiry).mockResolvedValue({ ...inquiry, status: 'IN_PROGRESS' });
    vi.mocked(updateInquiryStatus).mockRejectedValue(new Error('이미 같은 상태입니다.'));
    const radio = container.querySelector<HTMLInputElement>('input[value="IN_PROGRESS"]')!;

    await act(async () => radio.click());

    await vi.waitFor(() => expect(radio.checked).toBe(true));
    expect(container.textContent).toContain('이미 같은 상태입니다.');
  });

  it('답변한 뒤 상태가 되돌려진 문의는 다시 답변 완료로 바꿀 수 있다', async () => {
    vi.mocked(getInquiry).mockResolvedValue({ ...answered, status: 'IN_PROGRESS' });
    vi.mocked(updateInquiryStatus).mockResolvedValue(inquiry);

    await act(async () =>
      container.querySelector<HTMLInputElement>('input[value="IN_PROGRESS"]')!.click(),
    );
    await vi.waitFor(() => expect(container.querySelector('textarea')).toBeNull());

    expect(container.querySelectorAll('input[type="radio"]:disabled')).toHaveLength(0);
  });
});
