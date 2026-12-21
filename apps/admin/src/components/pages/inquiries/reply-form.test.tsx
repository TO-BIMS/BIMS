import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ReplyForm } from './reply-form';

// 답변은 확인 창에서 [보내기]를 눌러야만 보내지는지 확인한다. 보내기 훅은 가짜로 바꾼다
const mocks = vi.hoisted(() => ({ mutate: vi.fn() }));

vi.mock('@/hooks/inquiries', () => ({
  useReplyInquiry: () => ({ mutate: mocks.mutate, isPending: false, error: null }),
}));

let container: HTMLDivElement;
let root: Root;

// Modal은 body에 포털로 뜨고, 닫히면 dialog가 사라진다
const dialog = () => document.querySelector('dialog');
const buttonIn = (parent: ParentNode, text: string) =>
  [...parent.querySelectorAll('button')].find((button) => button.textContent === text)!;

/** React가 입력을 알아채도록 브라우저의 원래 값 설정 함수로 넣는다 */
const fillBody = (value: string) => {
  const textarea = container.querySelector('textarea')!;
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
    textarea,
    value,
  );
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
};

beforeAll(() => {
  // React에 테스트 환경임을 알려 act 경고를 끈다
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(() => {
  mocks.mutate.mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(<ReplyForm inquiryId="64b0000000000000000000a1" email="a@example.com" />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('ReplyForm 답변 보내기', () => {
  it('답변이 비어 있으면 확인 창이 뜨지 않고 안내 문구가 나온다', async () => {
    await act(async () => buttonIn(container, '답변 보내기').click());

    expect(dialog()).toBeNull();
    expect(container.textContent).toContain('답변 내용을 입력해 주세요.');
  });

  it('확인 창에서 [보내기]를 눌러야 답변을 보낸다', async () => {
    await act(async () => fillBody('  안녕하세요  '));
    await act(async () => buttonIn(container, '답변 보내기').click());
    expect(dialog()?.open).toBe(true);
    expect(mocks.mutate).not.toHaveBeenCalled();

    await act(async () => buttonIn(dialog()!, '보내기').click());
    expect(mocks.mutate).toHaveBeenCalledWith({ body: '안녕하세요' }, expect.anything());
  });
});
