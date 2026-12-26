import { act } from 'react';
import { createRoot } from 'react-dom/client';

import { ReportModal } from './report-modal';

const findButton = (container: HTMLElement, text: string) =>
  [...container.querySelectorAll('button')].find((button) => button.textContent === text)!;

it('신고를 보내는 동안에는 취소할 수 없고, 실패하면 다시 취소할 수 있다', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  let fail: (error: Error) => void = () => {};
  const onSubmit = () => new Promise((_, reject) => (fail = reject));
  await act(() =>
    root.render(
      <ReportModal
        drafts={[{}, vi.fn()]}
        targetId="post-1"
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    ),
  );

  const textarea = container.querySelector('textarea')!;
  await act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
      textarea,
      '광고 글이에요',
    );
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () => findButton(container, '신고').click());
  expect(findButton(container, '취소').disabled).toBe(true);

  await act(async () => fail(new Error('실패')));
  expect(findButton(container, '취소').disabled).toBe(false);

  await act(() => root.unmount());
  container.remove();
});
